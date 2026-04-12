'use client'

import { useTransition, useState } from 'react'
import { updatePayrollRow, updatePayrollStatus } from '@/app/actions/payroll'

interface PayrollRow {
  id: string
  personid: string
  personname: string
  chucvu: string | null
  phongban: string | null
  luongcoban: number
  phucap: number
  thuong: number
  bhxh_nld: number
  bhyt_nld: number
  bhtn_nld: number
  thue_tncn: number
  khautru_khac: number
  thucnhan: number
  status: string
  note: string | null
}

function fmt(n: number) {
  return n > 0 ? n.toLocaleString('vi-VN') + ' ₫' : '0 ₫'
}

function EditCell({
  value,
  onSave,
}: {
  value: number
  onSave: (val: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const [local, setLocal] = useState(value.toString())

  if (editing) {
    return (
      <input
        autoFocus
        type="number"
        value={local}
        onChange={e => setLocal(e.target.value)}
        onBlur={() => {
          setEditing(false)
          onSave(Number(local) || 0)
        }}
        onKeyDown={e => {
          if (e.key === 'Enter') { setEditing(false); onSave(Number(local) || 0) }
          if (e.key === 'Escape') { setEditing(false); setLocal(value.toString()) }
        }}
        className="w-28 bg-white/10 border border-amber-500/50 rounded-lg px-2 py-1 text-xs font-mono text-white outline-none text-right"
      />
    )
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="font-mono text-xs text-gray-300 hover:text-white hover:bg-white/10 px-2 py-1 rounded-lg transition-all group flex items-center gap-1"
      title="Click để sửa"
    >
      {value > 0 ? value.toLocaleString('vi-VN') : '0'}
      <svg className="opacity-0 group-hover:opacity-50" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>
    </button>
  )
}

export default function PayrollTable({
  rows,
  thang,
  nam,
}: {
  rows: PayrollRow[]
  thang: number
  nam: number
}) {
  const [data, setData] = useState(rows)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [isPending, startTransition] = useTransition()

  const handleEdit = (id: string, field: 'phucap' | 'thuong' | 'khautru_khac', val: number) => {
    startTransition(async () => {
      const result = await updatePayrollRow(id, { [field]: val })
      if (!result?.error) {
        // Optimistic: recalc thucnhan locally
        setData(prev => prev.map(r => {
          if (r.id !== id) return r
          const updated = { ...r, [field]: val }
          const bhSum = updated.bhxh_nld + updated.bhyt_nld + updated.bhtn_nld
          const thucnhan = updated.luongcoban + updated.phucap + updated.thuong
            - bhSum - updated.thue_tncn - updated.khautru_khac
          return { ...updated, thucnhan }
        }))
      }
    })
  }

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  const handleBulkStatus = (status: 'confirmed' | 'paid') => {
    const ids = selected.size > 0 ? [...selected] : data.map(r => r.id)
    startTransition(async () => {
      await updatePayrollStatus(ids, status)
      setData(prev => prev.map(r =>
        ids.includes(r.id) ? { ...r, status } : r
      ))
      setSelected(new Set())
    })
  }

  const totals = data.reduce((acc, r) => ({
    luongcoban: acc.luongcoban + r.luongcoban,
    phucap: acc.phucap + r.phucap,
    thuong: acc.thuong + r.thuong,
    bh: acc.bh + r.bhxh_nld + r.bhyt_nld + r.bhtn_nld,
    thue: acc.thue + r.thue_tncn,
    khautru: acc.khautru + r.khautru_khac,
    thucnhan: acc.thucnhan + r.thucnhan,
  }), { luongcoban: 0, phucap: 0, thuong: 0, bh: 0, thue: 0, khautru: 0, thucnhan: 0 })

  return (
    <div className="space-y-4">
      {/* Bulk actions */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-gray-500 font-bold">
          {selected.size > 0 ? `Đã chọn ${selected.size} người` : `${data.length} nhân viên · Click ô để sửa trực tiếp`}
        </p>
        <div className="flex gap-2">
          {data.some(r => r.status === 'draft') && (
            <button
              onClick={() => handleBulkStatus('confirmed')}
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/20 text-blue-400 text-xs font-black uppercase tracking-widest transition-all disabled:opacity-40"
            >
              ✓ Xác nhận lương {selected.size > 0 ? `(${selected.size})` : 'tất cả'}
            </button>
          )}
          {data.some(r => r.status === 'confirmed') && (
            <button
              onClick={() => handleBulkStatus('paid')}
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-green-500/10 hover:bg-green-500/15 border border-green-500/20 text-green-400 text-xs font-black uppercase tracking-widest transition-all disabled:opacity-40"
            >
              💸 Đã thanh toán {selected.size > 0 ? `(${selected.size})` : ''}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 border-b border-border-custom">
              <tr>
                <th className="w-8 px-3 py-3.5">
                  <input
                    type="checkbox"
                    onChange={e => setSelected(e.target.checked ? new Set(data.map(r => r.id)) : new Set())}
                    checked={selected.size === data.length && data.length > 0}
                    className="rounded accent-blue-500"
                  />
                </th>
                {[
                  'Nhân viên', 'Chức vụ', 'Lương CB',
                  'Phụ cấp ✎', 'Thưởng ✎', 'BHXH+BH+BT',
                  'Thuế TNCN', 'Khấu trừ ✎', 'Thực nhận', 'Trạng thái'
                ].map(h => (
                  <th key={h} className="px-3 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-gray-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom">
              {data.map(r => (
                <tr key={r.id} className={`hover:bg-white/[0.02] transition-colors ${selected.has(r.id) ? 'bg-blue-500/5' : ''}`}>
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleSelect(r.id)}
                      className="rounded accent-blue-500"
                    />
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-bold text-white">{r.personname}</p>
                    <p className="text-[10px] text-gray-600 font-mono">{r.personid}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-400 whitespace-nowrap">{r.chucvu || '—'}</td>
                  <td className="px-3 py-3 font-mono text-emerald-400 text-xs font-bold">
                    {r.luongcoban > 0 ? r.luongcoban.toLocaleString('vi-VN') : '—'}
                  </td>
                  <td className="px-3 py-3">
                    <EditCell value={r.phucap} onSave={v => handleEdit(r.id, 'phucap', v)} />
                  </td>
                  <td className="px-3 py-3">
                    <EditCell value={r.thuong} onSave={v => handleEdit(r.id, 'thuong', v)} />
                  </td>
                  <td className="px-3 py-3 text-xs text-red-400 font-mono whitespace-nowrap">
                    -{(r.bhxh_nld + r.bhyt_nld + r.bhtn_nld).toLocaleString('vi-VN')}
                    <span className="block text-[9px] text-gray-700">8%+1.5%+1%</span>
                  </td>
                  <td className="px-3 py-3 text-xs text-orange-400 font-mono">
                    {r.thue_tncn > 0 ? '-' + r.thue_tncn.toLocaleString('vi-VN') : '0'}
                  </td>
                  <td className="px-3 py-3">
                    <EditCell value={r.khautru_khac} onSave={v => handleEdit(r.id, 'khautru_khac', v)} />
                  </td>
                  <td className="px-3 py-3 font-mono font-black text-white whitespace-nowrap">
                    {r.thucnhan > 0 ? r.thucnhan.toLocaleString('vi-VN') + ' ₫' : '—'}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase border ${
                      r.status === 'paid' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      r.status === 'confirmed' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {r.status === 'paid' ? '💸 Đã trả' : r.status === 'confirmed' ? '✓ Xác nhận' : '⏳ Nháp'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-white/5 border-t-2 border-border-custom">
              <tr>
                <td colSpan={3} className="px-3 py-4 font-black text-xs uppercase tracking-wider text-gray-400">TỔNG CỘNG</td>
                <td className="px-3 py-4 font-mono font-black text-emerald-400 text-xs">{totals.luongcoban.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-gray-300 text-xs">+{totals.phucap.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-gray-300 text-xs">+{totals.thuong.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-red-400 text-xs">-{totals.bh.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-orange-400 text-xs">-{totals.thue.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-red-400 text-xs">-{totals.khautru.toLocaleString('vi-VN')}</td>
                <td className="px-3 py-4 font-mono font-black text-white text-sm">{totals.thucnhan.toLocaleString('vi-VN')} ₫</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
