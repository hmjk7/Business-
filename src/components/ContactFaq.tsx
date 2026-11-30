import { ChevronDown } from 'lucide-react';
import { SectionHeading } from './Breadcrumbs';

const questions = [
  { q: 'How long does delivery take?', a: 'For this demonstration, the indicative estimate is 1–2 business days inside Dhaka and 2–5 business days elsewhere in Bangladesh after dispatch. Complimentary delivery applies when the discounted subtotal reaches ৳10,000.' },
  { q: 'Can I pay cash on delivery?', a: 'The demo checkout supports a Cash on Delivery interface, along with bKash, Nagad, Rocket and card demonstrations. No real payment gateway is connected and no payment is collected or verified.' },
  { q: 'Are the watch brands shown authentic merchandise?', a: 'No. Every product name and brand in this catalog is fictional and created for demonstration. Product photography is illustrative. This store does not claim to sell authentic merchandise from those fictional labels.' },
  { q: 'What is your return policy?', a: 'The sample policy allows a return request within 7 days of delivery. Watches must be unworn and include all packaging, warranty cards and accessories. Personalized or final-sale items would be excluded.' },
  { q: 'How does watch servicing and warranty work?', a: 'Each product shows its relevant sample warranty—typically one or two years for manufacturing faults. Wear to straps, accidental damage, water damage beyond the stated rating and battery replacement are normally excluded.' },
  { q: 'How do I choose the right case size?', a: 'Wrists under 16 cm often suit 28–38 mm cases; 38–42 mm suits many medium wrists; larger cases make a stronger statement. Lug shape and strap width matter too, so compare the full specifications rather than diameter alone.' },
  { q: 'Can I order a watch as a gift?', a: 'Yes. The demonstration collection includes coordinated couple watches and gift-ready presentation packaging. At a real store, gift notes and privacy-safe invoices could be enabled at fulfillment.' },
];

export default function ContactFaq() {
  return <section className="faq-section page-shell" id="faq"><SectionHeading eyebrow="GOOD TO KNOW" title="Frequently asked questions" description="Straightforward answers to the things our clients ask most." /><div className="faq-list">{questions.map((item, index) => <details key={item.q} open={index === 0}><summary><span>{String(index + 1).padStart(2, '0')}</span><strong>{item.q}</strong><ChevronDown size={18} /></summary><p>{item.a}</p></details>)}</div></section>;
}
