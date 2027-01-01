import Link from 'next/link';
import { load, rs, today, status } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table } from '@/lib/ui';
export default async function Home({ searchParams }) {
  await requireUser();
  const { q = '', s = '' } = await searchParams, { products, invoices, payments } = await load();
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const list = invoices.filter(i => `${i.number} ${i.customer.shop} ${i.customer.name}`.toLowerCase().includes(q.toLowerCase()) && (!s || status(i) === s));
  const cards = [['Sales', rs(sum(invoices, i => i.total))], ['Received', rs(sum(payments, p => p.amount))], ['Outstanding', rs(sum(invoices, i => i.total - i.paid))], ['Overdue', invoices.filter(i => status(i) === 'overdue').length]];
  return <><h1>Daily overview</h1>
    <div className="row stats">{cards.map(([t, v]) => <p className="stat" key={t}>{t}<strong>{v}</strong></p>)}</div>
    <form className="card row"><label>Search<input name="q" defaultValue={q} placeholder="Invoice or shop" /></label><label>Status<select name="s" defaultValue={s}><option value="">All</option><option value="open">Open</option><option value="overdue">Overdue</option><option value="paid">Paid</option></select></label><button>Filter</button></form>
    <Table head={['Invoice', 'Shop', 'Total', 'Due', 'Due date', 'Status', 'Follow up']} rows={list.map(i => [<Link key="n" href={`/invoice/${i._id}`}>{i.number}</Link>, i.customer.shop, rs(i.total), rs(i.total - i.paid), i.due, <span key="s" className={`badge ${status(i)}`}>{status(i)}</span>,
      i.total > i.paid ? <a key="w" target="_blank" rel="noopener" href={`https://wa.me/${i.customer.phone.replace(/\D/g, '').replace(/^0/, '92')}?text=${encodeURIComponent(`Hello ${i.customer.name}, ${rs(i.total - i.paid)} is due on ${i.number} (due date ${i.due}).`)}`}>WhatsApp</a> : ''])} empty="No invoices match" />
    <h2>Low stock</h2><Table head={['Product', 'Left', 'Limit']} rows={products.filter(p => p.stock <= p.limit).map(p => [p.name, p.stock, p.limit])} empty="Stock is fine" /></>;
}
