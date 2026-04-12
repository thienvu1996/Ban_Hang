'use server'

import { revalidatePath } from 'next/cache'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

// ─── BẢNG PHỤ CẤP ─────────────────────────────────────────────

export async function addPhucap(data: {
  personid: string
  loai: string
  ten: string
  sotien: number
  tu_thang: number
  tu_nam: number
  den_thang?: number | null
  den_nam?: number | null
  ghichu?: string
}) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_phucaptbl').insert(data)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/allowances', 'page')
  return { success: true }
}

export async function updatePhucap(id: string, data: {
  ten?: string
  sotien?: number
  loai?: string
  den_thang?: number | null
  den_nam?: number | null
  ghichu?: string
}) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_phucaptbl').update(data).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/allowances', 'page')
  return { success: true }
}

export async function deletePhucap(id: string) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_phucaptbl').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/allowances', 'page')
  return { success: true }
}

// ─── BẢNG THƯỞNG / PHẠT ───────────────────────────────────────

export async function addThuongPhat(data: {
  personid: string
  thang: number
  nam: number
  loai: 'thuong' | 'phat'
  ten: string
  sotien: number
  ghichu?: string
}) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_thuongphattbl').insert(data)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/bonus', 'page')
  return { success: true }
}

export async function updateThuongPhat(id: string, data: {
  ten?: string
  sotien?: number
  loai?: 'thuong' | 'phat'
  ghichu?: string
}) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_thuongphattbl').update(data).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/bonus', 'page')
  return { success: true }
}

export async function deleteThuongPhat(id: string) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('hr_thuongphattbl').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/bonus', 'page')
  return { success: true }
}
