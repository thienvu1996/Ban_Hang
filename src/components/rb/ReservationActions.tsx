'use client'

import { useTransition } from 'react'
import { confirmReservation, cancelReservation } from '@/app/actions/rb'

interface Reservation {
  id: string
  guestname: string
  phone: string
  email?: string | null
  partysize: number
  resdate: string
  restime: string
  note?: string | null
  status: string
  tableid?: string | null
  created_at: string
}

export default function ReservationActions({ reservation }: { reservation: Reservation }) {
  const [isPending, startTransition] = useTransition()

  const handleConfirm = () => {
    startTransition(async () => { await confirmReservation(reservation.id) })
  }

  const handleCancel = () => {
    if (!confirm(`Hủy đặt bàn của ${reservation.guestname}?`)) return
    startTransition(async () => { await cancelReservation(reservation.id) })
  }

  if (reservation.status === 'confirmed') {
    return (
      <div className="flex gap-2">
        <span className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-green-500/10 text-green-400 border border-green-500/20">
          ✓ Đã xác nhận
        </span>
        <button
          onClick={handleCancel}
          disabled={isPending}
          className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-red-500/5 text-red-500/50 hover:text-red-400 hover:bg-red-500/10 border border-red-500/10 transition-all disabled:opacity-40"
        >
          Hủy
        </button>
      </div>
    )
  }

  if (reservation.status === 'cancelled') {
    return (
      <span className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-red-500/10 text-red-400 border border-red-500/20">
        ✗ Đã hủy
      </span>
    )
  }

  // Pending
  return (
    <div className="flex gap-2">
      <button
        onClick={handleConfirm}
        disabled={isPending}
        className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 transition-all disabled:opacity-40 flex items-center gap-1.5"
      >
        {isPending ? <svg className="animate-spin" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> : '✓'}
        Xác nhận
      </button>
      <button
        onClick={handleCancel}
        disabled={isPending}
        className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all disabled:opacity-40"
      >
        Hủy
      </button>
    </div>
  )
}
