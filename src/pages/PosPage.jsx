import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Minus, Trash2, Search, ShoppingCart, Loader2 } from 'lucide-react';
import * as DB from '../lib/data';
import { formatRupiah } from '../lib/utils';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import LoadingOverlay from '../components/LoadingOverlay';
import ProductImage from '../components/ProductImage';

export default function PosPage() {
  const showToast = useToast();
  const [products, setProducts] = useState(() => DB.getProducts());
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          searchRef.current?.focus();
        }
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        if (cart.length > 0) setPaymentOpen(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [cart]);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = useCallback((productId) => {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock_quantity <= 0) return;

    setCart(prev => {
      const existing = prev.find(c => c.product_id === productId);
      const currentQty = existing ? existing.quantity : 0;
      if (currentQty >= product.stock_quantity) {
        showToast('Stok tidak cukup untuk ' + product.name, 'warning');
        return prev;
      }
      if (existing) {
        return prev.map(c =>
          c.product_id === productId
            ? { ...c, quantity: c.quantity + 1, subtotal: (c.quantity + 1) * c.unit_price }
            : c
        );
      }
      return [...prev, { product_id: product.id, product_name: product.name, unit_price: product.price, quantity: 1, subtotal: product.price }];
    });
  }, [products, showToast]);

  const updateQty = useCallback((productId, delta) => {
    setCart(prev => {
      const item = prev.find(c => c.product_id === productId);
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty < 1) return prev.filter(c => c.product_id !== productId);
      const product = products.find(p => p.id === productId);
      if (delta > 0 && product && newQty > product.stock_quantity) {
        showToast('Stok tidak cukup', 'warning');
        return prev;
      }
      return prev.map(c =>
        c.product_id === productId
          ? { ...c, quantity: newQty, subtotal: newQty * c.unit_price }
          : c
      );
    });
  }, [products, showToast]);

  const removeItem = useCallback((productId) => {
    setCart(prev => prev.filter(c => c.product_id !== productId));
  }, []);

  const total = cart.reduce((sum, c) => sum + c.subtotal, 0);
  const totalChange = paymentAmount ? parseInt(paymentAmount) - total : 0;
  const canPay = paymentAmount && parseInt(paymentAmount) >= total;

  const handlePay = useCallback(() => {
    if (!canPay) return;
    setProcessing(true);

    const items = cart.map(c => ({
      product_id: c.product_id,
      product_name: c.product_name,
      quantity: c.quantity,
      unit_price: c.unit_price
    }));

    setTimeout(() => {
      const result = DB.createTransaction(items, parseInt(paymentAmount));
      setProcessing(false);
      setPaymentOpen(false);
      setCart([]);
      setProducts(DB.getProducts());
      showToast('Transaksi berhasil!', 'success');
      printReceipt(result.transaction, result.details);
    }, 400);
  }, [cart, paymentAmount, canPay, showToast]);

  return (
    <>
      <LoadingOverlay show={processing} />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 h-[calc(100vh-56px-48px)] min-h-[600px]">
        {/* Catalog */}
        <div className="overflow-y-auto">
          <div className="relative mb-4">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              ref={searchRef}
              type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light"
              placeholder="Cari produk... (Ctrl+C)"
            />
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4 max-lg:gap-3">
            {filtered.map(p => {
              const outOfStock = p.stock_quantity <= 0;
              const inCart = cart.some(c => c.product_id === p.id);
              return (
                <div key={p.id}
                  className={`bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden cursor-pointer transition-all ${outOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary hover:shadow-md'}`}
                  onClick={() => !outOfStock && addToCart(p.id)}
                >
                  <div className="flex items-center justify-center p-3 pb-0">
                    <ProductImage name={p.name} size={80} />
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-bold text-slate-900 mb-1 line-clamp-2">{p.name}</div>
                    <div className="text-base font-bold text-primary mb-2">{formatRupiah(p.price)}</div>
                    <div className="mb-2">
                      {outOfStock
                        ? <span className="badge-danger">Habis</span>
                        : p.stock_quantity <= 5
                          ? <span className="badge-warning">Sisa {p.stock_quantity}</span>
                          : <span className="badge-success">Stok {p.stock_quantity}</span>
                      }
                    </div>
                    <button
                      disabled={outOfStock}
                      className={`w-full py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all
                        ${outOfStock ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active'}`}
                      onClick={e => { e.stopPropagation(); addToCart(p.id); }}
                    >
                      {!outOfStock && <Plus size={14} strokeWidth={2.5} />}
                      {outOfStock ? 'Stok Habis' : inCart ? 'Tambah Lagi' : 'Tambah'}
                    </button>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-16 text-slate-400">
                <Search size={64} className="mx-auto mb-4 opacity-30" />
                <h3 className="text-base font-semibold text-slate-900 mb-2">Produk tidak ditemukan</h3>
                <p className="text-sm">Pastikan ejaan nama barang sudah benar atau daftarkan produk baru di menu Kelola Stok.</p>
              </div>
            )}
          </div>
        </div>

        {/* Cart */}
        <div className="overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-lg shadow-md flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Keranjang Belanja</h3>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {cart.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  <ShoppingCart size={48} className="mx-auto mb-3 opacity-40" />
                  <p>Belum ada item di keranjang</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product_id} className="flex items-center gap-3 py-3 border-b border-slate-200 last:border-b-0">
                    <ProductImage name={item.product_name} size={40} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900">{item.product_name}</div>
                      <div className="text-xs text-slate-400">{formatRupiah(item.unit_price)}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => updateQty(item.product_id, -1)} disabled={item.quantity <= 1}
                        className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-md bg-white text-sm font-semibold text-slate-900 hover:bg-primary-light hover:border-primary hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                        <Minus size={14} />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQty(item.product_id, 1)}
                        className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-md bg-white text-sm font-semibold text-slate-900 hover:bg-primary-light hover:border-primary hover:text-primary transition-all">
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-sm font-bold text-primary text-right min-w-[70px]">{formatRupiah(item.subtotal)}</div>
                    <button onClick={() => removeItem(item.product_id)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <>
                <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 rounded-b-lg">
                  <div className="flex justify-between items-center text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>{formatRupiah(total)}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 px-5 py-4 border-t border-slate-200">
                  <button onClick={() => setPaymentOpen(true)}
                    className="w-full py-3.5 text-base font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover active:bg-primary-active transition-all">
                    Bayar & Cetak Struk (Ctrl+B)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        open={paymentOpen}
        onClose={() => !processing && setPaymentOpen(false)}
        title="Pembayaran"
        footer={
          <>
            <button onClick={() => setPaymentOpen(false)} disabled={processing}
              className="btn-secondary">Batal</button>
            <button onClick={handlePay} disabled={!canPay || processing}
              className="btn-primary flex items-center gap-2">
              {processing && <Loader2 size={16} className="animate-spin" />}
              {processing ? 'Memproses...' : 'Cetak Struk'}
            </button>
          </>
        }
      >
        <div className="bg-slate-50 p-4 rounded-lg mb-4">
          <div className="flex justify-between items-center text-lg font-bold text-primary pt-2 border-t-2 border-slate-200">
            <span>Total Belanja</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-900 mb-1.5">Jumlah Bayar</label>
          <input type="number" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light"
            placeholder="Masukkan jumlah uang" min={total} step="1000" autoFocus
          />
        </div>
        {paymentAmount && (
          <div className={`text-center py-4 text-2xl font-bold ${totalChange >= 0 ? 'text-primary' : 'text-red-500'}`}>
            {totalChange >= 0
              ? 'Kembalian: ' + formatRupiah(totalChange)
              : 'Kurang: ' + formatRupiah(Math.abs(totalChange))
            }
          </div>
        )}
      </Modal>
    </>
  );
}

