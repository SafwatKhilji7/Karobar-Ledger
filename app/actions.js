'use server';
import { ObjectId } from 'mongodb';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { db, client } from '@/lib/db';
import { requireUser, startSession } from '@/lib/auth';
import { hash, verify } from '@/lib/password';
import { today } from '@/lib/data';

class Invalid extends Error {}
const fail = m => { throw new Invalid(m); };
const text = (f, k) => String(f.get(k) || '').trim() || fail(k + ' is required');
const whole = (f, k, min = 0) => { const n = Number(text(f, k)); return Number.isSafeInteger(n) && n >= min ? n : fail('Invalid ' + k); };
const money = (f, k) => { const s = text(f, k); return /^\d{1,9}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : fail('Invalid amount'); };
const method = f => ['Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash'].includes(f.get('method')) ? f.get('method') : fail('Invalid payment method');
const go = (path, msg) => redirect(`${path}${path.includes('?') ? '&' : '?'}msg=${encodeURIComponent(msg)}`);
const col = async n => (await db()).collection(n);
async function atomic(fn) {
  const c = await client(), session = c.startSession();
  try { return await session.withTransaction(() => fn(n => c.db().collection(n), { session })); }
  finally { await session.endSession(); }
}
// Runs a change, then redirects with a readable message
async function run(path, work) {
  let target = path, msg;
  try { const r = await work(); [msg, target = path] = [].concat(r); }
  catch (e) {
    if (e instanceof Invalid) msg = e.message;
    else if (e.code === 11000) msg = 'Already saved, nothing was duplicated';
    else { console.error(e); msg = 'Could not save. Nothing was changed.'; }
  }
  go(target, msg);
}
const log = (c, o, user, action, details) => c('auditLog').insertOne({ by: user.email, action, details, at: new Date() }, o);

export async function login(f) {
  const u = await (await col('users')).findOne({ email: String(f.get('email')).trim().toLowerCase() });
  if (!u || !verify(String(f.get('password')), u.password)) go('/login', 'Wrong email or password');
  if (u.status && u.status !== 'active') go('/login', u.status === 'pending' ? 'Waiting for Owner approval' : 'This account is not active');
  await startSession(u._id);
  redirect('/');
}
export async function logout() { (await cookies()).delete('session'); redirect('/login'); }

