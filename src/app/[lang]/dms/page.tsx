import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DMSLayout from '@/components/dms/DMSLayout'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'

export const metadata = {
  title: 'Quản lý Tài liệu | Ban Hàng ERP',
  description: 'Hệ thống quản lý tài liệu nội bộ - tải lên, phê duyệt, chia sẻ tài liệu',
}

export default async function DMSPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy tất cả tài liệu chưa xóa
  const { data: documents } = await supabase
    .from('dms_documenttbl')
    .select('*')
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })

  // Lấy bảng trạng thái
  const { data: statuses } = await supabase
    .from('dms_statustbl')
    .select('*')
    .order('sort_order')

  // Lấy thông tin nhân viên để hiển thị tên owner
  const { data: persons } = await supabase
    .from('hr_persontbl')
    .select('personid, personname')

  const ownerMap: Record<string, string> = {}
  persons?.forEach(p => {
    if (p.personid) ownerMap[p.personid] = p.personname
  })
  ownerMap[user.id] = user.email?.split('@')[0] ?? 'Admin'

  return (
    <DMSLayout
      documents={documents ?? []}
      statuses={statuses ?? []}
      lang={lang}
      ownerMap={ownerMap}
      dict={dict}
    />
  )
}
