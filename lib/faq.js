// Approved answers only. No API, no business data.
export const faqs = [
  ['How do I create an invoice?', ['create', 'new bill', 'invoice banan'], 'Open New bill, choose the customer and due date, add items, then press Save invoice.'],
  ['How do I record a partial payment?', ['partial', 'thori payment'], 'On New bill, enter the amount received in Paid now. The rest stays as udhaar.'],
  ['How do I sell fully on credit?', ['credit', 'udhaar'], 'Enter 0 in Paid now and set the due date.'],
  ['How do I receive a later payment?', ['later', 'receive payment', 'wasooli'], 'Open Ledger, show the customer, choose the invoice, enter the amount and press Record.'],
  ['How do I receive stock?', ['stock receive', 'receive stock', 'maal'], 'The Owner opens Products, chooses the product, enters the quantity and presses Receive.'],
  ['How do I print a customer statement?', ['statement'], 'Open Ledger, show the customer and press Statement print.'],
  ['How do I print an invoice?', ['print invoice', 'print an invoice', 'print bill'], 'On Home, press the invoice number, then Print invoice.'],
  ['Where do I see low stock?', ['low stock'], 'See the Low stock list on Home, or tick Low stock only on Products.'],
  ['How do I add a customer?', ['add a customer', 'add customer'], 'Open Customers, fill in name, shop, phone and area, then press Add customer.'],
  ['Where is everything in the app?', ['navigation', 'menu', 'where is'], 'The bottom menu has Home, New bill, Ledger, Products, Customers, Help and, for the Owner, Staff.'],
  ['Who can add staff?', ['staff', 'user'], 'Only the Owner can add or remove staff, from the Staff page.']
];
export const answer = q => faqs.find(([title, keys]) => title.toLowerCase() === q.toLowerCase() || keys.some(k => q.toLowerCase().includes(k)))?.[2]
  || 'I do not know that one. Try a suggested question, or ask the Owner.';
