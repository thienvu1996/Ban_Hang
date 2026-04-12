import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  // Dùng service role để insert không cần auth từ khách
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    const body = await req.json()
    const { guestname, phone, email, partysize, resdate, restime, note } = body

    // Validation
    if (!guestname || !phone || !resdate || !restime || !partysize) {
      return NextResponse.json(
        { error: 'Thiếu thông tin bắt buộc' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('rb_reservationtbl')
      .insert([{
        guestname: guestname.trim(),
        phone: phone.trim(),
        email: email?.trim() || null,
        partysize: Number(partysize),
        resdate,
        restime,
        note: note?.trim() || null,
        status: 'pending',
      }])
      .select('id')
      .single()

    if (error) {
      console.error('[Reservation API Error]', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data.id }, { status: 201 })
  } catch (err) {
    console.error('[Reservation API Exception]', err)
    return NextResponse.json({ error: 'Lỗi máy chủ' }, { status: 500 })
  }
}
