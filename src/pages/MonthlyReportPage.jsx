import { useState, useEffect } from 'react';
import * as DB from '../lib/data';
import { formatRupiah, getMonthName } from '../lib/utils';

export default function MonthlyReportPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState(() => DB.getMonthlyData(year, selectedMonth));
  const [recap, setRecap] = useState(() => DB.getMonthlyRecap(year));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(DB.getMonthlyData(year, selectedMonth));
    setRecap(DB.getMonthlyRecap(year));
  }, [year, selectedMonth]);

  const avgBulanan = data.total_transactions > 0
    ? Math.round(data.total_revenue / data.total_transactions)
    : 0;

  const yearOptions = [];
  for (let y = now.getFullYear() - 5; y <= now.getFullYear(); y++) {
    yearOptions.push(y);
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Laporan Bulanan</h1>

      <div className="flex gap-3 items-end flex-wrap mb-6">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-1.5">Bulan</label>
          <select value={selectedMonth} onChange={e => setSelectedMonth(parseInt(e.target.value))}
            className="px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light min-w-[150px]">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>{getMonthName(m)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-1.5">Tahun</label>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))}
            className="px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light min-w-[150px]">
            {yearOptions.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Total Pendapatan</div>
          <div className="text-2xl font-bold text-primary">{formatRupiah(data.total_revenue)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Total Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{data.total_transactions}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Rata-rata per Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{formatRupiah(avgBulanan)}</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Rekap Bulanan - {year}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 text-secondary font-semibold">
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Bulan</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Transaksi</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Pendapatan</th>
                <th className="text-left px-4 py-3 border-b-2 border-slate-200">Item Terjual</th>
              </tr>
            </thead>
            <tbody>
              {recap.map(r => (
                <tr key={r.month}
                  className={`border-b border-slate-200 even:bg-slate-50/50 hover:bg-primary-light/60 ${r.month === selectedMonth ? 'bg-primary-light/30' : ''}`}>
                  <td className="px-4 py-3 font-semibold">{getMonthName(r.month)} {r.year}</td>
                  <td className="px-4 py-3">{r.total_transactions} transaksi</td>
                  <td className="px-4 py-3">{formatRupiah(r.total_revenue)}</td>
                  <td className="px-4 py-3">{r.total_items_sold} item</td>
                </tr>
              ))}
              {recap.length === 0 && (
                <tr><td colSpan={4} className="text-center py-10 text-slate-400">Tidak ada data transaksi untuk tahun ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
