import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { initialProducts } from '../data/products.ts';
import { seedOrders } from '../data/store.ts';
import {
  mapSellifyOrderStatusToTempo,
  mapSellifyOrderToTempo,
  mapSellifyProductToTempo,
  mapTempoOrderToSellify,
  mapTempoProductToSellify,
} from './sellifyMapper.ts';
import {
  fetchSellifyOrders,
  fetchSellifyProducts,
  getSellifyPublicStatus,
  resetWebhookStoreForTests,
  syncOrderToSellify,
  syncProductsToSellify,
  verifySellifySignature,
} from './sellifyBridge.ts';
import { createSellifyApp } from '../../server.ts';

function signBody(body: string, secret: string, timestampSec: number): string {
  const hex = crypto.createHmac('sha256', secret).update(`${timestampSec}.${body}`).digest('hex');
  return `t=${timestampSec},v1=${hex}`;
}

test('verifySellifySignature validates valid HMAC signatures and rejects tampered/stale ones', () => {
  const secret = 'whsec_test_secret_123';
  const payload = JSON.stringify({ event: 'product.created', product: { id: 'p1', sku: 'SKU-1' } });
  const now = 1_760_000_000;
  const sig = signBody(payload, secret, now);

  assert.equal(verifySellifySignature(payload, sig, secret, now + 30), true);
  assert.equal(verifySellifySignature(`${payload} `, sig, secret, now + 30), false);
  assert.equal(verifySellifySignature(payload, sig, 'whsec_wrong', now + 30), false);
  assert.equal(verifySellifySignature(payload, sig, secret, now + 450), false);
  assert.equal(verifySellifySignature(payload, undefined, secret, now), false);
});

test('mappers convert products, orders, and statuses cleanly between TEMPO and Sellify', () => {
  const tempoWatch = initialProducts[0];
  const sellifyPayload = mapTempoProductToSellify(tempoWatch, 'https://tempo.example.com');
  assert.equal(sellifyPayload.externalId, tempoWatch.id);
  assert.equal(sellifyPayload.sku, tempoWatch.sku);
  assert.equal(sellifyPayload.priceCents, tempoWatch.price * 100);
  assert.equal(sellifyPayload.images[0], `https://tempo.example.com${tempoWatch.images[0]}`);

  const updated = mapSellifyProductToTempo(
    {
      id: 'prod_ext_1',
      externalId: tempoWatch.id,
      title: 'Meridian Updated',
      sku: tempoWatch.sku,
      priceCents: 3150000,
      inventoryCount: 12,
      images: ['https://cdn.example.com/meridian.jpg', 'javascript:alert(1)'],
    },
    tempoWatch,
  );
  assert.equal(updated.id, tempoWatch.id);
  assert.equal(updated.name, 'Meridian Updated');
  assert.equal(updated.price, 31500);
  assert.equal(updated.stock, 12);
  assert.deepEqual(updated.images, ['https://cdn.example.com/meridian.jpg']);

  const orderReq = mapTempoOrderToSellify(seedOrders[0], initialProducts, 'https://tempo.example.com');
  assert.equal(orderReq.externalOrderId, seedOrders[0].id);
  assert.equal(orderReq.source, 'external_website');
  assert.equal(orderReq.items[0].unitPriceCents, seedOrders[0].items[0].unitPrice * 100);

  assert.equal(mapSellifyOrderStatusToTempo('Paid'), 'Confirmed');
  assert.equal(mapSellifyOrderStatusToTempo('Shipped'), 'Shipped');
  assert.equal(mapSellifyOrderStatusToTempo('Refunded'), 'Cancelled');

  const trackedOrder = mapSellifyOrderToTempo(
    {
      id: 'ord-99',
      externalOrderId: seedOrders[0].id,
      orderNumber: 'SLF-9042',
      status: 'Shipped',
      trackingNumber: '1Z999AA101',
      shippingCarrier: 'DHL Express',
    },
    seedOrders[0],
  );
  assert.equal(trackedOrder.status, 'Shipped');
  assert.equal(trackedOrder.trackingNumber, '1Z999AA101');
  assert.equal(trackedOrder.shippingCarrier, 'DHL Express');
  assert.equal(trackedOrder.sellifyOrderNumber, 'SLF-9042');
});

