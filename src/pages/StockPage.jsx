import { useState } from 'react';
import { Plus, Search, Loader2 } from 'lucide-react';
import * as DB from '../lib/data';
import { formatRupiah } from '../lib/utils';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ProductImage from '../components/ProductImage';

export default function StockPage() {
  const showToast = useToast();
  const [products, setProducts] = useState(() => DB.getProducts());
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [kategori, setKategori] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const reloadProducts = () => setProducts(DB.getProducts());

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openModal = () => {
    setName(''); setKategori(''); setPrice(''); setStock(''); setErrors({}); setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim()) errs.name = 'Nama produk harus diisi';
    if (!kategori.trim()) errs.kategori = 'Kategori harus diisi';
    if (price === '' || isNaN(price) || parseFloat(price) < 0) errs.price = 'Harga dan stok harus lebih dari 0';
    if (stock === '' || isNaN(stock) || parseInt(stock) < 0) errs.stock = 'Harga dan stok harus lebih dari 0';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setTimeout(() => {
      const result = DB.addProduct(name.trim(), kategori.trim(), parseFloat(price), parseInt(stock));
      setSaving(false);
      if (result.success) {
        setModalOpen(false);
        showToast('Produk "' + name.trim() + '" berhasil ditambahkan!', 'success');
        reloadProducts();
      } else {
        setErrors({ name: result.error });
      }
    }, 300);
  };

  const badgeClass = (stock) => {
    if (stock === 0) return 'bg-red-50 text-red-600';
    if (stock <= 5) return 'bg-amber-50 text-amber-700';
    return 'bg-primary-light text-primary';
  };

  const badgeText = (stock) => {
    if (stock === 0) return 'Habis';
    if (stock <= 5) return 'Menipis';
    return 'Aman';
  };

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Manajemen Stok Barang</h1>

      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <div className="relative flex-1 max-w-[360px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light"
            placeholder="Cari produk..." />
        </div>
        <button onClick={openModal}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover active:bg-primary-active transition-all">
          <Plus size={18} /> Tambah Barang Baru
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 text-secondary font-semibold">
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap responsive-hide">ID</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap"></th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap">Nama Barang</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap responsive-hide">Kategori</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap">Harga Jual</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap">Stok Aktual</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200 whitespace-nowrap responsive-hide">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-200 even:bg-slate-50/50 hover:bg-primary-light/60">
                  <td className="px-4 py-3 responsive-hide">{p.id}</td>
                  <td className="px-4 py-3"><ProductImage name={p.name} size={40} /></td>
                  <td className="px-4 py-3 font-semibold">{p.name}</td>
                  <td className="px-4 py-3 responsive-hide">{p.kategori || '-'}</td>
                  <td className="px-4 py-3">{formatRupiah(p.price)}</td>
                  <td className="px-4 py-3">{p.stock_quantity}</td>
                  <td className="px-4 py-3 responsive-hide">
                    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${badgeClass(p.stock_quantity)}`}>
                      {badgeText(p.stock_quantity)}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-slate-400">Tidak ada produk ditemukan</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Produk Baru"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Batal</button>
            <button type="submit" form="add-product-form" disabled={saving}
              className="btn-primary flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="add-product-form" onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Nama Produk <span className="text-red-500">*</span></label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light ${errors.name ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-300'}`}
              placeholder="Nama produk" />
            {errors.name && <div className="text-xs text-red-500 mt-1">{errors.name}</div>}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Kategori <span className="text-red-500">*</span></label>
            <input type="text" value={kategori} onChange={e => setKategori(e.target.value)}
              className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light ${errors.kategori ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-300'}`}
              placeholder="Contoh: Makanan, Minuman, Sembako" />
            {errors.kategori && <div className="text-xs text-red-500 mt-1">{errors.kategori}</div>}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Harga Jual <span className="text-red-500">*</span></label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)}
              className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light ${errors.price ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-300'}`}
              placeholder="Harga jual" min="0" />
            {errors.price && <div className="text-xs text-red-500 mt-1">{errors.price}</div>}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Stok Awal <span className="text-red-500">*</span></label>
            <input type="number" value={stock} onChange={e => setStock(e.target.value)}
              className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light ${errors.stock ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-300'}`}
              placeholder="Jumlah stok" min="0" />
            {errors.stock && <div className="text-xs text-red-500 mt-1">{errors.stock}</div>}
          </div>
        </form>
      </Modal>
    </>
  );
}
