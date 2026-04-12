'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

// Upload file lên Cloudinary qua API route rồi lưu vào DB
export async function uploadDocument(formData: FormData, parentId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const file = formData.get('file') as File
  if (!file) return { error: 'Không tìm thấy file' }

  // Upload lên Cloudinary
  const uploadForm = new FormData()
  uploadForm.append('file', file)
  const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('.supabase.co', '') || ''}/api/upload`, {
    method: 'POST',
    body: uploadForm,
  })

  let cloudUrl = ''
  if (uploadRes.ok) {
    const data = await uploadRes.json()
    cloudUrl = data.url
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''

  const { error } = await supabase.from('dms_documenttbl').insert({
    name:      file.name,
    type:      'file',
    ext,
    parent_id: parentId === 'root' ? null : parentId,
    owner_id:  user.id,
    status_id: 'draft',
    version:   1,
    size:      file.size,
    url:       cloudUrl,
  })

  if (error) return { error: error.message }

  revalidatePath(`/${lang}/dms`)
  return { success: true }
}

// Tạo folder mới
export async function createFolder(name: string, parentId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { error } = await supabase.from('dms_documenttbl').insert({
    name,
    type:      'folder',
    parent_id: parentId === 'root' ? null : parentId,
    owner_id:  user.id,
  })

  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}

// Xóa (soft delete)
export async function deleteDocument(id: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase
    .from('dms_documenttbl')
    .update({ is_deleted: true })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}

// Đổi trạng thái (gửi duyệt, phê duyệt...)
export async function updateDocumentStatus(id: string, statusId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase
    .from('dms_documenttbl')
    .update({ status_id: statusId, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath(`/${lang}/dms`)
  return { success: true }
}
