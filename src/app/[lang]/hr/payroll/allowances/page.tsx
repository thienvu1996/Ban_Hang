import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import AllowanceManager from '@/components/hr/AllowanceManager'

export const metadata = { title: 'Bảng Phụ Cấp | Ban Hàng ERP' }

export default async function AllowancesPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const [{ data: persons }, { data: phucapRows }, { data: loaiOptions }] = await Promise.all([
    supabase
      .from('hr_persontbl')
      .select('personid, personname, chucvu')
      .eq('personstatus', 1)
      .order('personname'),
    supabase
      .from('hr_phucaptbl')
      .select('id, personid, loai, ten, sotien, tu_thang, tu_nam, den_thang, den_nam, ghichu')
      .order('personid')
      .order('loai'),
    supabase
      .from('hr_phucap_loaitbl')
      .select('code, icon, label, sort_order')
      .eq('is_active', true)
      .order('sort_order'),
  ])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <Navbar dict={dict} userEmail={user.email} />
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-tight">
          <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors">Dashboard</Link>
          <span className="text-gray-700">›</span>
          <Link href={`/${lang}/hr/payroll`} className="hover:text-blue-500 transition-colors">Bảng lương</Link>
          <span className="text-gray-700">›</span>
          <span className="text-foreground">Phụ cấp</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">💼 Quản Lý Phụ Cấp</h1>
            <p className="text-gray-400 text-sm mt-1">
              Phụ cấp cố định hàng tháng: ăn ca, đi lại, nhà ở, thâm niên...
            </p>
          </div>
          <Link
            href={`/${lang}/hr/payroll`}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-custom text-gray-400 text-xs font-black rounded-xl uppercase tracking-widest transition-all self-start"
          >
            ← Bảng lương
          </Link>
        </div>

        <div className="p-4 rounded-2xl border border-blue-500/15 bg-blue-500/5 text-xs text-gray-400 flex items-start gap-3">
          <span className="text-blue-400">ℹ️</span>
          <span>
            Phụ cấp tại đây được <strong className="text-white">tự động tổng hợp</strong> vào cột &quot;Phụ cấp&quot; khi nhấn{' '}
            <strong className="text-blue-400">&quot;Tạo bảng lương tháng&quot;</strong>. Chỉ tính phụ cấp còn hiệu lực trong tháng đó.
          </span>
        </div>

        <AllowanceManager
          persons={persons ?? []}
          rows={(phucapRows ?? []).map(r => ({ ...r, sotien: Number(r.sotien) }))}
          loaiOptions={(loaiOptions ?? []).map(o => ({ value: o.code, label: `${o.icon} ${o.label}`, icon: o.icon }))}
        />
      </div>
    </div>
  )
}
