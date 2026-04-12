import { redirect } from 'next/navigation'
import { getAuthenticatedUser } from '@/utils/supabase/server'

export default async function Page({ params }: { params: { lang: string } }) {
  const { lang } = await params

  const { user } = await getAuthenticatedUser()

  if (user) {
    redirect(`/${lang}/dashboard`)
  } else {
    // Nếu là khách vãng lai, đưa họ vào trang Thực đơn công khai
    redirect(`/${lang}/menu`)
  }
}
