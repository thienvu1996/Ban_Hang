'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getActiveBranchId } from '@/utils/branch'

export async function saveEmployeeAction(formData: any, id?: string, lang: string = 'vi') {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Kiểm tra auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  try {
    let result
    if (id) {
      // CẬP NHẬT nhân viên theo personid (tất cả field lowercase)
      result = await supabase
        .from('hr_persontbl')
        .update(formData)
        .eq('personid', id)
    } else {
      // THÊM MỚI nhân viên
      const branchId = await getActiveBranchId()
      result = await supabase
        .from('hr_persontbl')
        .insert([{ ...formData, branchid: branchId }])
    }

    if (result.error) {
      return { success: false, error: result.error.message }
    }

    // Làm mới cache ở cả 2 ngôn ngữ
    revalidatePath(`/vi/hr/employees`)
    revalidatePath(`/en/hr/employees`)

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Server Error' }
  }
}

