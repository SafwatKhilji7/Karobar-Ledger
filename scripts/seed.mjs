import { MongoClient } from 'mongodb';
import { hash } from '../lib/password.js';
const client = await new MongoClient(process.env.MONGODB_URI).connect(), db = client.db();
for (const [c, key] of [['users', 'email'], ['products', 'sku'], ['invoices', 'requestId'], ['payments', 'requestId'], ['stockMovements', 'requestId']])
  await db.collection(c).createIndex({ [key]: 1 }, { unique: true, partialFilterExpression: { [key]: { $exists: true } } });
if (await db.collection('users').countDocuments()) console.log('Data already exists. Indexes checked.');
else {
  const { OWNER_PASSWORD = 'owner12345', STAFF_PASSWORD = 'staff12345', OWNER_EMAIL = 'owner@test.com', STAFF_EMAIL = 'staff@test.com', OWNER_NAME = 'Safwat', STAFF_NAME = 'Sara' } = process.env;
  await db.collection('users').insertMany([
    { name: OWNER_NAME, email: OWNER_EMAIL, password: hash(OWNER_PASSWORD), role: 'Owner' },
    { name: STAFF_NAME, email: STAFF_EMAIL, password: hash(STAFF_PASSWORD), role: 'Staff' }]);
  // Charging cable starts at 0 so the demo can receive 20
  await db.collection('products').insertMany([
    { name: 'Charging cable', sku: 'CB-01', category: 'Cables', price: 50000, stock: 0, limit: 5 },
    { name: 'Handsfree', sku: 'HF-01', category: 'Audio', price: 35000, stock: 3, limit: 5 }]);
  await db.collection('customers').insertOne({ name: 'Bilal Ahmed', shop: 'Bilal Mobile', phone: '0300-0000000', area: 'Saddar' });
  console.log('Seed done.');
}
await client.close();
