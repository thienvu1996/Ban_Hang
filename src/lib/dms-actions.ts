'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function createFolder(name: string, parentId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { error } = await supabase.from('dms_documenttbl').insert({
    name, type: 'folder',
    parent_id: parentId === 'root' ? null : parentId,
    owner_id: user.id,
  })
  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}

export async function deleteDocument(id: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { error } = await supabase.from('dms_documenttbl').update({ is_deleted: true }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}

export async function updateDocumentStatus(id: string, statusId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { error } = await supabase.from('dms_documenttbl')
    .update({ status_id: statusId, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}
