require('dotenv').config();
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

const XENDIT_API_KEY = process.env.XENDIT_API_KEY;
const XENDIT_BASE_URL = process.env.XENDIT_BASE_URL || 'https://api.xendit.co';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

if (!XENDIT_API_KEY) {
  console.error('XENDIT_API_KEY wajib diisi di .env');
  process.exit(1);
}

const orders = {};

const paymentMethods = {
  VA_BCA: { group: 'Virtual Account', name: 'BCA', channel: 'BCA_VIRTUAL_ACCOUNT' },
  VA_BNI: { group: 'Virtual Account', name: 'BNI', channel: 'BNI_VIRTUAL_ACCOUNT' },
  VA_BRI: { group: 'Virtual Account', name: 'BRI', channel: 'BRI_VIRTUAL_ACCOUNT' },
  VA_MANDIRI: { group: 'Virtual Account', name: 'Mandiri', channel: 'MANDIRI_VIRTUAL_ACCOUNT' },
  VA_PERMATA: { group: 'Virtual Account', name: 'Permata', channel: 'PERMATA_VIRTUAL_ACCOUNT' },
  VA_CIMB: { group: 'Virtual Account', name: 'CIMB Niaga', channel: 'CIMB_VIRTUAL_ACCOUNT' },
  VA_DANAMON: { group: 'Virtual Account', name: 'Danamon', channel: 'DANAMON_VIRTUAL_ACCOUNT' },
  VA_BSI: { group: 'Virtual Account', name: 'BSI', channel: 'BSI_VIRTUAL_ACCOUNT' },
  QRIS: { group: 'QRIS', name: 'QRIS', channel: 'QRIS' },
  EWALLET_OVO: { group: 'E-Wallet', name: 'OVO', channel: 'OVO' },
  EWALLET_DANA: { group: 'E-Wallet', name: 'DANA', channel: 'DANA' },
  EWALLET_SHOPEEPAY: { group: 'E-Wallet', name: 'ShopeePay', channel: 'SHOPEEPAY' },
  EWALLET_LINKAJA: { group: 'E-Wallet', name: 'LinkAja', channel: 'LINKAJA' },
  EWALLET_GOPAY: { group: 'E-Wallet', name: 'GoPay', channel: 'GOPAY' },
  CASH: { group: 'Cash', name: 'Tunai', channel: 'CASH' },
};

const products = [
  { id: 'PROD-001', name: 'Sepatu Running Pro', price: 250000, category: 'Fashion', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop', stock: 15 },
  { id: 'PROD-002', name: 'Tas Ransel Premium', price: 180000, category: 'Fashion', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop', stock: 20 },
  { id: 'PROD-003', name: 'Jam Tangan Smart', price: 450000, category: 'Elektronik', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop', stock: 8 },
  { id: 'PROD-004', name: 'Phone Case Premium', price: 85000, category: 'Aksesoris', image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=300&h=300&fit=crop', stock: 50 },
  { id: 'PROD-005', name: 'Headphone Wireless', price: 320000, category: 'Elektronik', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop', stock: 12 },
  { id: 'PROD-006', name: 'Kemeja Casual', price: 175000, category: 'Fashion', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&h=300&fit=crop', stock: 25 },
  { id: 'PROD-007', name: 'Mug Keramik', price: 65000, category: 'Aksesoris', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=300&h=300&fit=crop', stock: 40 },
  { id: 'PROD-008', name: 'Tas Selempang', price: 125000, category: 'Fashion', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&h=300&fit=crop', stock: 30 },
];

function xenditAuth() {
  return 'Basic ' + Buffer.from(XENDIT_API_KEY + ':').toString('base64');
}

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/categories', (req, res) => {
  const cats = [...new Set(products.map(p => p.category))];
  res.json(cats);
});

app.post('/api/products', (req, res) => {
  const { name, price, category, image, stock } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ error: true, message: 'Nama, harga, dan kategori wajib diisi' });
  }
  const id = 'PROD-' + String(Date.now()).slice(-6);
  const product = { id, name, price: Number(price), category, image: image || '', stock: stock !== undefined ? Number(stock) : 50 };
  products.push(product);
  console.log(`[PRODUK] Ditambahkan: ${name}`);
  res.json({ success: true, product });
});

app.put('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: true, message: 'Produk tidak ditemukan' });
  const { name, price, category, image, stock } = req.body;
  if (name) products[idx].name = name;
  if (price) products[idx].price = Number(price);
  if (category) products[idx].category = category;
  if (image !== undefined) products[idx].image = image;
  if (stock !== undefined) products[idx].stock = Number(stock);
  console.log(`[PRODUK] Diupdate: ${products[idx].name}`);
  res.json({ success: true, product: products[idx] });
});

app.delete('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: true, message: 'Produk tidak ditemukan' });
  const removed = products.splice(idx, 1)[0];
  console.log(`[PRODUK] Dihapus: ${removed.name}`);
  res.json({ success: true, message: `${removed.name} dihapus` });
});

app.get('/api/payment-methods', (req, res) => {
  res.json(paymentMethods);
});

const multer = require('multer');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'prod-' + Date.now() + '-' + Math.floor(Math.random() * 10000) + ext);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => { const allowed = /jpeg|jpg|png|gif|webp/; cb(null, allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)); } });

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: true, message: 'File tidak valid (maks 5MB, format: jpg/png/gif/webp)' });
  const url = '/uploads/' + req.file.filename;
  console.log(`[UPLOAD] ${url}`);
  res.json({ success: true, url });
});

