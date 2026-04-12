'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function createInvoice(header: any, details: any[], lang: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // 1. Insert Header
  const { data: invoice, error: headError } = await supabase
    .from('ar_invoicetbl')
    .insert({
      documentid: header.documentid,
      documentdate: header.documentdate,
      invoiceno: header.invoiceno,
      objectid: header.objectid,
      memo: header.memo,
      status: 0, // Draft
    })
    .select()
    .single()

  if (headError) return { error: headError.message }

  // 2. Insert Details
  const detailRecords = details.map(d => ({
    documentid: header.documentid,
    itemid: d.itemid,
    objectid: header.objectid,
    quantity: d.quantity,
    amount: d.amount,
    sourceamount: d.amount,
    vatamount: d.vatamount || 0,
    revaccid: header.revaccid || '1311',
    incomeaccid: d.incomeaccid || '5111',
    invaccid: d.invaccid || '1561',
    costofsaleaccid: d.costofsaleaccid || '632',
    diengiai: d.memo,
  }))

  const { error: detailError } = await supabase
    .from('ar_invoicedetailtbl')
    .insert(detailRecords)

  if (detailError) {
    // Rollback would be nice but Supabase inserts aren't atomic if done separately without RPC
    // For now we rely on the client or an RPC if absolute atomicity is needed.
    return { error: detailError.message }
  }

  revalidatePath(`/${lang}/ar`)
  revalidatePath(`/${lang}/inv`)
  return { success: true }
}
