import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreProvider';
import Layout from './components/Layout';
import NotFound, { PageLoader } from './pages/NotFound';

const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Compare = lazy(() => import('./pages/Compare'));
const Account = lazy(() => import('./pages/Account'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));

export default function App() {
  return <BrowserRouter><StoreProvider><Suspense fallback={<PageLoader />}><Routes><Route path="/admin" element={<Admin />} /><Route path="*" element={<Layout><Routes><Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} /><Route path="/product/:id" element={<ProductDetails />} /><Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} /><Route path="/order/:id" element={<OrderConfirmation />} /><Route path="/wishlist" element={<Wishlist />} /><Route path="/compare" element={<Compare />} /><Route path="/account" element={<Account />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/privacy" element={<PolicyPage type="privacy" />} /><Route path="/terms" element={<PolicyPage type="terms" />} /><Route path="*" element={<NotFound />} /></Routes></Layout>} /></Routes></Suspense></StoreProvider></BrowserRouter>;
}