test('bridge HTTP helpers send scoped bearer tokens and handle endpoints accurately', async () => {
  const calls: Array<{ url: string; method: string; auth: string | undefined; body?: string }> = [];
  const fakeFetch = (async (input: string | URL, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      auth: headers.Authorization,
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify({ products: [], orders: [], syncedCount: 1 }), { status: 200 });
  }) as typeof fetch;

  const env = {
    SELLIFY_BASE_URL: 'https://sellify.example.com/api/integration/',
    SELLIFY_PUBLIC_KEY: 'slf_pub_123',
    SELLIFY_SECRET_KEY: 'slf_sec_456',
    SELLIFY_WEBHOOK_SECRET: 'whsec_789',
  } as unknown as NodeJS.ProcessEnv;

  const status = getSellifyPublicStatus(env);
  assert.equal(status.configured, true);
  assert.equal(status.hasWebhookSecret, true);
  assert.equal('secretKey' in status, false);

  await fetchSellifyProducts({ category: 'Luxury', search: 'Meridian' }, { fetchImpl: fakeFetch, env });
  await syncProductsToSellify([{ title: 'Auren', sku: 'AU-1', priceCents: 120000 }], { fetchImpl: fakeFetch, env });
  await syncOrderToSellify(
    {
      externalOrderId: 'TMP-1',
      source: 'external_website',
      customer: { name: 'Amina', email: 'amina@example.com' },
      items: [{ title: 'Auren', sku: 'AU-1', unitPriceCents: 120000, quantity: 1 }],
    },
    { fetchImpl: fakeFetch, env },
  );
  await fetchSellifyOrders({ status: 'Shipped', limit: 10 }, { fetchImpl: fakeFetch, env });

  assert.equal(calls[0].url, 'https://sellify.example.com/api/integration/products?category=Luxury&search=Meridian');
  assert.equal(calls[0].auth, 'Bearer slf_pub_123');
  assert.equal(calls[1].url, 'https://sellify.example.com/api/integration/products/sync');
  assert.equal(calls[1].auth, 'Bearer slf_sec_456');
  assert.equal(calls[2].url, 'https://sellify.example.com/api/integration/orders');
  assert.equal(calls[2].auth, 'Bearer slf_sec_456');
  assert.equal(calls[3].url, 'https://sellify.example.com/api/integration/orders?status=Shipped&limit=10');
});

test('Express webhook endpoint verifies HMAC, deduplicates deliveryId, and updates webhook snapshot', async () => {
  resetWebhookStoreForTests();
  const prevSecret = process.env.SELLIFY_WEBHOOK_SECRET;
  process.env.SELLIFY_WEBHOOK_SECRET = 'whsec_live_secret';

  const app = createSellifyApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  try {
    const port = (server.address() as AddressInfo).port;
    const base = `http://127.0.0.1:${port}`;

    const badRes = await fetch(`${base}/api/webhooks/sellify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sellify-signature': 't=1,v1=deadbeef' },
      body: JSON.stringify({ event: 'product.created' }),
    });
    assert.equal(badRes.status, 401);

    const payload = JSON.stringify({
      event: 'product.created',
      deliveryId: 'whd-100',
      product: {
        id: 'prod-sellify-1',
        title: 'Sellify Tourbillon',
        sku: 'SLF-TB-01',
        priceCents: 990000,
        category: 'Luxury',
        inventoryCount: 7,
        images: ['https://cdn.example.com/tb.jpg'],
      },
    });
    const nowSec = Math.floor(Date.now() / 1000);
    const sig = signBody(payload, 'whsec_live_secret', nowSec);

    const okRes = await fetch(`${base}/api/webhooks/sellify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sellify-signature': sig },
      body: payload,
    });
    assert.equal(okRes.status, 200);
    const okJson = (await okRes.json()) as { received: boolean; duplicate: boolean; sku: string };
    assert.equal(okJson.received, true);
    assert.equal(okJson.duplicate, false);
    assert.equal(okJson.sku, 'SLF-TB-01');

    const dupRes = await fetch(`${base}/api/webhooks/sellify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sellify-signature': sig },
      body: payload,
    });
    const dupJson = (await dupRes.json()) as { duplicate: boolean };
    assert.equal(dupJson.duplicate, true);

    const snapRes = await fetch(`${base}/api/sellify/webhook-events`);
    const snapJson = (await snapRes.json()) as { upserts: Array<{ sku: string }> };
    assert.equal(snapJson.upserts.length, 1);
    assert.equal(snapJson.upserts[0].sku, 'SLF-TB-01');
  } finally {
    server.close();
    if (prevSecret === undefined) delete process.env.SELLIFY_WEBHOOK_SECRET;
    else process.env.SELLIFY_WEBHOOK_SECRET = prevSecret;
    resetWebhookStoreForTests();
  }
});
