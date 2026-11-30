import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import type { SellifyWebhookEvent } from './src/lib/sellifyMapper.ts';
import {
  applySellifyWebhookPayload,
  fetchSellifyCategories,
  fetchSellifyOrders,
  fetchSellifyProducts,
  getSellifyConfig,
  getSellifyPublicStatus,
  getWebhookSnapshot,
  subscribeWebhookEvents,
  syncOrderToSellify,
  syncProductsToSellify,
  trackSellifyOrder,
  verifySellifySignature,
} from './src/lib/sellifyBridge.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function queryString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function createSellifyApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Raw body handler MUST precede express.json() for accurate HMAC-SHA256 verification
  app.post(
    '/api/webhooks/sellify',
    express.raw({ type: '*/*', limit: '1mb' }),
    (req: Request, res: Response) => {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body.toString('utf8')
        : typeof req.body === 'string'
          ? req.body
          : '';
      const signatureHeader = req.header('x-sellify-signature');
      const { webhookSecret } = getSellifyConfig();

      if (!verifySellifySignature(rawBody, signatureHeader, webhookSecret)) {
        res.status(401).json({ error: 'Invalid webhook signature' });
        return;
      }

      let payload: SellifyWebhookEvent;
      try {
        payload = JSON.parse(rawBody) as SellifyWebhookEvent;
      } catch {
        res.status(400).json({ error: 'Invalid JSON payload' });
        return;
      }

      const headerEvent = req.header('x-sellify-event');
      const headerDeliveryId = req.header('x-sellify-delivery-id');
      if (!payload.event && headerEvent) {
        payload.event = headerEvent as SellifyWebhookEvent['event'];
      }
      if (!payload.deliveryId && headerDeliveryId) {
        payload.deliveryId = headerDeliveryId;
      }

      if (!payload.event || typeof payload.event !== 'string') {
        res.status(400).json({ error: 'Missing webhook event type' });
        return;
      }

      const result = applySellifyWebhookPayload(payload);
      res.status(200).json({
        received: result.received,
        event: result.event,
        sku: result.sku,
        duplicate: result.duplicate,
      });
    },
  );

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/sellify/status', (_req: Request, res: Response) => {
    res.json(getSellifyPublicStatus());
  });

  app.get('/api/sellify/webhook-events', (_req: Request, res: Response) => {
    res.json(getWebhookSnapshot());
  });

  app.get('/api/sellify/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    const heartbeat = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    const unsubscribe = subscribeWebhookEvents((event) => {
      res.write(`event: sellify\ndata: ${JSON.stringify(event)}\n\n`);
    });

    req.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });

  app.get('/api/sellify/products', async (req: Request, res: Response) => {
    const result = await fetchSellifyProducts({
      category: queryString(req.query.category),
      search: queryString(req.query.search),
      updatedAfter: queryString(req.query.updatedAfter),
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result.data);
  });

  app.get('/api/sellify/categories', async (_req: Request, res: Response) => {
    const result = await fetchSellifyCategories();
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result.data);
  });

  app.post('/api/sellify/products/sync', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const rawList = Array.isArray(body?.products)
      ? body.products
      : body && typeof body.title === 'string'
        ? [body]
        : null;

    if (!rawList || rawList.length === 0 || rawList.length > 50) {
      res.status(400).json({ error: 'Provide between 1 and 50 valid products to sync.' });
      return;
    }

    const sanitized = rawList.filter(
      (item): item is {
        externalId?: string;
        title: string;
        sku?: string;
        priceCents?: number;
        price?: number;
        category?: string;
        inventoryCount?: number;
        images?: string[];
        description?: string;
        isPublished?: boolean;
      } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as { title?: unknown }).title === 'string' &&
        (item as { title: string }).title.trim().length > 0 &&
        (typeof (item as { priceCents?: unknown }).priceCents === 'number' ||
          typeof (item as { price?: unknown }).price === 'number'),
    );

    if (sanitized.length === 0) {
      res.status(400).json({ error: 'Each product requires a title and numeric price or priceCents.' });
      return;
    }

    const result = await syncProductsToSellify(sanitized);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json(result.data);
  });

  const handleCreateOrder = async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const customer = body?.customer as { name?: unknown; email?: unknown } | undefined;
    const rawItems = Array.isArray(body?.items) ? body.items : Array.isArray(body?.cartItems) ? body.cartItems : null;

    if (
      !customer ||
      typeof customer.name !== 'string' ||
      !customer.name.trim() ||
      typeof customer.email !== 'string' ||
      !customer.email.includes('@') ||
      !rawItems ||
      rawItems.length === 0 ||
      rawItems.length > 25
    ) {
      res.status(400).json({ error: 'Valid customer name, email, and 1–25 items are required.' });
      return;
    }

    const result = await syncOrderToSellify({
      externalOrderId:
        typeof body?.externalOrderId === 'string'
          ? body.externalOrderId
          : typeof body?.orderId === 'string'
            ? body.orderId
            : undefined,
      orderNumber: typeof body?.orderNumber === 'string' ? body.orderNumber : undefined,
      source: typeof body?.source === 'string' ? body.source : 'external_website',
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
      },
      shippingAddress:
        body?.shippingAddress && typeof body.shippingAddress === 'object'
          ? (body.shippingAddress as {
              line1?: string;
              city?: string;
              state?: string;
              postalCode?: string;
              country?: string;
            })
          : undefined,
      items: rawItems as Array<{
        title?: string;
        sku: string;
        unitPriceCents?: number;
        quantity: number;
        image?: string;
      }>,
      paymentIntentId: typeof body?.paymentIntentId === 'string' ? body.paymentIntentId : undefined,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json(result.data);
  };

  app.post('/api/sellify/orders', handleCreateOrder);
  app.post('/api/checkout', handleCreateOrder);

  app.get('/api/sellify/orders', async (req: Request, res: Response) => {
    const rawLimit = queryString(req.query.limit);
    const limit = rawLimit ? Math.min(200, Math.max(1, Number(rawLimit) || 50)) : undefined;
    const result = await fetchSellifyOrders({
      status: queryString(req.query.status),
      updatedAfter: queryString(req.query.updatedAfter),
      limit,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result.data);
  });

  app.get('/api/sellify/orders/:orderNumber', async (req: Request, res: Response) => {
    const orderNumber = typeof req.params.orderNumber === 'string' ? req.params.orderNumber.trim() : '';
    if (!orderNumber) {
      res.status(400).json({ error: 'Order number is required.' });
      return;
    }
    const result = await trackSellifyOrder(orderNumber);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result.data);
  });

  return app;
}

async function startServer() {
  const app = createSellifyApp();
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`TEMPO server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint && !process.env.VITEST) {
  void startServer();
}
