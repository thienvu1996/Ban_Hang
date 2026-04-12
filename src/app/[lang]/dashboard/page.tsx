import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { getActiveBranchId } from '@/utils/branch'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const metadata = {
  title: 'Dashboard | Ban Hàng Restaurant',
  description: 'Tổng quan hệ thống quản trị nhà hàng',
}

interface StatCard { label: string; value: string | number; icon: React.ReactNode; color: string; href: string; sub?: string }

export default async function DashboardPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const d = dict.dashboard
  const c = dict.common
  const branchId = await getActiveBranchId()

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Fetch stats in parallel filtered by branch
  const [
    { count: empCount },
    { count: docCount },
    { count: taskCount },
    { data: recentDocs },
    { data: recentEmps },
  ] = await Promise.all([
    supabase.from('hr_persontbl').select('*', { count: 'exact', head: true }).eq('branchid', branchId),
    supabase.from('dms_documenttbl').select('*', { count: 'exact', head: true }).eq('is_deleted', false), // DMS is global usually, or we can add branchid later
    supabase.from('dms_tasktbl').select('*', { count: 'exact', head: true }).not('status', 'eq', 'completed'),
    supabase.from('dms_documenttbl').select('id,name,type,status_id,created_at').eq('is_deleted', false).order('created_at', { ascending: false }).limit(5),
    supabase.from('hr_persontbl').select('personid,personname,phongban,personstatus,avatar_url').eq('branchid', branchId).order('personid', { ascending: false }).limit(5),
  ])

  const stats: StatCard[] = [
    { label: d.stats.employees, value: empCount ?? 0, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, color: 'from-blue-500/10 to-blue-600/5 border-blue-500/20', href: `/${lang}/hr/employees`, sub: d.stats.working },
    { label: d.stats.documents, value: docCount ?? 0, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M20 10V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V10Z"/><path d="M12 2v8l3-3 3 3V2"/></svg>, color: 'from-amber-500/10 to-amber-600/5 border-amber-500/20', href: `/${lang}/dms`, sub: d.stats.undeleted },
    { label: d.stats.tasks, value: taskCount ?? 0, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>, color: 'from-green-500/10 to-green-600/5 border-green-500/20', href: `/${lang}/dms`, sub: d.stats.pending },
    { label: d.stats.user, value: user.email?.split('@')[0] ?? 'Admin', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>, color: 'from-purple-500/10 to-purple-600/5 border-purple-500/20', href: '#', sub: user.email ?? '' },
  ]

  const modules = [
    { name: dict.dashboard.modules_list.hr.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, desc: dict.dashboard.modules_list.hr.desc, href: `/${lang}/hr/employees`, color: 'hover:border-blue-500/40 hover:bg-blue-500/5' },
    { name: dict.dashboard.modules_list.dms.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>, desc: dict.dashboard.modules_list.dms.desc, href: `/${lang}/dms`, color: 'hover:border-amber-500/40 hover:bg-amber-500/5' },
    { name: dict.dashboard.modules_list.items.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-500"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>, desc: dict.dashboard.modules_list.items.desc, href: `/${lang}/items`, color: 'hover:border-cyan-500/40 hover:bg-cyan-500/5' },
    { name: dict.dashboard.modules_list.ar.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1Z"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>, desc: dict.dashboard.modules_list.ar.desc, href: `/${lang}/ar`, color: 'hover:border-rose-500/40 hover:bg-rose-500/5' },
    { name: dict.dashboard.modules_list.ap.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>, desc: dict.dashboard.modules_list.ap.desc, href: `/${lang}/ap`, color: 'hover:border-orange-500/40 hover:bg-orange-500/5' },
    { name: dict.dashboard.modules_list.inv.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M3 8h18"/><path d="M3 12h18"/><path d="M3 16h18"/><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2"/><path d="M2 16v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2"/></svg>, desc: dict.dashboard.modules_list.inv.desc, href: `/${lang}/inv`, color: 'hover:border-emerald-500/40 hover:bg-emerald-500/5' },
    { name: dict.dashboard.modules_list.payroll.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>, desc: dict.dashboard.modules_list.payroll.desc, href: `/${lang}/hr/payroll`, color: 'hover:border-green-500/40 hover:bg-green-500/5' },
    { name: dict.dashboard.modules_list.profile.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>, desc: dict.dashboard.modules_list.profile.desc, href: `/${lang}/profile`, color: 'hover:border-purple-500/40 hover:bg-purple-500/5' },
    { name: dict.dashboard.modules_list.rb.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><path d="M3 7h18"/><path d="M3 12h18"/><path d="M3 17h18"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="12" r="1"/><circle cx="7" cy="17" r="1"/></svg>, desc: dict.dashboard.modules_list.rb.desc, href: `/${lang}/rb`, color: 'hover:border-orange-500/40 hover:bg-orange-500/5' },
    { name: dict.dashboard.modules_list.store.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></svg>, desc: dict.dashboard.modules_list.store.desc, href: `/${lang}/store`, color: 'hover:border-orange-500/40 hover:bg-orange-500/5' },
    { name: dict.dashboard.modules_list.restaurant.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>, desc: dict.dashboard.modules_list.restaurant.desc, href: `/${lang}/restaurant`, color: 'hover:border-amber-500/40 hover:bg-amber-500/5' },
    { name: dict.dashboard.modules_list.reservation.name, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M10 16l2 2 4-4"/></svg>, desc: dict.dashboard.modules_list.reservation.desc, href: `/${lang}/reservation`, color: 'hover:border-green-500/40 hover:bg-green-500/5' },
  ]

  return (
    <div className="space-y-10">

        {/* Welcome */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {d.welcome} <span className="text-blue-400">{user.email?.split('@')[0]}</span> 👋
          </h1>
          <p className="text-gray-400 mt-1">{d.subtitle} · {new Date().toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(s => (
            <Link key={s.label} href={s.href} prefetch={false}
              className={`relative overflow-hidden p-5 rounded-2xl bg-card border border-border-custom backdrop-blur-sm transition-all hover:scale-[1.02] active:scale-[0.98] ${s.color}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{s.label}</p>
                  <p className="text-3xl font-bold mt-2 tracking-tight">{s.value}</p>
                  {s.sub && <p className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[120px]">{s.sub}</p>}
                </div>
                <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                   {s.icon}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Modules Grid */}
        <div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
             {d.modules}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {modules.map(m => (
              <Link key={m.name} href={m.href} prefetch={false}
                className={`p-6 rounded-2xl border border-border-custom bg-card transition-all hover:scale-[1.02] active:scale-[0.98] group ${m.color}`}
              >
                <div className="mb-4 p-3 bg-white/5 rounded-2xl w-fit group-hover:scale-110 transition-transform">
                   {m.icon}
                </div>
                <h3 className="font-bold text-sm text-foreground">{m.name}</h3>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{m.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Documents */}
          <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
                <h3 className="font-bold text-sm">{d.recent_docs}</h3>
              </div>
              <Link href={`/${lang}/dms`} className="text-xs text-blue-500 hover:underline">{c.view_all}</Link>
            </div>
            <div className="divide-y divide-white/5">
              {recentDocs?.length ? recentDocs.map(doc => (
                <div key={doc.id} className="px-5 py-4 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                  <div className="p-2 bg-white/5 rounded-lg text-gray-400 group-hover:text-amber-500 transition-colors">
                    {doc.type === 'folder' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-[11px] text-gray-500 mt-1">{doc.created_at ? new Date(doc.created_at).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US') : '—'}</p>
                  </div>
                  {doc.status_id && (
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border border-white/10 text-gray-500">
                      {doc.status_id}
                    </span>
                  )}
                </div>
              )) : (
                <div className="px-5 py-12 text-center text-gray-500 text-sm">{c.no_data}</div>
              )}
            </div>
          </div>

          {/* Recent Employees */}
          <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <h3 className="font-bold text-sm">{d.recent_employees}</h3>
              </div>
              <Link href={`/${lang}/hr/employees`} className="text-xs text-blue-500 hover:underline">{c.view_all}</Link>
            </div>
            <div className="divide-y divide-white/5">
              {recentEmps?.length ? recentEmps.map(emp => (
                <div key={emp.personid} className="px-5 py-4 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-[0.5px] shadow-sm overflow-hidden">
                    <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-[10px] font-black group-hover:scale-110 transition-transform overflow-hidden">
                      {emp.avatar_url ? (
                        <img src={emp.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-foreground/80 uppercase">
                          {(emp.personname ?? 'N')?.charAt(0)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{emp.personname}</p>
                    <p className="text-[11px] text-gray-500 mt-1">{emp.phongban ?? '—'}</p>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full flex-shrink-0 ${
                    emp.personstatus === 1 ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-gray-500/10 text-gray-400 border border-border-custom'
                  }`}>
                    {emp.personstatus === 1 ? 'Đang làm' : 'Nghỉ'}
                  </span>
                </div>
              )) : (
                <div className="px-5 py-12 text-center text-gray-500 text-sm">Chưa có nhân viên</div>
              )}
            </div>
          </div>
        </div>

      </div>
  )
}
