const STORE_KEY = 'kasir_db';

function load() {
  const raw = localStorage.getItem(STORE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* fall through */ }
  }
  return seed();
}

function save(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

function seed() {
  return {
    users: [
      { id: 1, username: 'kasir01', password: 'password123', full_name: 'Kasir Utama', role: 'kasir' }
    ],
    products: [
      { id: 1, name: 'Indomie Goreng', price: 3500, stock_quantity: 50, kategori: 'Makanan', created_at: new Date().toISOString() },
      { id: 2, name: 'Indomie Rebus', price: 3500, stock_quantity: 40, kategori: 'Makanan', created_at: new Date().toISOString() },
      { id: 3, name: 'Aqua 600ml', price: 3000, stock_quantity: 0, kategori: 'Minuman', created_at: new Date().toISOString() },
      { id: 4, name: 'Teh Botol Sosro 500ml', price: 6500, stock_quantity: 30, kategori: 'Minuman', created_at: new Date().toISOString() },
      { id: 5, name: 'Kopikap Sachet', price: 1500, stock_quantity: 100, kategori: 'Makanan', created_at: new Date().toISOString() },
      { id: 6, name: 'Biskuit Roma Kelapa', price: 8500, stock_quantity: 25, kategori: 'Makanan', created_at: new Date().toISOString() },
      { id: 7, name: 'Minyak Goreng 1L', price: 18000, stock_quantity: 15, kategori: 'Sembako', created_at: new Date().toISOString() },
      { id: 8, name: 'Beras 5kg', price: 75000, stock_quantity: 10, kategori: 'Sembako', created_at: new Date().toISOString() }
    ],
    transactions: [],
    transaction_details: [],
    next_product_id: 9,
    next_transaction_id: 1,
    next_detail_id: 1
  };
}

function nextId(data, type) {
  const id = data['next_' + type];
  data['next_' + type]++;
  save(data);
  return id;
}

let _data = null;

export function getData() {
  if (!_data) _data = load();
  return _data;
}

export function initDB() {
  _data = load();
}

export function resetDB() {
  localStorage.removeItem(STORE_KEY);
  _data = null;
}

function persist() {
  save(_data);
}

export function getProducts() {
  return getData().products.slice();
}

export function getProduct(id) {
  return getData().products.find(p => p.id === id);
}

export function addProduct(name, kategori, price, stock) {
  const data = getData();
  if (data.products.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    return { success: false, error: 'Nama produk sudah ada' };
  }
  const product = {
    id: nextId(data, 'product_id'),
    name,
    kategori: kategori || '',
    price,
    stock_quantity: stock,
    created_at: new Date().toISOString()
  };
  data.products.push(product);
  persist();
  return { success: true, product };
}

export function createTransaction(items, amount_paid) {
  const data = getData();
  let total_amount = 0;
  const details = [];
  for (const item of items) {
    const subtotal = item.unit_price * item.quantity;
    total_amount += subtotal;
    details.push({
      id: nextId(data, 'detail_id'),
      transaction_id: 0,
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal
    });
  }
  const change_amount = amount_paid - total_amount;
  const txn = {
    id: nextId(data, 'transaction_id'),
    user_id: 1,
    total_amount,
    amount_paid,
    change_amount,
    transaction_date: new Date().toISOString(),
    status: 'completed',
    created_at: new Date().toISOString()
  };
  for (const d of details) d.transaction_id = txn.id;
  data.transactions.push(txn);
  data.transaction_details.push(...details);
  for (const item of items) {
    const prod = data.products.find(p => p.id === item.product_id);
    if (prod) prod.stock_quantity -= item.quantity;
  }
  persist();
  return { transaction: txn, details };
}

export function getTransactions() {
  return getData().transactions.slice();
}

export function getTransaction(id) {
  const data = getData();
  const txn = data.transactions.find(t => t.id === id);
  const details = data.transaction_details.filter(d => d.transaction_id === id);
  return { transaction: txn, details };
}

export function getTransactionDetails(transactionId) {
  return getData().transaction_details.filter(d => d.transaction_id === transactionId);
}

export function getDailyReport(dateStr) {
  const data = getData();
  const start = new Date(dateStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateStr);
  end.setHours(23, 59, 59, 999);
  const txns = data.transactions.filter(t => {
    const d = new Date(t.transaction_date);
    return d >= start && d <= end;
  });
  let totalRevenue = 0;
  for (const t of txns) totalRevenue += t.total_amount;
  return {
    date: dateStr,
    total_revenue: totalRevenue,
    total_transactions: txns.length,
    transactions: txns,
    products: data.products.slice()
  };
}

export function getMonthlyData(year, month) {
  const data = getData();
  const txns = data.transactions.filter(t => {
    const d = new Date(t.transaction_date);
    return d.getFullYear() === year && (d.getMonth() + 1) === month;
  });
  let totalRevenue = 0;
  let totalItems = 0;
  for (const t of txns) {
    totalRevenue += t.total_amount;
    const details = data.transaction_details.filter(d => d.transaction_id === t.id);
    for (const d of details) totalItems += d.quantity;
  }
  return {
    year, month,
    total_revenue: totalRevenue,
    total_transactions: txns.length,
    total_items_sold: totalItems,
    transactions: txns
  };
}

export function getMonthlyRecap(year) {
  const data = getData();
  const months = [];
  for (let m = 1; m <= 12; m++) {
    const txns = data.transactions.filter(t => {
      const d = new Date(t.transaction_date);
      return d.getFullYear() === year && (d.getMonth() + 1) === m;
    });
    if (txns.length === 0) continue;
    let totalRevenue = 0;
    let totalItems = 0;
    for (const t of txns) {
      totalRevenue += t.total_amount;
      const details = data.transaction_details.filter(d => d.transaction_id === t.id);
      for (const d of details) totalItems += d.quantity;
    }
    months.push({
      month: m, year,
      total_revenue: totalRevenue,
      total_transactions: txns.length,
      total_items_sold: totalItems
    });
  }
  return months;
}
