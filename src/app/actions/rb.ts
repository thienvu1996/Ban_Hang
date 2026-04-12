'use server'

import { revalidatePath } from 'next/cache'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

// ─── Xác nhận đặt bàn ───────────────────────────────────────
export async function confirmReservation(id: string) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('rb_reservationtbl')
    .update({ status: 'confirmed' })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/rb', 'page')
  revalidatePath('/[lang]/rb/reservations', 'page')
  return { success: true }
}

// ─── Hủy đặt bàn ─────────────────────────────────────────────
export async function cancelReservation(id: string) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('rb_reservationtbl')
    .update({ status: 'cancelled' })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/rb', 'page')
  revalidatePath('/[lang]/rb/reservations', 'page')
  return { success: true }
}

// ─── Gán bàn cho reservation ─────────────────────────────────
export async function assignTable(reservationId: string, tableId: string) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('rb_reservationtbl')
    .update({ tableid: tableId })
    .eq('id', reservationId)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/rb/reservations', 'page')
  revalidatePath('/[lang]/rb/tables', 'page')
  return { success: true }
}

// ─── Cập nhật status bàn ─────────────────────────────────────
export async function updateTableStatus(tableId: string, status: 'available' | 'occupied' | 'reserved') {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('rb_tabletbl')
    .update({ status })
    .eq('tableid', tableId)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/rb/tables', 'page')
  return { success: true }
}
