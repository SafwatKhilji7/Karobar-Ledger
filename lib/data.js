import { db } from './db';
// All money is stored as integer paisa
export const rs = p => 'PKR ' + (p / 100).toLocaleString('en-PK');
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
export const status = i => i.paid >= i.total ? 'paid' : i.due < today() ? 'overdue' : 'open';
export async function load() {
  const d = await db();
  const [products, customers, invoices, payments] = await Promise.all(
    ['products', 'customers', 'invoices', 'payments'].map(c => d.collection(c).find().sort({ _id: 1 }).toArray()));
  const byId = Object.fromEntries(customers.map(c => [String(c._id), c]));
  for (const c of customers) c.balance = 0;
  for (const i of invoices) { i.customer = byId[String(i.customerId)]; i.customer.balance += i.total - i.paid; }
  return { products, customers, invoices, payments };
}
