import Link from 'next/link';
import { load, rs, status } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table } from '@/lib/ui';
import Icon from '@/lib/icons';

export default async function Home({ searchParams }) {
  await requireUser();
  const { q = '', s = '' } = await searchParams, { products, invoices, payments } = await load();
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const list = invoices.filter(i => `${i.number} ${i.customer.shop} ${i.customer.name}`.toLowerCase().includes(q.toLowerCase()) && (!s || status(i) === s));
  const lowStock = products.filter(p => p.stock <= p.limit);
  const openCount = invoices.filter(i => i.total > i.paid).length;
  const overdueCount = invoices.filter(i => status(i) === 'overdue').length;
  const cards = [
    { label: 'Total sales', value: rs(sum(invoices, i => i.total)), note: `${invoices.length} invoice${invoices.length === 1 ? '' : 's'}`, icon: 'trend', tone: 'indigo' },
    { label: 'Received', value: rs(sum(payments, p => p.amount)), note: `${payments.length} payment${payments.length === 1 ? '' : 's'}`, icon: 'wallet', tone: 'green' },
    { label: 'Outstanding', value: rs(sum(invoices, i => i.total - i.paid)), note: `${openCount} open invoice${openCount === 1 ? '' : 's'}`, icon: 'clock', tone: 'amber' },
    { label: 'Overdue', value: overdueCount, note: overdueCount ? 'Needs follow up' : 'All clear', icon: 'alert', tone: 'rose' },
  ];
  return <>
    <div className="page-head">
      <div><span className="eyebrow">Daily overview</span><h1>Aaj ka hisab</h1><p className="page-sub">Sales, wasooli aur udhaar ek nazar mein.</p></div>
      <div className="quick-actions">
        <Link href="/invoice" className="btn btn-primary"><Icon name="plus" size={17} />New bill</Link>
        <Link href="/ledger" className="btn btn-ghost"><Icon name="book" size={17} />Ledger</Link>
      </div>
    </div>
    <div className="stats-grid">
      {cards.map(c => <div className={`stat-card ${c.tone}`} key={c.label}>
        <span className="stat-icon"><Icon name={c.icon} size={21} /></span>
        <div><span className="stat-label">{c.label}</span><strong>{c.value}</strong><small>{c.note}</small></div>
      </div>)}
    </div>
    <form className="card toolbar-card">
      <label>Search<input name="q" defaultValue={q} placeholder="Invoice number or shop name" /></label>
      <label>Status<select name="s" defaultValue={s}><option value="">All statuses</option><option value="open">Open</option><option value="overdue">Overdue</option><option value="paid">Paid</option></select></label>
      <button><Icon name="search" size={17} />Filter</button>
    </form>
    <div className="section-head"><h2>Invoices</h2><span className="count-pill">{list.length}</span></div>
    <Table head={['Invoice', 'Shop', 'Total', 'Due', 'Due date', 'Status', 'Follow up']} rows={list.map(i => [
      <Link key="n" href={`/invoice/${i._id}`} className="link-strong">{i.number}</Link>,
      i.customer.shop,
      rs(i.total),
      rs(i.total - i.paid),
      i.due,
      <span key="s" className={`badge ${status(i)}`}>{status(i)}</span>,
      i.total > i.paid ? <a key="w" target="_blank" rel="noopener" className="wa-link" href={`https://wa.me/${i.customer.phone.replace(/\D/g, '').replace(/^0/, '92')}?text=${encodeURIComponent(`Hello ${i.customer.name}, ${rs(i.total - i.paid)} is due on ${i.number} (due date ${i.due}).`)}`}>WhatsApp</a> : ''
    ])} empty="No invoices match" />
    <div className="section-head"><h2>Low stock</h2><span className={`count-pill ${lowStock.length ? 'warn' : ''}`}>{lowStock.length}</span></div>
    <Table head={['Product', 'Left', 'Limit']} rows={lowStock.map(p => [p.name, <span key="l" className={p.stock === 0 ? 'stock-zero' : 'stock-low'}>{p.stock}</span>, p.limit])} empty="Stock is fine" />
  </>;
}
