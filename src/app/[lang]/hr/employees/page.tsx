import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import EmployeeSearchBar from '@/components/hr/EmployeeSearchBar'
import Pagination from '@/components/common/Pagination'

export const metadata = { title: 'Quản lý Nhân sự | Ban Hàng Restaurant' }

export default async function EmployeesPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string; phongban?: string; status?: string; page?: string }>;
}) {
  const { lang } = await params
  const { q, phongban, status, page: pageStr } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const page = parseInt(pageStr || '1')
  const pageSize = 10

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // 1. Fetch Stats & Depts for filters (Full dataset)
  const { data: statsData } = await supabase
    .from('hr_persontbl')
    .select('personstatus, phongban')

  const totalAllCount = statsData?.length || 0
  const totalActive = statsData?.filter(e => e.personstatus === 1).length || 0
  const totalInactive = totalAllCount - totalActive
  const depts = [...new Set(statsData?.map(e => e.phongban).filter(Boolean))] as string[]

  // 2. Fetch Filtered Employees with Pagination
  let query = supabase
    .from('hr_persontbl')
    .select('*', { count: 'exact' })

  if (q) {
    query = query.or(`personname.ilike.%${q}%,personid.ilike.%${q}%,dienthoai.ilike.%${q}%`)
  }
  if (phongban && phongban !== 'all') {
    query = query.eq('phongban', phongban)
  }
  if (status && status !== 'all') {
    query = query.eq('personstatus', parseInt(status))
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  const { data: employees, count: totalFilteredCount } = await query
    .order('personid', { ascending: true })
    .range(from, to)

  const filtered = employees ?? []
  const totalPages = Math.ceil((totalFilteredCount || 0) / pageSize)

  const stats = [
    { label: 'Tổng nhân viên', value: totalAllCount,     color: 'blue',    icon: '👥' },
    { label: 'Đang làm việc',  value: totalActive,      color: 'emerald', icon: '✅' },
    { label: 'Đã nghỉ việc',   value: totalInactive,    color: 'red',     icon: '🚪' },
    { label: 'Phòng ban',      value: depts.length,     color: 'amber',   icon: '🏢' },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-10 py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">👨‍💼 Quản lý Nhân sự</h1>
          <p className="text-muted-foreground text-sm font-medium mt-1">Quản lý thông tin và hồ sơ nhân viên toàn hệ thống.</p>
        </div>
        <Link
          href={`/${lang}/hr/employees/new`}
          className="bg-primary hover:bg-primary/90 text-white px-8 py-3.5 rounded-2xl transition-all shadow-xl shadow-primary/20 active:scale-95 text-xs font-black uppercase tracking-widest flex items-center gap-3"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" x2="19" y1="8" y2="14" /><line x1="22" x2="16" y1="11" y2="11" /></svg>
          Thêm nhân viên mới
        </Link>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(s => (
          <div key={s.label} className="bg-card border border-border-custom rounded-[28px] p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full -mr-12 -mt-12 group-hover:scale-110"></div>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{s.icon}</span>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{s.label}</p>
            </div>
            <p className={`text-4xl font-black tracking-tight ${
              s.color === 'blue'    ? 'text-primary'    :
              s.color === 'emerald' ? 'text-emerald-500' :
              s.color === 'red'     ? 'text-red-500'     : 'text-amber-500'
            }`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <EmployeeSearchBar lang={lang} depts={depts} defaultQ={q} defaultPhongban={phongban} defaultStatus={status} />

        <div className="flex items-center justify-between px-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            {lang === 'vi' ? 'Hiển thị' : 'Showing'} <span className="text-foreground">{filtered.length}</span> / {totalFilteredCount} {lang === 'vi' ? 'kết quả' : 'results'}
            <span className="mx-2 text-border-custom">|</span>
            {lang === 'vi' ? 'Tổng số' : 'Total'}: {totalAllCount}
          </p>
        </div>

        <div className="bg-card border border-border-custom rounded-[32px] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/50 border-b border-border-custom">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Mã NV</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Họ và tên</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Thông tin</th>
                  <th className="hidden lg:table-cell px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Liên hệ</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Trạng thái</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom text-foreground">
                {filtered.length > 0 ? (
                  filtered.map(emp => (
                    <tr key={emp.personid} className="hover:bg-muted/30 transition-all group">
                      <td className="px-8 py-5">
                        <span className="text-xs font-black font-mono text-primary px-2 py-1 bg-primary/5 border border-primary/10 rounded-lg">
                          {emp.personid}
                        </span>
                      </td>
                      <td className="px-8 py-5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center text-primary text-xs font-black uppercase group-hover:scale-110">
                          {emp.personname?.charAt(0)}
                        </div>
                        <span className="font-bold text-sm tracking-tight">{emp.personname}</span>
                      </td>
                      <td className="px-8 py-5">
                         <div className="text-xs font-bold text-foreground">{emp.chucvu}</div>
                         <div className="text-[10px] font-bold text-muted-foreground uppercase mt-0.5 tracking-wider">{emp.phongban || '—'}</div>
                      </td>
                      <td className="hidden lg:table-cell px-8 py-5">
                        <div className="text-xs font-medium text-muted-foreground font-mono">{emp.dienthoai || '—'}</div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[9px] uppercase font-black tracking-widest border ${
                          emp.personstatus === 1
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                            : 'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}>
                          {emp.personstatus === 1 ? 'Working' : 'Resigned'}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Link
                          href={`/${lang}/hr/employees/${emp.personid}`}
                          className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-muted text-muted-foreground hover:bg-primary hover:text-white transition-all shadow-sm group/btn"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover/btn:scale-110"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-8 py-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-3xl opacity-50">🔍</div>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60">Không tìm thấy dữ liệu phù hợp</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination totalPages={totalPages} currentPage={page} />
        </div>
      </div>
    </div>
  )
}
