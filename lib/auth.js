import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ObjectId } from 'mongodb';
import { db } from './db';

function sign(v) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is missing');
  return createHmac('sha256', process.env.AUTH_SECRET).update(v).digest('hex');
}
export async function startSession(id) {
  const v = `${id}.${Date.now() + 86400000}`;
  (await cookies()).set('session', `${v}.${sign(v)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 86400 });
}
export async function getUser() {
  const [id, exp, sig = ''] = ((await cookies()).get('session')?.value || '').split('.');
  const good = id && sign(`${id}.${exp}`);
  if (!good || sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good)) || Date.now() > +exp) return null;
  const user = await (await db()).collection('users').findOne({ _id: new ObjectId(id) });
  if (!user || (user.status && user.status !== 'active')) return null;
  return user;
}
export async function requireUser(role) {
  const user = await getUser();
  if (!user) redirect('/login');
  if (role && user.role !== role) redirect('/');
  return user;
}
