'use client'

import { useState, useTransition } from 'react'
import { addThuongPhat, deleteThuongPhat } from '@/app/actions/allowance'

interface Person { personid: string; personname: string; chucvu: string | null }
interface ThuongPhatRow {
  id: string; personid: string; thang: number; nam: number
  loai: 'thuong' | 'phat'; ten: string; sotien: number; ghichu: string | null
}


const now = new Date()
const THIS_MONTH = now.getMonth() + 1
const THIS_YEAR = now.getFullYear()

export default function BonusPenaltyManager({
  persons,
  rows: initRows,
  thang: initThang,
  nam: initNam,
  thuongPresets,
  phatPresets,
}: {
  persons: Person[]
  rows: ThuongPhatRow[]
  thang: number
  nam: number
  thuongPresets: string[]
  phatPresets: string[]
}) {
  const [isPending, startTransition] = useTransition()
  const [rows, setRows] = useState(initRows)
  const [showAdd, setShowAdd] = useState<'thuong' | 'phat' | null>(null)
  const [form, setForm] = useState({
    personid: persons[0]?.personid ?? '',
    loai: 'thuong' as 'thuong' | 'phat',
    ten: '',
    sotien: 1000000,
    ghichu: '',
  })

  const handleAdd = (loai: 'thuong' | 'phat') => {
    startTransition(async () => {
      const result = await addThuongPhat({
        personid: form.personid,
        thang: initThang,
        nam: initNam,
        loai,
        ten: form.ten,
        sotien: Number(form.sotien),
        ghichu: form.ghichu || undefined,
      })
      if (!result?.error) {
        setRows(prev => [...prev, {
          id: Math.random().toString(),
          personid: form.personid,
          thang: initThang, nam: initNam,
          loai, ten: form.ten,
          sotien: Number(form.sotien),
          ghichu: form.ghichu || null,
        }])
        setShowAdd(null)
        setForm(p => ({ ...p, ten: '', ghichu: '' }))
      } else {
        alert('Lỗi: ' + result.error)
      }
    })
  }

  const handleDelete = (id: string, ten: string) => {
    if (!confirm(`Xóa mục "${ten}"?`)) return
    startTransition(async () => {
      const result = await deleteThuongPhat(id)
      if (!result?.error) setRows(prev => prev.filter(r => r.id !== id))
    })
  }

  const personMap = Object.fromEntries(persons.map(p => [p.personid, p]))
  const thuongRows = rows.filter(r => r.loai === 'thuong')
  const phatRows = rows.filter(r => r.loai === 'phat')
  const totalThuong = thuongRows.reduce((s, r) => s + r.sotien, 0)
  const totalPhat = phatRows.reduce((s, r) => s + r.sotien, 0)

  const AddForm = ({ loai }: { loai: 'thuong' | 'phat' }) => (
    <div className={`rounded-2xl border p-5 space-y-4 ${loai === 'thuong' ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
      <p className={`font-black text-xs uppercase tracking-widest ${loai === 'thuong' ? 'text-green-400' : 'text-red-400'}`}>
        {loai === 'thuong' ? '🏆 Thêm thưởng' : '⚠️ Thêm phạt'}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Nhân viên</label>
          <select value={form.personid} onChange={e => setForm(p => ({ ...p, personid: e.target.value }))}
            className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none [color-scheme:dark]">
            {persons.map(p => <option key={p.personid} value={p.personid}>{p.personname}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Tên lý do</label>
          <div className="flex gap-2">
            <input value={form.ten} onChange={e => setForm(p => ({ ...p, ten: e.target.value }))}
              className="flex-1 bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50"
              placeholder={loai === 'thuong' ? 'VD: Thưởng KPI' : 'VD: Phạt đi trễ'} />
          </div>
          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(loai === 'thuong' ? thuongPresets : phatPresets).slice(0, 4).map(preset => (
              <button key={preset} type="button"
                onClick={() => setForm(p => ({ ...p, ten: preset }))}
                className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white text-[10px] font-bold transition-all border border-white/5">
                {preset}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Số tiền (₫)</label>
          <input type="number" value={form.sotien} onChange={e => setForm(p => ({ ...p, sotien: Number(e.target.value) }))}
            className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50 font-mono"
            placeholder="1000000" />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Ghi chú</label>
          <input value={form.ghichu} onChange={e => setForm(p => ({ ...p, ghichu: e.target.value }))}
            className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50"
            placeholder="Ghi chú (không bắt buộc)" />
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => handleAdd(loai)} disabled={isPending || !form.ten}
          className={`px-5 py-2 font-black rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-40 ${
            loai === 'thuong' ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-red-600 hover:bg-red-500 text-white'
          }`}>
          {isPending ? 'Đang lưu...' : '✓ Lưu'}
        </button>
        <button onClick={() => setShowAdd(null)}
          className="px-5 py-2 bg-white/5 hover:bg-white/10 text-gray-400 font-black rounded-xl text-xs uppercase tracking-widest transition-all">
          Hủy
        </button>
      </div>
    </div>
  )

  const renderTable = (tableRows: ThuongPhatRow[], loai: 'thuong' | 'phat') => (
    <div className={`bg-card border rounded-3xl overflow-hidden ${loai === 'thuong' ? 'border-green-500/15' : 'border-red-500/15'}`}>
      <div className={`px-6 py-4 border-b flex items-center justify-between ${loai === 'thuong' ? 'bg-green-500/5 border-green-500/10' : 'bg-red-500/5 border-red-500/10'}`}>
        <div>
          <p className={`font-black text-sm uppercase tracking-widest ${loai === 'thuong' ? 'text-green-400' : 'text-red-400'}`}>
            {loai === 'thuong' ? '🏆 Bảng Thưởng' : '⚠️ Bảng Phạt'}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">Tháng {initThang}/{initNam}</p>
        </div>
        <div className="flex items-center gap-4">
          <p className={`font-mono font-black text-lg ${loai === 'thuong' ? 'text-green-400' : 'text-red-400'}`}>
            {loai === 'thuong' ? '+' : '-'}{(loai === 'thuong' ? totalThuong : totalPhat).toLocaleString('vi-VN')} ₫
          </p>
          <button onClick={() => setShowAdd(loai)}
            className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-widest transition-all ${
              loai === 'thuong' ? 'bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400' : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400'
            }`}>
            + Thêm
          </button>
        </div>
      </div>
      {showAdd === loai && <div className="p-4"><AddForm loai={loai} /></div>}
      {tableRows.length === 0 ? (
        <div className="py-10 text-center text-gray-600 text-sm font-bold">Chưa có {loai === 'thuong' ? 'thưởng' : 'phạt'} nào</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="border-b border-border-custom bg-white/[0.02]">
            <tr>
              {['Nhân viên', 'Lý do', 'Số tiền', 'Ghi chú', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-custom">
            {tableRows.map(r => (
              <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3.5 font-bold text-white">{personMap[r.personid]?.personname ?? r.personid}</td>
                <td className="px-4 py-3.5 text-sm text-gray-300">{r.ten}</td>
                <td className={`px-4 py-3.5 font-mono font-black ${loai === 'thuong' ? 'text-green-400' : 'text-red-400'}`}>
                  {loai === 'thuong' ? '+' : '-'}{r.sotien.toLocaleString('vi-VN')} ₫
                </td>
                <td className="px-4 py-3.5 text-xs text-gray-600">{r.ghichu || '—'}</td>
                <td className="px-4 py-3.5">
                  <button onClick={() => handleDelete(r.id, r.ten)} disabled={isPending}
                    className="p-1.5 rounded-lg text-gray-700 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className={`border-t ${loai === 'thuong' ? 'border-green-500/10' : 'border-red-500/10'}`}>
            <tr>
              <td colSpan={2} className="px-4 py-3 text-xs font-black text-gray-600 uppercase tracking-widest">Tổng</td>
              <td className={`px-4 py-3 font-mono font-black ${loai === 'thuong' ? 'text-green-400' : 'text-red-400'}`}>
                {loai === 'thuong' ? '+' : '-'}{(loai === 'thuong' ? totalThuong : totalPhat).toLocaleString('vi-VN')} ₫
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-green-500/15 rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Tổng thưởng</p>
          <p className="text-xl font-black text-green-400">+{totalThuong.toLocaleString('vi-VN')} ₫</p>
        </div>
        <div className="bg-card border border-red-500/15 rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Tổng phạt</p>
          <p className="text-xl font-black text-red-400">-{totalPhat.toLocaleString('vi-VN')} ₫</p>
        </div>
        <div className="bg-card border border-border-custom rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Net thưởng/phạt</p>
          <p className={`text-xl font-black ${totalThuong - totalPhat >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {(totalThuong - totalPhat) >= 0 ? '+' : ''}{(totalThuong - totalPhat).toLocaleString('vi-VN')} ₫
          </p>
        </div>
      </div>

      {renderTable(thuongRows, 'thuong')}
      {renderTable(phatRows, 'phat')}
    </div>
  )
}
