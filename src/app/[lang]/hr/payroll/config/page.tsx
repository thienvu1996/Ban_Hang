import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import PayrollConfigEditor from '@/components/hr/PayrollConfigEditor'

export const metadata = { title: 'Cấu Hình Bảng Lương | Ban Hàng ERP' }

export default async function PayrollConfigPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const [{ data: configs }, { data: brackets }] = await Promise.all([
    supabase
      .from('hr_payroll_config')
      .select('code, name, value, unit, description')
      .order('code'),
    supabase
      .from('hr_tax_brackets')
      .select('id, bracket, from_amount, to_amount, rate, description')
      .order('bracket'),
  ])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <Navbar dict={dict} userEmail={user.email} />
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-tight">
          <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors">Dashboard</Link>
          <span className="text-gray-700">›</span>
          <Link href={`/${lang}/hr/payroll`} className="hover:text-blue-500 transition-colors">Bảng lương</Link>
          <span className="text-gray-700">›</span>
          <span className="text-foreground">Cấu hình</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">⚙️ Cấu Hình Bảng Lương</h1>
            <p className="text-gray-400 text-sm mt-1">
              Điều chỉnh tỷ lệ bảo hiểm, giảm trừ gia cảnh và biểu thuế TNCN
            </p>
          </div>
          <Link
            href={`/${lang}/hr/payroll`}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-custom text-gray-400 text-xs font-black rounded-xl uppercase tracking-widest transition-all flex items-center gap-2 self-start"
          >
            ← Quay lại bảng lương
          </Link>
        </div>

        <PayrollConfigEditor
          configs={configs ?? []}
          brackets={brackets ?? []}
        />
      </div>
    </div>
  )
}
