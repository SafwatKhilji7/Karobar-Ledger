import { MongoClient } from 'mongodb';
export async function client() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing in .env.local');
  globalThis._mongo ??= new MongoClient(process.env.MONGODB_URI).connect().catch(e => { globalThis._mongo = undefined; throw e; });
  return globalThis._mongo;
}
export const db = async () => (await client()).db();
