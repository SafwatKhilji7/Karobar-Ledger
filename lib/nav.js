'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './icons';

const icons = {
  '/': 'home',
  '/invoice': 'receipt',
  '/ledger': 'book',
  '/products': 'box',
  '/customers': 'users',
  '/help': 'sparkles',
  '/users': 'shield',
};

export default function Nav({ links }) {
  const path = usePathname();
  return <nav>
    <Link href="/" className="brand">
      <span className="brand-mark"><Icon name="store" size={23} /></span>
      <span className="brand-text">Karobar<small>Ledger</small></span>
    </Link>
    <div className="nav-links">
      {links.map(([href, label]) => {
        const on = href === '/' ? path === '/' : path.startsWith(href);
        return <Link key={href} href={href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
          <Icon name={icons[href] || 'info'} size={19} /><span>{label}</span>
        </Link>;
      })}
    </div>
  </nav>;
}