app.post('/api/init-order', (req, res) => {
  const { customer, cart } = req.body;
  if (!customer?.name || !customer?.email) {
    return res.status(400).json({ error: true, message: 'Nama dan email wajib diisi' });
  }
  if (customer.name.trim().length < 3) {
    return res.status(400).json({ error: true, message: 'Nama minimal 3 karakter' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(customer.email)) {
    return res.status(400).json({ error: true, message: 'Format email tidak valid' });
  }
  if (customer.phone && !/^0[0-9]{9,13}$/.test(customer.phone)) {
    return res.status(400).json({ error: true, message: 'Nomor HP harus diawali 0 dan minimal 10 digit' });
  }

  const cartData = cart || {};
  const entries = Object.entries(cartData);
  if (entries.length === 0) {
    return res.status(400).json({ error: true, message: 'Pilih minimal 1 produk' });
  }

  const items = entries.map(([id, qty]) => {
    const p = products.find(x => x.id === id);
    if (!p) return null;
    return { ...p, quantity: qty };
  }).filter(Boolean);

  if (items.length === 0) {
    return res.status(400).json({ error: true, message: 'Produk tidak valid' });
  }

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderId = uuidv4();
  const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  orders[orderId] = {
    id: orderId,
    invoiceNumber,
    items,
    totalAmount,
    customer,
    createdAt: new Date().toISOString(),
    paymentResult: null,
    paymentStatus: null,
    paymentUpdatedAt: null,
  };
  res.json({ success: true, orderId, invoiceNumber, totalAmount });
});

app.get('/api/order/:orderId', (req, res) => {
  const order = orders[req.params.orderId];
  if (!order) return res.status(404).json({ error: true, message: 'Order tidak ditemukan' });
  res.json({ success: true, order });
});

app.post('/api/create-payment', async (req, res) => {
  const { orderId, paymentMethod } = req.body;
  const method = paymentMethods[paymentMethod];
  if (!orderId || !method) {
    return res.status(400).json({ error: true, message: 'Parameter tidak valid' });
  }
  const order = orders[orderId];
  if (!order) {
    return res.status(404).json({ error: true, message: 'Order tidak ditemukan' });
  }

  if (paymentMethod === 'CASH') {
    order.paymentResult = {
      handler: 'cash',
      paymentMethod: 'CASH',
      methodName: 'Tunai',
      methodGroup: 'Cash',
      amount: order.totalAmount,
      invoiceNumber: order.invoiceNumber,
    };
    order.paymentStatus = 'COMPLETED';
    order.paymentUpdatedAt = new Date().toISOString();
    order.paidAt = new Date().toISOString();
    return res.json({ success: true, handler: 'cash', amount: order.totalAmount, invoiceNumber: order.invoiceNumber });
  }

  try {
    const result = await createPaymentRequest(order, method, paymentMethod);
    order.paymentResult = result;
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('create-payment error:', err);
    res.status(500).json({ error: true, message: err.message || 'Gagal membuat pembayaran' });
  }
});

async function createPaymentRequest(order, method, paymentMethodKey) {
  const referenceId = order.invoiceNumber;
  const isVA = paymentMethodKey.startsWith('VA_');
  const isQRIS = paymentMethodKey === 'QRIS';
  const isEWallet = paymentMethodKey.startsWith('EWALLET_');

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const payload = {
    reference_id: referenceId,
    type: 'PAY',
    country: 'ID',
    currency: 'IDR',
    request_amount: order.totalAmount,
    channel_code: method.channel,
    channel_properties: {},
    description: `Pembayaran ${order.items.map(i => i.name).join(', ')}`,
  };

  if (isVA) {
    payload.channel_properties.display_name = 'WarungKita';
    payload.channel_properties.expires_at = expiresAt;
  } else if (isQRIS) {
    payload.channel_properties.qr_string_type = 'DYNAMIC';
  } else if (isEWallet) {
    payload.channel_properties.success_return_url = `${BASE_URL}/payment/success?orderId=${order.id}`;
    payload.channel_properties.failure_return_url = `${BASE_URL}/payment/success?orderId=${order.id}`;
    if (order.customer?.phone) {
      payload.channel_properties.mobile_number = order.customer.phone;
    }
  }

  const response = await fetch(`${XENDIT_BASE_URL}/v3/payment_requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': xenditAuth(),
      'api-version': '2024-11-11',
    },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('Xendit returned non-JSON: ' + text.slice(0, 300)); }

  if (!response.ok) {
    console.error('Xendit error:', response.status, JSON.stringify(data));
    throw new Error(data.message || data.error?.message || `Xendit error ${response.status}`);
  }

  const actions = data.actions || [];
  const vaAction = actions.find(a => a.descriptor === 'VIRTUAL_ACCOUNT_NUMBER');
  const qrAction = actions.find(a => a.descriptor === 'QR_STRING');
  const redirectAction = actions.find(a => a.descriptor === 'WEB_URL');

  if (isVA) {
    return {
      handler: 'va',
      paymentMethod: method.channel,
      methodName: method.name,
      methodGroup: method.group,
      vaNumber: vaAction?.value || '',
      amount: order.totalAmount,
      invoiceNumber: order.invoiceNumber,
      externalId: data.payment_request_id,
      howToPay: [
        { title: `Transfer ke nomor VA: ${vaAction?.value} melalui ${method.name} ATM/Mobile Banking` },
        { title: `Konfirmasi pembayaran dengan nominal Rp ${order.totalAmount.toLocaleString('id-ID')}` },
        { title: 'Simpan bukti pembayaran sebagai referensi' },
      ],
    };
  }

  if (isQRIS) {
    return {
      handler: 'qris',
      paymentMethod: method.channel,
      methodName: method.name,
      methodGroup: method.group,
      qrContent: qrAction?.value || '',
      qrImage: '',
      amount: order.totalAmount,
      invoiceNumber: order.invoiceNumber,
      externalId: data.payment_request_id,
    };
  }

  if (isEWallet) {
    return {
      handler: 'redirect',
      paymentMethod: method.channel,
      methodName: method.name,
      methodGroup: method.group,
      redirectUrl: redirectAction?.value || '',
      amount: order.totalAmount,
      invoiceNumber: order.invoiceNumber,
      externalId: data.payment_request_id,
    };
  }

  throw new Error('Unknown payment type');
}

app.post('/api/simulate-payment', async (req, res) => {
  const { paymentRequestId, amount } = req.body;
  if (!paymentRequestId) {
    return res.status(400).json({ error: true, message: 'paymentRequestId wajib diisi' });
  }
  try {
    const response = await fetch(`${XENDIT_BASE_URL}/v3/payment_requests/${paymentRequestId}/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': xenditAuth(),
        'api-version': '2024-11-11',
      },
      body: JSON.stringify({ amount: amount || 430000 }),
    });
    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('Xendit returned non-JSON: ' + text.slice(0, 300)); }
    if (!response.ok) {
      console.error('Xendit simulate error:', response.status, JSON.stringify(data));
      throw new Error(data.message || `Xendit simulate error ${response.status}`);
    }
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('simulate-payment error:', err);
    res.status(500).json({ error: true, message: err.message });
  }
});

