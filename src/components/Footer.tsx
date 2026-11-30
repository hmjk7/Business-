import { ArrowUpRight, Camera, Clock3, Globe2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { Brand } from './Header';

export default function Footer() {
  const { settings } = useStore();
  return <footer className="site-footer"><div className="footer-main page-shell">
    <div className="footer-brand"><Link to="/"><Brand light /></Link><p>Considered watches for everyday rituals, personal milestones, and everything in between. Curated in Dhaka, delivered across Bangladesh.</p><div className="socials"><a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera size={17} /></a><a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><MessageCircle size={17} /></a><a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Globe2 size={17} /></a></div></div>
    <div className="footer-column"><h3>Shop</h3><Link to="/shop?gender=Men">Men’s Watches</Link><Link to="/shop?gender=Women">Women’s Watches</Link><Link to="/shop?category=Smart">Smart Watches</Link><Link to="/shop?category=Classic">Classic Watches</Link><Link to="/contact">Accessories & Care</Link></div>
    <div className="footer-column"><h3>Customer Care</h3><Link to="/account">Track Order</Link><Link to="/contact#faq">Shipping & Delivery</Link><Link to="/contact#faq">Returns & Refunds</Link><Link to="/contact#faq">FAQs</Link><Link to="/contact">Help Center</Link></div>
    <div className="footer-column"><h3>Company</h3><Link to="/about">About Us</Link><Link to="/about">Our Story</Link><Link to="/contact">Contact</Link><Link to="/#stories">Watch Stories</Link><Link to="/wishlist">Your Wishlist</Link></div>
    <div className="footer-contact"><h3>Contact Us</h3><p><MapPin size={15} />{settings.contactAddress}</p><a href={`tel:${settings.contactPhone}`}><Phone size={15} />{settings.contactPhone}</a><a href={`mailto:${settings.contactEmail}`}><Mail size={15} />{settings.contactEmail}</a><p><Clock3 size={15} />Saturday–Thursday, 10am–7pm</p><Link to="/contact" className="text-link">Book a private viewing <ArrowUpRight size={14} /></Link></div>
  </div><div className="footer-payments page-shell"><span>Flexible ways to pay</span><div><b>bKash</b><b>Nagad</b><b>Rocket</b><b>VISA</b><b>Mastercard</b><b>COD</b></div></div><div className="footer-bottom page-shell"><p>© {new Date().getFullYear()} {settings.brandName} Dhaka. All rights reserved.</p><p>Demo catalog · Fictional product brands · No live payments</p><div><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Service</Link></div></div>
  </footer>;
}