export async function addProduct(f) {
  const user = await requireUser('Owner');
  await run('/products', () => atomic(async (c, o) => {
    const p = { sku: text(f, 'sku').toUpperCase(), name: text(f, 'name'), category: text(f, 'category'), price: money(f, 'price'), stock: whole(f, 'stock'), limit: whole(f, 'limit') };
    const { insertedId } = await c('products').insertOne(p, o);
    await c('stockMovements').insertOne({ productId: insertedId, type: 'opening', qty: p.stock, by: user.email, at: new Date() }, o);
    return 'Product added';
  }));
}
export async function editProduct(f) {
  const user = await requireUser('Owner');
  await run('/products', () => atomic(async (c, o) => {
    const _id = new ObjectId(text(f, 'product')), change = { price: money(f, 'price'), limit: whole(f, 'limit') };
    for (const k of ['name', 'category']) { const v = String(f.get(k) || '').trim(); if (v) change[k] = v; }
    const old = await c('products').findOneAndUpdate({ _id }, { $set: change }, o) || fail('Product not found');
    await log(c, o, user, 'edit product', { sku: old.sku, before: { name: old.name, category: old.category, price: old.price, limit: old.limit }, after: change });
    return 'Product updated';
  }));
}
export async function receiveStock(f) {
  const user = await requireUser('Owner');
  await run('/products', () => atomic(async (c, o) => {
    const productId = new ObjectId(text(f, 'product')), qty = whole(f, 'qty', 1);
    await c('stockMovements').insertOne({ requestId: text(f, 'requestId'), productId, type: 'receipt', qty, by: user.email, at: new Date() }, o);
    const r = await c('products').updateOne({ _id: productId }, { $inc: { stock: qty } }, o);
    if (!r.matchedCount) fail('Product not found');
    return 'Stock received';
  }));
}
export async function addCustomer(f) {
  await requireUser();
  await run('/customers', async () => {
    await (await col('customers')).insertOne(Object.fromEntries(['name', 'shop', 'phone', 'area'].map(k => [k, text(f, k)])));
    return 'Customer saved';
  });
}
export async function addInvoice(f) {
  const user = await requireUser();
  await run('/invoice', () => atomic(async (c, o) => {
    const requestId = text(f, 'requestId');
    const done = await c('invoices').findOne({ requestId }, o);
    if (done) return ['This sale was already saved', '/invoice/' + done._id];
    const customerId = new ObjectId(text(f, 'customer'));
    if (!await c('customers').findOne({ _id: customerId }, o)) fail('Choose a customer');
    const qtys = f.getAll('qty'), wanted = {};
    f.getAll('product').forEach((id, i) => { const q = Number(qtys[i]); if (!id || !Number.isSafeInteger(q) || q < 1) fail('Check each product and quantity'); wanted[id] = (wanted[id] || 0) + q; });
    const items = [];
    for (const [id, qty] of Object.entries(wanted)) {
      const p = await c('products').findOneAndUpdate({ _id: new ObjectId(id), stock: { $gte: qty } }, { $inc: { stock: -qty } }, o) || fail('Not enough stock');
      items.push({ productId: p._id, name: p.name, price: p.price, qty });
    }
    if (!items.length) fail('Add at least one product');
    const total = items.reduce((t, x) => t + x.price * x.qty, 0), paid = money(f, 'paid'), due = text(f, 'due');
    if (paid > total) fail('Payment is more than the total');
    if (due < today()) fail('Due date cannot be in the past');
    const n = await c('counters').findOneAndUpdate({ _id: 'invoice' }, { $inc: { n: 1 } }, { ...o, upsert: true, returnDocument: 'after' });
    const number = 'INV-' + String(n.n).padStart(3, '0');
    const { insertedId } = await c('invoices').insertOne({ requestId, number, customerId, items, total, paid, date: today(), due, by: user.email }, o);
    for (const x of items) await c('stockMovements').insertOne({ productId: x.productId, type: 'sale', qty: -x.qty, invoice: number, by: user.email, at: new Date() }, o);
    if (paid) await c('payments').insertOne({ requestId, customerId, invoiceId: insertedId, amount: paid, method: method(f), reference: String(f.get('reference') || ''), date: today(), by: user.email }, o);
    return [number + ' saved', '/invoice/' + insertedId];
  }));
}
export async function addPayment(f) {
  const user = await requireUser();
  await run('/ledger', () => atomic(async (c, o) => {
    const requestId = text(f, 'requestId');
    if (await c('payments').findOne({ requestId }, o)) return 'This payment was already saved';
    const _id = new ObjectId(text(f, 'invoice')), amount = money(f, 'amount');
    if (!amount) fail('Amount must be more than zero');
    const inv = await c('invoices').findOneAndUpdate({ _id, $expr: { $lte: [{ $add: ['$paid', amount] }, '$total'] } }, { $inc: { paid: amount } }, o) || fail('Payment is more than the invoice balance');
    await c('payments').insertOne({ requestId, customerId: inv.customerId, invoiceId: _id, amount, method: method(f), reference: String(f.get('reference') || ''), date: today(), by: user.email }, o);
    return ['Payment recorded for ' + inv.number, '/ledger?c=' + inv.customerId];
  }));
}
export async function addStaff(f) {
  const user = await requireUser('Owner');
  await run('/users', () => atomic(async (c, o) => {
    const email = text(f, 'email').toLowerCase(), password = text(f, 'password');
    if (password.length < 8) fail('Password needs at least 8 characters');
    await c('users').insertOne({ name: text(f, 'name'), email, password: hash(password), role: 'Staff' }, o);
    await log(c, o, user, 'add staff', { email });
    return 'Staff added';
  }));
}
export async function setStaffStatus(f) {
  const user = await requireUser('Owner');
  await run('/users', () => atomic(async (c, o) => {
    const status = ['active', 'inactive', 'rejected'].includes(f.get('status')) ? f.get('status') : fail('Invalid status');
    const old = await c('users').findOneAndUpdate({ _id: new ObjectId(text(f, 'id')), role: 'Staff' }, { $set: { status } }, o) || fail('Staff not found');
    await log(c, o, user, 'staff status', { email: old.email, before: old.status || 'active', after: status });
    return old.name + ' is now ' + status;
  }));
}
// Public: creates a Staff request only, never an Owner
export async function register(f) {
  await run('/register', async () => {
    const email = text(f, 'email').toLowerCase(), password = text(f, 'password');
    if (password.length < 8) fail('Password needs at least 8 characters');
    await (await col('users')).insertOne({ name: text(f, 'name'), email, password: hash(password), role: 'Staff', status: 'pending' });
    return ['Request sent. You can log in after the Owner approves it.', '/login'];
  });
}
export async function editCustomer(f) {
  const user = await requireUser();
  await run('/customers', () => atomic(async (c, o) => {
    const _id = new ObjectId(text(f, 'customer')), change = { phone: text(f, 'phone'), area: text(f, 'area') };
    const old = await c('customers').findOneAndUpdate({ _id }, { $set: change }, o) || fail('Customer not found');
    await log(c, o, user, 'edit customer', { shop: old.shop, before: { phone: old.phone, area: old.area }, after: change });
    return 'Customer updated';
  }));
}