app.get('/api/simulate-payment', async (req, res) => {
  const { id, amount } = req.query;
  if (!id) {
    return res.status(400).json({ error: true, message: 'Parameter ?id=payment_request_id wajib diisi' });
  }
  try {
    const response = await fetch(`${XENDIT_BASE_URL}/v3/payment_requests/${id}/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': xenditAuth(),
        'api-version': '2024-11-11',
      },
      body: JSON.stringify({ amount: Number(amount) || 430000 }),
    });
    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('Xendit returned non-JSON: ' + text.slice(0, 300)); }
    if (!response.ok) {
      console.error('Xendit simulate error:', response.status, JSON.stringify(data));
      throw new Error(data.message || `Xendit simulate error ${response.status}`);
    }
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('simulate-payment error:', err);
    res.status(500).json({ error: true, message: err.message });
  }
});

app.post('/webhook/xendit', (req, res) => {
  const data = req.body;
  console.log('Webhook diterima:', JSON.stringify(data, null, 2));

  const paymentRequestId = data.data?.payment_request_id || data.payment_request_id;
  const rawStatus = data.data?.status || data.status;
  const statusMap = { 'SUCCEEDED': 'COMPLETED', 'VERIFIED': 'COMPLETED', 'EXPIRED': 'FAILED', 'FAILED': 'FAILED' };
  const status = statusMap[rawStatus] || rawStatus;

  if (!paymentRequestId) {
    console.log('Webhook tanpa payment_request_id, diabaikan');
    return res.status(200).json({ ok: true });
  }

  const order = Object.values(orders).find(o => o.paymentResult?.externalId === paymentRequestId);
  if (!order) {
    console.log(`Order untuk payment_request_id ${paymentRequestId} tidak ditemukan`);
    return res.status(200).json({ ok: true });
  }

  order.paymentStatus = status;
  order.paymentUpdatedAt = new Date().toISOString();
  console.log(`Order ${order.invoiceNumber} status: ${status}`);

  res.status(200).json({ ok: true });
});

app.get('/api/order/:orderId/status', (req, res) => {
  const order = orders[req.params.orderId];
  if (!order) return res.status(404).json({ error: true, message: 'Order tidak ditemukan' });
  res.json({
    success: true,
    orderId: order.id,
    invoiceNumber: order.invoiceNumber,
    paymentStatus: order.paymentStatus || 'PENDING',
    paymentUpdatedAt: order.paymentUpdatedAt || null,
  });
});

app.get('/payment/success', (req, res) => {
  const orderId = req.query.orderId;
  if (!orderId || !orders[orderId]) return res.status(404).send('Halaman tidak ditemukan');
  res.sendFile(__dirname + '/views/success.html');
});

app.get('/simulate/:orderId', (req, res) => {
  if (!orders[req.params.orderId]) return res.status(404).send('Halaman tidak ditemukan');
  res.sendFile(__dirname + '/views/simulate.html');
});

app.get('/receipt-popup/:orderId', (req, res) => {
  if (!orders[req.params.orderId]) return res.status(404).send('Halaman tidak ditemukan');
  res.sendFile(__dirname + '/views/receipt-popup.html');
});

app.get('/payment/:orderId', (req, res) => {
  if (req.params.orderId === 'success') {
    return res.redirect('/payment/success' + (req.url.includes('?') ? req.url.split('?')[1] : ''));
  }
  if (!orders[req.params.orderId]) return res.status(404).send('Halaman tidak ditemukan');
  res.sendFile(__dirname + '/views/payment.html');
});

app.post('/api/simulate-webhook', (req, res) => {
  const { paymentRequestId, orderId, status } = req.body;
  if (!paymentRequestId && !orderId) {
    return res.status(400).json({ error: true, message: 'paymentRequestId atau orderId wajib diisi' });
  }

  const webhookStatus = status || 'COMPLETED';
  let order;
  if (orderId) {
    order = orders[orderId];
  } else {
    order = Object.values(orders).find(o => o.paymentResult?.externalId === paymentRequestId);
  }
  if (!order) {
    return res.status(404).json({ error: true, message: 'Order tidak ditemukan' });
  }

  order.paymentStatus = webhookStatus;
  order.paymentUpdatedAt = new Date().toISOString();
  console.log(`[SIMULASI WEBHOOK] Order ${order.invoiceNumber} -> ${webhookStatus}`);

  res.json({ success: true, orderId: order.id, invoiceNumber: order.invoiceNumber, status: webhookStatus });
});

app.get('/api/simulate-webhook', async (req, res) => {
  const { id, status } = req.query;
  if (!id) {
    return res.status(400).json({ error: true, message: 'Parameter ?id=payment_request_id wajib diisi' });
  }
  const webhookStatus = status || 'COMPLETED';
  const order = Object.values(orders).find(o => o.paymentResult?.externalId === id);
  if (!order) {
    return res.status(404).json({ error: true, message: 'Order tidak ditemukan' });
  }
  order.paymentStatus = webhookStatus;
  order.paymentUpdatedAt = new Date().toISOString();
  console.log(`[SIMULASI WEBHOOK] Order ${order.invoiceNumber} -> ${webhookStatus}`);
  res.json({ success: true, orderId: order.id, invoiceNumber: order.invoiceNumber, status: webhookStatus });
});

const settings = {
  storeName: 'WarungKita',
  storeAddress: 'Jl. Contoh No. 123, Jakarta',
  storePhone: '0812-3456-7890',
  receiptHeader: 'Terima kasih telah berbelanja!',
  receiptFooter: 'Barang yang sudah dibeli tidak dapat dikembalikan.',
  paperSize: '80',
  autoPrint: false,
  showLogo: true,
  secondScreen: false,
  screenIndex: 0,
};

const settingsPath = path.join(__dirname, 'settings.json');

function loadSettingsFile() {
  try {
    if (fs.existsSync(settingsPath)) {
      const data = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      Object.assign(settings, data);
    }
  } catch (e) {
    console.error('[SETTINGS] Gagal load settings.json:', e.message);
  }
}

function saveSettingsFile() {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  } catch (e) {
    console.error('[SETTINGS] Gagal simpan settings.json:', e.message);
  }
}

loadSettingsFile();

app.get('/api/settings', (req, res) => {
  res.json({ success: true, settings });
});

app.post('/api/settings', (req, res) => {
  const allowed = ['storeName', 'storeAddress', 'storePhone', 'receiptHeader', 'receiptFooter', 'paperSize', 'autoPrint', 'showLogo', 'secondScreen', 'screenIndex'];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) settings[key] = req.body[key];
  });
  saveSettingsFile();
  console.log('[SETTINGS] Pengaturan struk diperbarui & disimpan');
  res.json({ success: true, settings });
});

app.get('/api/debug/ping', async (req, res) => {
  try {
    const response = await fetch(`${XENDIT_BASE_URL}/payment_methods`, {
      headers: { 'Authorization': xenditAuth(), 'api-version': '2024-11-11' },
    });
    const status = response.status;
    const body = await response.text();
    res.json({ status, ok: response.ok, bodyPreview: body.slice(0, 300) });
  } catch (err) {
    res.json({ error: err.message });
  }
});

app.get('/api/dashboard', (req, res) => {
  const allOrders = Object.values(orders).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const summary = {
    totalTransactions: allOrders.length,
    totalRevenue: allOrders.filter(o => o.paymentStatus === 'COMPLETED').reduce((s, o) => s + o.totalAmount, 0),
    cashTransactions: allOrders.filter(o => o.paymentResult?.handler === 'cash' && o.paymentStatus === 'COMPLETED'),
    digitalTransactions: allOrders.filter(o => o.paymentResult?.handler !== 'cash' && o.paymentStatus === 'COMPLETED'),
    pendingTransactions: allOrders.filter(o => o.paymentStatus === 'PENDING' || o.paymentStatus === 'WAITING'),
    failedTransactions: allOrders.filter(o => o.paymentStatus === 'FAILED'),
  };
  summary.cashRevenue = summary.cashTransactions.reduce((s, o) => s + o.totalAmount, 0);
  summary.digitalRevenue = summary.digitalTransactions.reduce((s, o) => s + o.totalAmount, 0);
  res.json({ success: true, summary, orders: allOrders });
});

app.get('/dashboard', (req, res) => {
  res.sendFile(__dirname + '/views/dashboard.html');
});

app.get('/printer', (req, res) => {
  res.sendFile(__dirname + '/views/printer.html');
});

const printQueue = [];

app.post('/api/print-receipt', (req, res) => {
  const { orderId, receipt, settings } = req.body;
  if (!orderId || !receipt) {
    return res.status(400).json({ error: true, message: 'orderId dan receipt wajib diisi' });
  }
  const job = { id: Date.now(), orderId, receipt, settings, status: 'queued', createdAt: new Date().toISOString() };
  printQueue.push(job);
  console.log(`[PRINT] Job #${job.id} queued untuk ${orderId}`);
  res.json({ success: true, jobId: job.id });
});

app.get('/api/print-queue', (req, res) => {
  res.json({ success: true, jobs: printQueue.filter(j => j.status === 'queued') });
});

app.post('/api/print-done/:jobId', (req, res) => {
  const job = printQueue.find(j => j.id === Number(req.params.jobId));
  if (job) { job.status = 'done'; console.log(`[PRINT] Job #${job.id} selesai`); }
  res.json({ success: true });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: true, message: 'API endpoint tidak ditemukan' });
});

app.use((req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

app.use((req, res) => {
  res.status(404).send('Halaman tidak ditemukan');
});

const server = app.listen(PORT, '0.0.0.0', () => {
  const maskedKey = XENDIT_API_KEY.slice(0, 10) + '...' + XENDIT_API_KEY.slice(-4);
  console.log(`Server running at http://0.0.0.0:${PORT}`);
  console.log(`Xendit API Key: ${maskedKey}`);
  console.log(`Xendit Base URL: ${XENDIT_BASE_URL}`);
  console.log(`Debug ping: http://localhost:${PORT}/api/debug/ping`);
});
server.on('error', (err) => {
  console.error('Server error:', err.message);
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} sudah dipake. Coba ganti PORT di .env`);
    process.exit(1);
  }
});
