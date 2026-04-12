import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ProfileForm from '@/components/hr/ProfileForm'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'

export const metadata = {
  title: 'Hồ sơ cá nhân | Ban Hàng ERP',
  description: 'Xem và cập nhật thông tin hồ sơ nhân viên',
}

export default async function ProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Tìm nhân viên dựa trên email của user đang đăng nhập
  const { data: employee } = await supabase
    .from('hr_persontbl')
    .select('*')
    .or(`email.eq.${user.email},personid.eq.${user.id}`)
    .maybeSingle()

  // Nếu không tìm thấy, tạo object trống — người dùng phải nhập Mã NV của mình
  const profileData = employee ?? {
    personid: '',
    email: user.email ?? '',
    personname: user.user_metadata?.full_name ?? '',
  }

  return (
    <ProfileForm
      employee={profileData}
      authEmail={user.email}
      authId={user.id}
      lang={lang}
      dict={dict}
    />
  )
}
