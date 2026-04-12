'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getActiveBranchId } from '@/utils/branch'

export async function upsertItem(formData: any, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const branchId = await getActiveBranchId()

  const itemData = {
    itemid: formData.itemid,
    itemname: formData.itemname,
    categoryid: formData.categoryid,
    unit: formData.unit,
    vatid: formData.vatid,
    branchid: branchId,
    itemname_en: formData.itemname_en,
    description_vi: formData.description_vi,
    description_en: formData.description_en,
    image_url: formData.image_url,
    emoji: formData.emoji,
    isdisable: formData.isdisable || false,
    isservice: formData.isservice || false,
  }

  const { error } = await supabase
    .from('cf_itemtbl')
    .upsert(itemData, { onConflict: 'itemid' })

  if (error) return { error: error.message }

  revalidatePath(`/${lang}/items`)
  revalidatePath(`/${lang}/inv`)
  return { success: true }
}

export async function deleteItem(itemId: string, lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase
    .from('cf_itemtbl')
    .update({ isdisable: true })
    .eq('itemid', itemId)

  if (error) return { error: error.message }

  revalidatePath(`/${lang}/items`)
  return { success: true }
}
