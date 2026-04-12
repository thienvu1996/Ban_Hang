'use client'

import { useTransition, useState } from 'react'
import { updatePayrollConfigRate, updateTaxBracket } from '@/app/actions/payroll'

interface ConfigRow {
  code: string
  name: string
  value: number
  unit: string
  description: string | null
}

interface BracketRow {
  id: number
  bracket: number
  from_amount: number
  to_amount: number | null
  rate: number
  description: string | null
}

function RateCell({ value, unit, onSave }: { value: number; unit: string; onSave: (v: number) => void }) {
  const [editing, setEditing] = useState(false)
  const display = unit === 'percent' ? (value * 100).toFixed(2) + '%' : value.toLocaleString('vi-VN') + ' ₫'
  const inputVal = unit === 'percent' ? (value * 100).toString() : value.toString()
  const [local, setLocal] = useState(inputVal)

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input
          autoFocus
          type="number"
          step={unit === 'percent' ? '0.01' : '100000'}
          value={local}
          onChange={e => setLocal(e.target.value)}
          onBlur={() => {
            setEditing(false)
            const raw = parseFloat(local) || 0
            onSave(unit === 'percent' ? raw / 100 : raw)
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              setEditing(false)
              const raw = parseFloat(local) || 0
              onSave(unit === 'percent' ? raw / 100 : raw)
            }
            if (e.key === 'Escape') { setEditing(false) }
          }}
          className="w-32 bg-white/10 border border-blue-500/50 rounded-lg px-2 py-1 text-xs font-mono text-white outline-none"
        />
        <span className="text-[10px] text-gray-500">{unit === 'percent' ? '%' : '₫'}</span>
      </div>
    )
  }

  return (
    <button
      onClick={() => { setEditing(true); setLocal(inputVal) }}
      className="font-mono text-sm font-black text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 group"
      title="Click để sửa"
    >
      {display}
      <svg className="opacity-0 group-hover:opacity-60" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"/>
      </svg>
    </button>
  )
}

export default function PayrollConfigEditor({
  configs,
  brackets,
}: {
  configs: ConfigRow[]
  brackets: BracketRow[]
}) {
  const [isPending, startTransition] = useTransition()
  const [data, setData] = useState(configs)
  const [bracketData, setBracketData] = useState(brackets)
  const [saved, setSaved] = useState<string | null>(null)

  const handleConfigSave = (code: string, value: number) => {
    startTransition(async () => {
      const result = await updatePayrollConfigRate(code, value)
      if (!result?.error) {
        setData(prev => prev.map(c => c.code === code ? { ...c, value } : c))
        setSaved(code)
        setTimeout(() => setSaved(null), 2000)
      }
    })
  }

  const handleBracketSave = (id: number, rate: number) => {
    startTransition(async () => {
      const result = await updateTaxBracket(id, rate)
      if (!result?.error) {
        setBracketData(prev => prev.map(b => b.id === id ? { ...b, rate } : b))
        setSaved('bracket_' + id)
        setTimeout(() => setSaved(null), 2000)
      }
    })
  }

  // Group configs: BH vs Giảm trừ
  const bhConfigs = data.filter(c => c.code.startsWith('BH'))
  const otherConfigs = data.filter(c => !c.code.startsWith('BH'))

  return (
    <div className="space-y-8">
      {/* Status bar */}
      {isPending && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 text-xs font-bold">
          <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Đang lưu...
        </div>
      )}
      {saved && !isPending && (
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-xs font-bold">
          ✓ Đã lưu thành công — sẽ áp dụng khi tạo bảng lương mới
        </div>
      )}

      {/* Insurance rates */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden">
        <div className="px-6 py-4 bg-white/5 border-b border-border-custom">
          <p className="font-black text-sm uppercase tracking-widest text-white flex items-center gap-2">
            🏥 Tỷ Lệ Bảo Hiểm
          </p>
          <p className="text-gray-600 text-xs mt-1">Click vào số để chỉnh sửa. Nhập vào ô % (ví dụ: 8 = 8%)</p>
        </div>
        <div className="divide-y divide-border-custom">
          {bhConfigs.map(cfg => (
            <div key={cfg.code} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-white">{cfg.name}</p>
                {cfg.description && <p className="text-xs text-gray-600 mt-0.5">{cfg.description}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-gray-700 uppercase">{cfg.code}</span>
                <RateCell
                  value={cfg.value}
                  unit={cfg.unit}
                  onSave={v => handleConfigSave(cfg.code, v)}
                />
                {saved === cfg.code && <span className="text-green-400 text-xs font-bold">✓</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Giảm trừ gia cảnh */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden">
        <div className="px-6 py-4 bg-white/5 border-b border-border-custom">
          <p className="font-black text-sm uppercase tracking-widest text-white flex items-center gap-2">
            👨‍👩‍👧 Giảm Trừ Gia Cảnh
          </p>
          <p className="text-gray-600 text-xs mt-1">Nhập số tiền theo VNĐ</p>
        </div>
        <div className="divide-y divide-border-custom">
          {otherConfigs.map(cfg => (
            <div key={cfg.code} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-white">{cfg.name}</p>
                {cfg.description && <p className="text-xs text-gray-600 mt-0.5">{cfg.description}</p>}
              </div>
              <div className="flex items-center gap-3">
                <RateCell
                  value={cfg.value}
                  unit={cfg.unit}
                  onSave={v => handleConfigSave(cfg.code, v)}
                />
                {saved === cfg.code && <span className="text-green-400 text-xs font-bold">✓</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tax brackets */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden">
        <div className="px-6 py-4 bg-white/5 border-b border-border-custom">
          <p className="font-black text-sm uppercase tracking-widest text-white flex items-center gap-2">
            📊 Biểu Thuế TNCN Lũy Tiến
          </p>
          <p className="text-gray-600 text-xs mt-1">Click vào % để điều chỉnh từng bậc thuế</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border-custom bg-white/[0.03]">
              <tr>
                {['Bậc', 'Thu nhập từ', 'Thu nhập đến', 'Thuế suất', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom">
              {bracketData.map(b => (
                <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <span className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-black flex items-center justify-center">
                      {b.bracket}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-gray-400">
                    {Number(b.from_amount).toLocaleString('vi-VN')} ₫
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-gray-400">
                    {b.to_amount != null ? Number(b.to_amount).toLocaleString('vi-VN') + ' ₫' : '∞ Không giới hạn'}
                  </td>
                  <td className="px-5 py-4">
                    <RateCell
                      value={b.rate}
                      unit="percent"
                      onSave={v => handleBracketSave(b.id, v)}
                    />
                  </td>
                  <td className="px-5 py-4">
                    {saved === 'bracket_' + b.id && <span className="text-green-400 text-xs font-bold">✓</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-amber-500/15 bg-amber-500/5 text-xs text-gray-400">
        <span className="text-amber-400 font-bold">⚠️ Lưu ý: </span>
        Thay đổi config chỉ áp dụng cho bảng lương tạo mới. Các bảng lương đã tạo trước đó không bị ảnh hưởng tự động — cần xóa và tạo lại để áp dụng tỷ lệ mới.
      </div>
    </div>
  )
}