function printReceipt(transaction, details) {
  const user = JSON.parse(sessionStorage.getItem('kasir_session') || '{}');
  const now = new Date(transaction.transaction_date);
  let itemsHtml = '';
  for (const d of details) {
    itemsHtml += `<tr>
      <td style="padding:4px 0">${escapeHtml(d.product_name)}</td>
      <td style="padding:4px 8px;text-align:center">${d.quantity}</td>
      <td style="padding:4px 0;text-align:right">${formatRupiah(d.subtotal)}</td>
    </tr>`;
  }

  const printWin = window.open('', '_blank');
  if (!printWin) return;

  printWin.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Struk Belanja</title>
    <style>
      body{font-family:"Courier New",monospace;font-size:12px;width:280px;margin:0 auto;padding:16px;color:#000}
      .center{text-align:center}hr{border:none;border-top:1px dashed #000;margin:8px 0}
      h2{margin:0 0 4px;font-size:14px}table{width:100%;border-collapse:collapse}
      .total{font-size:14px;font-weight:bold}
      @media print{@page{margin:0}}
    </style></head><body>
    <div class="center">
      <h2>TOKO KITA</h2>
      <p style="margin:0 0 4px;font-size:11px">Jl. Contoh No. 123 - Kota</p>
      <p style="margin:0 0 8px;font-size:11px">${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')} | ${String(now.getDate()).padStart(2,'0')}/${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()}</p>
    </div>
    <hr>
    <table><thead><tr><th style="text-align:left">Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Subtotal</th></tr></thead><tbody>
      ${itemsHtml}
    </tbody></table>
    <hr>
    <div class="center">
      <p class="total">Total: ${formatRupiah(transaction.total_amount)}</p>
      <p>Bayar: ${formatRupiah(transaction.amount_paid)}</p>
      <p>Kembali: ${formatRupiah(transaction.change_amount)}</p>
    </div>
    <hr>
    <div class="center">
      <p style="font-size:11px">Kasir: ${escapeHtml(user.full_name || 'Kasir')}</p>
      <p style="font-size:11px">Terima kasih telah berbelanja!</p>
    </div>
  </body></html>`);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => printWin.print(), 300);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
