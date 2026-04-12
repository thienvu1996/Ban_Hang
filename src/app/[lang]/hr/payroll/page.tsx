import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Link from 'next/link'
import PayrollTable from '@/components/hr/PayrollTable'
import CreatePayrollButton from '@/components/hr/CreatePayrollButton'

export const metadata = { title: 'Bảng Lương | Ban Hàng Restaurant' }

export default async function PayrollPage({
  params,
  searchParams,
}: {
  params: { lang: string }
  searchParams: { thang?: string; nam?: string }
}) {
  const { lang } = await params
  const { thang: thangQ, nam: namQ } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const now = new Date()
  const thang = parseInt(thangQ ?? '') || (now.getMonth() + 1)
  const nam = parseInt(namQ ?? '') || now.getFullYear()

  // Lấy bảng lương tháng này
  const { data: payrollRows } = await supabase
    .from('hr_payrolltbl')
    .select(`
      id, personid, thang, nam,
      luongcoban, phucap, thuong,
      bhxh_nld, bhyt_nld, bhtn_nld,
      thue_tncn, khautru_khac, thucnhan,
      status, note
    `)
    .eq('thang', thang)
    .eq('nam', nam)
    .order('personid')

  // Join với hr_persontbl để lấy tên
  const personIds = (payrollRows ?? []).map(r => r.personid)
  const { data: persons } = await supabase
    .from('hr_persontbl')
    .select('personid, personname, chucvu, phongban')
    .in('personid', personIds.length > 0 ? personIds : ['__none__'])

  const personMap: Record<string, { personname: string; chucvu: string | null; phongban: string | null }> = {}
  persons?.forEach(p => { personMap[p.personid] = p })

  const rows = (payrollRows ?? []).map(r => ({
    ...r,
    personname: personMap[r.personid]?.personname ?? r.personid,
    chucvu: personMap[r.personid]?.chucvu ?? null,
    phongban: personMap[r.personid]?.phongban ?? null,
    luongcoban: Number(r.luongcoban),
    phucap: Number(r.phucap),
    thuong: Number(r.thuong),
    bhxh_nld: Number(r.bhxh_nld),
    bhyt_nld: Number(r.bhyt_nld),
    bhtn_nld: Number(r.bhtn_nld),
    thue_tncn: Number(r.thue_tncn),
    khautru_khac: Number(r.khautru_khac),
    thucnhan: Number(r.thucnhan),
  }))

  // Summary stats
  const totalNet = rows.reduce((s, r) => s + r.thucnhan, 0)
  const totalGross = rows.reduce((s, r) => s + r.luongcoban + r.phucap + r.thuong, 0)
  const totalBH = rows.reduce((s, r) => s + r.bhxh_nld + r.bhyt_nld + r.bhtn_nld, 0)
  const totalThue = rows.reduce((s, r) => s + r.thue_tncn, 0)
  const countPaid = rows.filter(r => r.status === 'paid').length
  const countConfirmed = rows.filter(r => r.status === 'confirmed').length
  const countDraft = rows.filter(r => r.status === 'draft').length

  // Tháng để điều hướng
  const prevMonth = thang === 1 ? { t: 12, y: nam - 1 } : { t: thang - 1, y: nam }
  const nextMonth = thang === 12 ? { t: 1, y: nam + 1 } : { t: thang + 1, y: nam }

  return (
    <div className="space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-tight">
          <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors">Dashboard</Link>
          <span className="text-gray-700">›</span>
          <span className="text-foreground">Bảng lương</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">💰 Bảng Lương Nhân Viên</h1>
            {/* Month nav */}
            <div className="flex items-center gap-3 mt-2">
              <Link
                href={`/${lang}/hr/payroll?thang=${prevMonth.t}&nam=${prevMonth.y}`}
                className="text-gray-500 hover:text-white transition-colors p-1"
              >
                ‹
              </Link>
              <span className="font-black text-lg text-white">
                Tháng {thang}/{nam}
              </span>
              <Link
                href={`/${lang}/hr/payroll?thang=${nextMonth.t}&nam=${nextMonth.y}`}
                className="text-gray-500 hover:text-white transition-colors p-1"
              >
                ›
              </Link>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap items-center">
            <Link
              href={`/${lang}/hr/payroll/allowances`}
              className="px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              💼 Phụ cấp
            </Link>
            <Link
              href={`/${lang}/hr/payroll/bonus?thang=${thang}&nam=${nam}`}
              className="px-4 py-2.5 bg-green-500/10 hover:bg-green-500/15 border border-green-500/15 text-green-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              🏆 Thưởng / Phạt
            </Link>
            <Link
              href={`/${lang}/hr/payroll/config`}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-border-custom text-gray-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              ⚙️ Cấu hình tỷ lệ
            </Link>
            <CreatePayrollButton thang={thang} nam={nam} />
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Tổng nhân viên', value: rows.length + ' người', icon: '👥', color: 'blue' },
            { label: 'Tổng thực nhận', value: totalNet > 0 ? (totalNet / 1_000_000).toFixed(1) + 'M ₫' : '—', icon: '💵', color: 'emerald' },
            { label: 'BHXH/BH/BT', value: totalBH > 0 ? (totalBH / 1_000_000).toFixed(1) + 'M ₫' : '—', icon: '🏥', color: 'purple' },
            {
              label: 'Trạng thái',
              value: rows.length === 0 ? 'Chưa tạo' : `${countPaid}✓ ${countConfirmed}• ${countDraft}⏳`,
              icon: '📊',
              color: 'amber',
            },
          ].map(card => (
            <div key={card.label} className="bg-card border border-border-custom rounded-3xl p-5 shadow-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{card.icon}</span>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-tight">{card.label}</p>
              </div>
              <p className={`text-xl font-black tracking-tight ${
                card.color === 'blue' ? 'text-blue-400' :
                card.color === 'emerald' ? 'text-emerald-400' :
                card.color === 'purple' ? 'text-purple-400' : 'text-amber-400'
              }`}>{card.value}</p>
            </div>
          ))}
        </div>

        {/* Bảo hiểm note */}
        <div className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] flex flex-wrap gap-6 text-xs font-bold">
          <span className="text-gray-600 uppercase tracking-widest">Tự động tính:</span>
          <span className="text-red-400">BHXH NLĐ <span className="text-white">8%</span></span>
          <span className="text-red-400">BHYT NLĐ <span className="text-white">1.5%</span></span>
          <span className="text-red-400">BHTN NLĐ <span className="text-white">1%</span></span>
          <span className="text-orange-400">Thuế TNCN <span className="text-white">lũy tiến</span></span>
          <span className="text-gray-600 ml-auto">Ô màu xám = click để sửa ✎</span>
        </div>

        {/* Table or empty */}
        {rows.length === 0 ? (
          <div className="bg-card border border-border-custom rounded-3xl py-20 text-center">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-400 font-bold text-base mb-2">Chưa có bảng lương tháng {thang}/{nam}</p>
            <p className="text-gray-600 text-sm">
              {/* Hướng dẫn tùy trường hợp */}
              Nhấn nút <strong className="text-blue-400">"Tạo bảng lương tháng {thang}/{nam}"</strong> ở góc trên phải để tự động tạo.
            </p>
          </div>
        ) : (
          <PayrollTable rows={rows} thang={thang} nam={nam} />
        )}

        {/* Info */}
        <div className="p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 flex items-start gap-3">
          <span className="text-blue-400 mt-0.5">ℹ️</span>
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wide">Lưu ý</p>
            <p className="text-xs text-gray-400 mt-1">
              Lương cơ bản được lấy từ hồ sơ nhân viên. Để thay đổi lương CB, vào{' '}
              <Link href={`/${lang}/hr/employees`} className="text-blue-400 underline">Quản lý nhân sự</Link>{' '}
              → Chỉnh sửa → Tab Tài chính.
            </p>
          </div>
        </div>
      </div>
  )
}
