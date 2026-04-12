import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import BonusPenaltyManager from '@/components/hr/BonusPenaltyManager'

export const metadata = { title: 'Thưởng & Phạt | Ban Hàng ERP' }

export default async function BonusPage({
  params,
  searchParams,
}: {
  params: { lang: string }
  searchParams: { thang?: string; nam?: string }
}) {
  const { lang } = await params
  const { thang: tQ, nam: nQ } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const now = new Date()
  const thang = parseInt(tQ ?? '') || (now.getMonth() + 1)
  const nam = parseInt(nQ ?? '') || now.getFullYear()

  const prevMonth = thang === 1 ? { t: 12, y: nam - 1 } : { t: thang - 1, y: nam }
  const nextMonth = thang === 12 ? { t: 1, y: nam + 1 } : { t: thang + 1, y: nam }

  const [{ data: persons }, { data: thuongphatRows }, { data: presets }] = await Promise.all([
    supabase
      .from('hr_persontbl')
      .select('personid, personname, chucvu')
      .eq('personstatus', 1)
      .order('personname'),
    supabase
      .from('hr_thuongphattbl')
      .select('id, personid, thang, nam, loai, ten, sotien, ghichu')
      .eq('thang', thang)
      .eq('nam', nam)
      .order('personid'),
    supabase
      .from('hr_bonus_presetstbl')
      .select('id, loai, ten')
      .eq('is_active', true)
      .order('loai')
      .order('sort_order'),
  ])

  const thuongPresets = (presets ?? []).filter(p => p.loai === 'thuong').map(p => p.ten)
  const phatPresets = (presets ?? []).filter(p => p.loai === 'phat').map(p => p.ten)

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
          <span className="text-foreground">Thưởng & Phạt</span>
        </div>

        {/* Header + Month nav */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">🏆 Bảng Thưởng & Phạt</h1>
            <div className="flex items-center gap-3 mt-2">
              <Link href={`/${lang}/hr/payroll/bonus?thang=${prevMonth.t}&nam=${prevMonth.y}`}
                className="text-gray-500 hover:text-white transition-colors px-1">‹</Link>
              <span className="font-black text-white">Tháng {thang}/{nam}</span>
              <Link href={`/${lang}/hr/payroll/bonus?thang=${nextMonth.t}&nam=${nextMonth.y}`}
                className="text-gray-500 hover:text-white transition-colors px-1">›</Link>
            </div>
          </div>
          <Link href={`/${lang}/hr/payroll`}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-border-custom text-gray-400 text-xs font-black rounded-xl uppercase tracking-widest transition-all self-start">
            ← Bảng lương
          </Link>
        </div>

        <div className="p-4 rounded-2xl border border-green-500/15 bg-green-500/5 text-xs text-gray-400 flex items-start gap-3">
          <span className="text-green-400">ℹ️</span>
          <span>
            Thưởng và phạt được <strong className="text-white">tự động tổng hợp</strong> vào cột tương ứng khi nhấn{' '}
            <strong className="text-green-400">&quot;Tạo bảng lương tháng&quot;</strong>. Phạt sẽ vào cột &quot;Khấu trừ khác&quot;.
          </span>
        </div>

        <BonusPenaltyManager
          persons={persons ?? []}
          rows={(thuongphatRows ?? []).map(r => ({ ...r, sotien: Number(r.sotien), loai: r.loai as 'thuong' | 'phat' }))}
          thang={thang}
          nam={nam}
          thuongPresets={thuongPresets}
          phatPresets={phatPresets}
        />
      </div>
    </div>
  )
}
