import { useState } from 'react';
import * as DB from '../lib/data';
import { formatRupiah, formatDate, getTodayString } from '../lib/utils';
import Modal from '../components/Modal';

export default function DailyReportPage() {
  const [report] = useState(() => DB.getDailyReport(getTodayString()));
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);

  const avgTransaksi = report.total_transactions > 0
    ? Math.round(report.total_revenue / report.total_transactions)
    : 0;

  const openDetail = (txnId) => {
    const data = DB.getTransaction(txnId);
    if (data?.transaction) {
      setDetailData(data);
      setDetailOpen(true);
    }
  };

  const productsSorted = [...report.products].sort((a, b) => a.stock_quantity - b.stock_quantity);

  const badge = (stock) => {
    if (stock === 0) return { cls: 'bg-red-50 text-red-600', text: 'Habis' };
    if (stock <= 5) return { cls: 'bg-amber-50 text-amber-700', text: 'Menipis' };
    return { cls: 'bg-primary-light text-primary', text: 'Aman' };
  };

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Laporan Harian</h1>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Total Omzet Hari Ini</div>
          <div className="text-2xl font-bold text-primary">{formatRupiah(report.total_revenue)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Jumlah Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{report.total_transactions}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Rata-rata per Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{formatRupiah(avgTransaksi)}</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Riwayat Transaksi Hari Ini</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 text-secondary font-semibold">
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">ID</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Waktu</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Total</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Bayar</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Kembalian</th>
              </tr>
            </thead>
            <tbody>
              {report.transactions.map(t => (
                <tr key={t.id} onClick={() => openDetail(t.id)}
                  className="border-b border-slate-200 even:bg-slate-50/50 hover:bg-primary-light/60 cursor-pointer">
                  <td className="px-4 py-3">{t.id}</td>
                  <td className="px-4 py-3">{formatDate(t.transaction_date)}</td>
                  <td className="px-4 py-3">{formatRupiah(t.total_amount)}</td>
                  <td className="px-4 py-3">{formatRupiah(t.amount_paid)}</td>
                  <td className="px-4 py-3">{formatRupiah(t.change_amount)}</td>
                </tr>
              ))}
              {report.transactions.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-slate-400">Belum ada transaksi hari ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Sisa Stok Produk</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 text-secondary font-semibold">
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Nama Barang</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Stok Tersisa</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Status</th>
              </tr>
            </thead>
            <tbody>
              {productsSorted.map(p => {
                const b = badge(p.stock_quantity);
                return (
                  <tr key={p.id} className="border-b border-slate-200 even:bg-slate-50/50 hover:bg-primary-light/60">
                    <td className="px-4 py-3 font-semibold">{p.name}</td>
                    <td className="px-4 py-3">{p.stock_quantity}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${b.cls}`}>{b.text}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title={detailOpen && detailData?.transaction ? `Detail Transaksi #${detailData.transaction.id}` : ''}
        footer={
          <button onClick={() => setDetailOpen(false)} className="btn-secondary">Tutup</button>
        }
      >
        {detailData && (
          <>
            <div className="text-sm text-slate-400 mb-3">{formatDate(detailData.transaction.transaction_date)}</div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left px-2 py-1.5 border-b-2 border-slate-200">Item</th>
                  <th className="text-center px-2 py-1.5 border-b-2 border-slate-200">Qty</th>
                  <th className="text-right px-2 py-1.5 border-b-2 border-slate-200">Harga</th>
                  <th className="text-right px-2 py-1.5 border-b-2 border-slate-200">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detailData.details.map(d => (
                  <tr key={d.id}>
                    <td className="px-2 py-1.5 border-b border-slate-200">{d.product_name}</td>
                    <td className="px-2 py-1.5 border-b border-slate-200 text-center">{d.quantity}</td>
                    <td className="px-2 py-1.5 border-b border-slate-200 text-right">{formatRupiah(d.unit_price)}</td>
                    <td className="px-2 py-1.5 border-b border-slate-200 text-right">{formatRupiah(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 pt-3 border-t-2 border-slate-200 space-y-1">
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-primary">{formatRupiah(detailData.transaction.total_amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Bayar</span>
                <span>{formatRupiah(detailData.transaction.amount_paid)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Kembalian</span>
                <span>{formatRupiah(detailData.transaction.change_amount)}</span>
              </div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
