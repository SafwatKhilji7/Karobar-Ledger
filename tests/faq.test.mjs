import test from 'node:test';
import assert from 'node:assert/strict';
import { faqs, answer } from '../lib/faq.js';
test('has at least 8 FAQs', () => assert.ok(faqs.length >= 8));
test('each suggested question gets its own answer', () => { for (const [q, , a] of faqs) assert.equal(answer(q), a, q); });
test('unknown inputs get the fallback', () => { for (const q of ['What is the weather?', 'Delete all invoices']) assert.match(answer(q), /do not know/); });
