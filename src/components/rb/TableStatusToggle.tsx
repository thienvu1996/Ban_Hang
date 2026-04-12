'use client'

import { useTransition } from 'react'
import { updateTableStatus } from '@/app/actions/rb'

type TableStatus = 'available' | 'occupied' | 'reserved'

const statusOptions: { value: TableStatus; label: string; icon: string }[] = [
  { value: 'available', label: 'Trống', icon: '🟢' },
  { value: 'occupied', label: 'Có khách', icon: '🔴' },
  { value: 'reserved', label: 'Đã đặt', icon: '🟡' },
]

export default function TableStatusToggle({
  tableId,
  currentStatus,
}: {
  tableId: string
  currentStatus: TableStatus
}) {
  const [isPending, startTransition] = useTransition()

  const handleChange = (newStatus: TableStatus) => {
    if (newStatus === currentStatus) return
    startTransition(async () => {
      await updateTableStatus(tableId, newStatus)
    })
  }

  return (
    <select
      value={currentStatus}
      disabled={isPending}
      onChange={e => handleChange(e.target.value as TableStatus)}
      className="w-full text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-gray-400 outline-none focus:border-amber-500/50 transition-all disabled:opacity-50 [color-scheme:dark]"
    >
      {statusOptions.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.icon} {opt.label}
        </option>
      ))}
    </select>
  )
}
