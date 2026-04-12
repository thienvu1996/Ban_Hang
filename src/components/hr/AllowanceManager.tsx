'use client'

import { useState, useTransition } from 'react'
import { addPhucap, deletePhucap, updatePhucap } from '@/app/actions/allowance'

interface Person { personid: string; personname: string; chucvu: string | null }
interface PhucapRow {
  id: string; personid: string; loai: string; ten: string
  sotien: number; tu_thang: number; tu_nam: number
  den_thang: number | null; den_nam: number | null; ghichu: string | null
}

interface LoaiOption { value: string; label: string; icon: string }

const now = new Date()
const THIS_MONTH = now.getMonth() + 1
const THIS_YEAR = now.getFullYear()

export default function AllowanceManager({
  persons,
  rows: initRows,
  loaiOptions,
}: {
  persons: Person[]
  rows: PhucapRow[]
  loaiOptions: LoaiOption[]
}) {
  const [isPending, startTransition] = useTransition()
  const [rows, setRows] = useState(initRows)
  const [showAdd, setShowAdd] = useState(false)
  const [filterPerson, setFilterPerson] = useState('all')
  const [form, setForm] = useState({
    personid: persons[0]?.personid ?? '',
    loai: loaiOptions[0]?.value ?? 'KHAC',
    ten: loaiOptions[0] ? `Phụ cấp ${loaiOptions[0].label.replace(/^.\s/, '')}` : '',
    sotien: 500000,
    tu_thang: THIS_MONTH,
    tu_nam: THIS_YEAR,
    den_thang: '',
    den_nam: '',
    ghichu: '',
  })

  const handleAdd = () => {
    startTransition(async () => {
      const result = await addPhucap({
        personid: form.personid,
        loai: form.loai,
        ten: form.ten,
        sotien: Number(form.sotien),
        tu_thang: Number(form.tu_thang),
        tu_nam: Number(form.tu_nam),
        den_thang: form.den_thang ? Number(form.den_thang) : null,
        den_nam: form.den_nam ? Number(form.den_nam) : null,
        ghichu: form.ghichu || undefined,
      })
      if (!result?.error) {
        setRows(prev => [...prev, {
          id: Math.random().toString(),
          ...form,
          sotien: Number(form.sotien),
          tu_thang: Number(form.tu_thang),
          tu_nam: Number(form.tu_nam),
          den_thang: form.den_thang ? Number(form.den_thang) : null,
          den_nam: form.den_nam ? Number(form.den_nam) : null,
          ghichu: form.ghichu || null,
        }])
        setShowAdd(false)
      } else {
        alert('Lỗi: ' + result.error)
      }
    })
  }

  const handleDelete = (id: string, ten: string) => {
    if (!confirm(`Xóa phụ cấp "${ten}"?`)) return
    startTransition(async () => {
      const result = await deletePhucap(id)
      if (!result?.error) setRows(prev => prev.filter(r => r.id !== id))
      else alert('Lỗi: ' + result.error)
    })
  }

  const personMap = Object.fromEntries(persons.map(p => [p.personid, p]))
  const displayRows = filterPerson === 'all' ? rows : rows.filter(r => r.personid === filterPerson)

  // Tổng phụ cấp đang hoạt động (chưa hết hạn)
  const activeRows = rows.filter(r => r.den_thang == null || r.den_nam == null ||
    r.den_nam > THIS_YEAR || (r.den_nam === THIS_YEAR && r.den_thang >= THIS_MONTH))

  // Group active totals by person
  const personTotals: Record<string, number> = {}
  activeRows.forEach(r => {
    personTotals[r.personid] = (personTotals[r.personid] || 0) + r.sotien
  })

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border-custom rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Tổng mục</p>
          <p className="text-2xl font-black text-white">{rows.length}</p>
        </div>
        <div className="bg-card border border-border-custom rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Đang hoạt động</p>
          <p className="text-2xl font-black text-green-400">{activeRows.length}</p>
        </div>
        <div className="bg-card border border-border-custom rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Tổng phụ cấp/tháng</p>
          <p className="text-xl font-black text-emerald-400">
            {activeRows.reduce((s, r) => s + r.sotien, 0).toLocaleString('vi-VN')} ₫
          </p>
        </div>
        <div className="bg-card border border-border-custom rounded-2xl p-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mb-1">Nhân viên có PC</p>
          <p className="text-2xl font-black text-blue-400">{Object.keys(personTotals).length}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={filterPerson}
            onChange={e => setFilterPerson(e.target.value)}
            className="bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50 [color-scheme:dark]"
          >
            <option value="all">Tất cả nhân viên</option>
            {persons.map(p => (
              <option key={p.personid} value={p.personid}>{p.personname}</option>
            ))}
          </select>
          <span className="text-xs text-gray-600 font-bold">{displayRows.length} mục</span>
        </div>
        <button
          onClick={() => setShowAdd(v => !v)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
        >
          + Thêm phụ cấp
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="bg-card border border-blue-500/20 rounded-3xl p-6 space-y-4">
          <p className="font-black text-sm uppercase tracking-widest text-blue-400">+ Thêm phụ cấp mới</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Nhân viên</label>
              <select value={form.personid} onChange={e => setForm(p => ({ ...p, personid: e.target.value }))}
                className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50 [color-scheme:dark]">
                {persons.map(p => <option key={p.personid} value={p.personid}>{p.personname}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Loại phụ cấp</label>
              <select value={form.loai}
                onChange={e => {
                  const opt = loaiOptions.find(o => o.value === e.target.value)
                  setForm(p => ({ ...p, loai: e.target.value, ten: opt ? `Phụ cấp ${opt.label.replace(/^.\s/, '')}` : p.ten }))
                }}
                className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50 [color-scheme:dark]">
                {loaiOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Tên hiển thị</label>
              <input value={form.ten} onChange={e => setForm(p => ({ ...p, ten: e.target.value }))}
                className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50"
                placeholder="VD: Phụ cấp ăn ca" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Số tiền (₫/tháng)</label>
              <input type="number" value={form.sotien} onChange={e => setForm(p => ({ ...p, sotien: Number(e.target.value) }))}
                className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50 font-mono"
                placeholder="500000" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Từ tháng/năm</label>
              <div className="flex gap-2">
                <input type="number" min="1" max="12" value={form.tu_thang} onChange={e => setForm(p => ({ ...p, tu_thang: Number(e.target.value) }))}
                  className="w-20 bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50" placeholder="T" />
                <input type="number" min="2020" value={form.tu_nam} onChange={e => setForm(p => ({ ...p, tu_nam: Number(e.target.value) }))}
                  className="flex-1 bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50" placeholder="Năm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Đến tháng/năm (bỏ trống = vô hạn)</label>
              <div className="flex gap-2">
                <input type="number" min="1" max="12" value={form.den_thang} onChange={e => setForm(p => ({ ...p, den_thang: e.target.value }))}
                  className="w-20 bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50" placeholder="T" />
                <input type="number" min="2020" value={form.den_nam} onChange={e => setForm(p => ({ ...p, den_nam: e.target.value }))}
                  className="flex-1 bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50" placeholder="Năm" />
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Ghi chú</label>
              <input value={form.ghichu} onChange={e => setForm(p => ({ ...p, ghichu: e.target.value }))}
                className="w-full bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50"
                placeholder="Ghi chú (không bắt buộc)" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleAdd} disabled={isPending}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black rounded-xl text-xs uppercase tracking-widest transition-all">
              {isPending ? 'Đang lưu...' : '✓ Lưu phụ cấp'}
            </button>
            <button onClick={() => setShowAdd(false)}
              className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-gray-400 font-black rounded-xl text-xs uppercase tracking-widest transition-all">
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden">
        {displayRows.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-3xl mb-3">💼</p>
            <p className="text-gray-500 font-bold text-sm">Chưa có phụ cấp nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 border-b border-border-custom">
                <tr>
                  {['Nhân viên', 'Loại', 'Tên phụ cấp', 'Số tiền/tháng', 'Từ tháng', 'Đến tháng', 'Trạng thái', ''].map(h => (
                    <th key={h} className="px-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom">
                {displayRows.map(r => {
                  const person = personMap[r.personid]
                  const ended = r.den_nam != null && (r.den_nam < THIS_YEAR || (r.den_nam === THIS_YEAR && (r.den_thang ?? 12) < THIS_MONTH))
                  const loaiLabel = loaiOptions.find(o => o.value === r.loai)?.label ?? r.loai
                  return (
                    <tr key={r.id} className={`hover:bg-white/[0.02] transition-colors ${ended ? 'opacity-50' : ''}`}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-white">{person?.personname ?? r.personid}</p>
                        {person?.chucvu && <p className="text-[10px] text-gray-600">{person.chucvu}</p>}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-400">{loaiLabel}</td>
                      <td className="px-4 py-3.5 font-medium text-white">{r.ten}</td>
                      <td className="px-4 py-3.5 font-mono font-black text-emerald-400">
                        +{r.sotien.toLocaleString('vi-VN')} ₫
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-400 font-mono">{r.tu_thang}/{r.tu_nam}</td>
                      <td className="px-4 py-3.5 text-xs text-gray-500 font-mono">
                        {r.den_thang && r.den_nam ? `${r.den_thang}/${r.den_nam}` : '∞'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase border ${
                          ended ? 'bg-gray-500/10 text-gray-500 border-gray-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'
                        }`}>
                          {ended ? 'Hết hạn' : '● Đang áp dụng'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => handleDelete(r.id, r.ten)}
                          disabled={isPending}
                          className="p-1.5 rounded-lg text-gray-700 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Xóa"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot className="bg-white/5 border-t border-border-custom">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-xs font-black text-gray-500 uppercase tracking-widest">
                    Tổng đang áp dụng
                  </td>
                  <td className="px-4 py-3 font-mono font-black text-emerald-400">
                    +{activeRows.filter(r => filterPerson === 'all' || r.personid === filterPerson)
                      .reduce((s, r) => s + r.sotien, 0).toLocaleString('vi-VN')} ₫/tháng
                  </td>
                  <td colSpan={4} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
