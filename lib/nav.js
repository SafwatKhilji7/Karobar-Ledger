'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Nav({ links }) {
  const path = usePathname();
  return <nav>{links.map(([href, label]) => <Link key={href} href={href} className={(href === '/' ? path === '/' : path.startsWith(href)) ? 'on' : ''}>{label}</Link>)}</nav>;
}
