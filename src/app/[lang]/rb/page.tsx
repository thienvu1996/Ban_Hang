import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Link from 'next/link'

export const metadata = { title: 'Quản Lý Nhà Hàng | Ban Hàng Restaurant' }

export default async function RBDashboardPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const today = new Date().toISOString().split('T')[0]

  // Stats hôm nay
  const { data: todayRes } = await supabase
    .from('rb_reservationtbl')
    .select('id, guestname, phone, partysize, restime, status, tableid')
    .eq('resdate', today)
    .order('restime', { ascending: true })

  const pending   = todayRes?.filter(r => r.status === 'pending') ?? []
  const confirmed = todayRes?.filter(r => r.status === 'confirmed') ?? []
  const cancelled = todayRes?.filter(r => r.status === 'cancelled') ?? []

  const totalGuests = (todayRes ?? [])
    .filter(r => r.status !== 'cancelled')
    .reduce((s, r) => s + (r.partysize || 0), 0)

  const stats = [
    { label: 'Chờ xác nhận', value: pending.length, color: 'amber', icon: '⏳' },
    { label: 'Đã xác nhận', value: confirmed.length, color: 'green', icon: '✅' },
    { label: 'Đã hủy', value: cancelled.length, color: 'red', icon: '❌' },
    { label: 'Khách hôm nay', value: totalGuests + ' người', color: 'blue', icon: '👥' },
  ]

  // Timeline theo giờ
  const timelineHours = ['07', '08', '09', '10', '11', '12', '13', '14', '17', '18', '19', '20', '21']
  const currentHour = new Date().getHours().toString().padStart(2, '0')

  return (
    <div className="space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-tight">
          <Link href={`/${lang}/dashboard`} className="hover:text-amber-500 transition-colors">Dashboard</Link>
          <span className="text-gray-700">›</span>
          <span className="text-foreground">Quản lý nhà hàng</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xl shadow-lg shadow-amber-500/20">🍽️</span>
              Quản Lý Nhà Hàng
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Hôm nay — {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Link
              href={`/${lang}/rb/reservations`}
              className="px-5 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              📋 Đặt bàn
            </Link>
            <Link
              href={`/${lang}/rb/tables`}
              className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-border-custom text-gray-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              🪑 Sơ đồ bàn
            </Link>
            <Link
              href={`/${lang}/reservation`}
              target="_blank"
              className="px-5 py-2.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 font-bold rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              ↗ Trang đặt bàn
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(s => (
            <div key={s.label} className="bg-card border border-border-custom rounded-3xl p-5 shadow-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{s.icon}</span>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-tight">{s.label}</p>
              </div>
              <p className={`text-3xl font-black tracking-tight ${
                s.color === 'amber' ? 'text-amber-400' :
                s.color === 'green' ? 'text-green-400' :
                s.color === 'red' ? 'text-red-400' : 'text-blue-400'
              }`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2 bg-card border border-border-custom rounded-3xl p-6">
            <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Timeline hôm nay
            </p>
            <div className="space-y-1">
              {timelineHours.map(hour => {
                const hourRes = (todayRes ?? []).filter(r =>
                  r.restime && r.restime.startsWith(hour + ':')
                )
                const isCurrent = currentHour === hour
                return (
                  <div key={hour} className={`flex items-start gap-4 py-2 px-3 rounded-xl transition-colors ${isCurrent ? 'bg-amber-500/10 border border-amber-500/15' : ''}`}>
                    <span className={`text-xs font-mono font-black w-10 flex-shrink-0 mt-1 ${isCurrent ? 'text-amber-400' : 'text-gray-600'}`}>{hour}:00</span>
                    <div className="flex-1 min-w-0">
                      {hourRes.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {hourRes.map(r => (
                            <span
                              key={r.id}
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                                r.status === 'confirmed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                r.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/20 line-through' :
                                'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}
                            >
                              <span>{r.status === 'confirmed' ? '✓' : r.status === 'cancelled' ? '✗' : '·'}</span>
                              {r.guestname} ({r.partysize}người)
                              {r.tableid && <span className="opacity-60">· {r.tableid}</span>}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-800 text-xs">—</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Pending list */}
          <div className="bg-card border border-border-custom rounded-3xl p-6">
            <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Chờ xác nhận ({pending.length})
            </p>
            {pending.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-3xl mb-2">✅</p>
                <p className="text-gray-600 text-sm font-bold">Tất cả đã được xác nhận</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.slice(0, 8).map(r => (
                  <div key={r.id} className="p-4 rounded-2xl border border-amber-500/10 bg-amber-500/5 hover:border-amber-500/25 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-bold text-sm text-white truncate">{r.guestname}</p>
                      <span className="text-xs text-amber-400 font-mono font-black ml-2 flex-shrink-0">{r.restime?.slice(0,5)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>📞 {r.phone}</span>
                      <span>👥 {r.partysize} người</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Link
                        href={`/${lang}/rb/reservations`}
                        className="flex-1 text-center py-1.5 rounded-lg bg-green-500/10 text-green-400 text-[10px] font-black uppercase tracking-widest hover:bg-green-500/20 transition-colors border border-green-500/15"
                      >
                        Xử lý
                      </Link>
                    </div>
                  </div>
                ))}
                {pending.length > 8 && (
                  <Link href={`/${lang}/rb/reservations`} className="block text-center text-xs text-amber-400 hover:text-amber-300 font-bold py-2">
                    Xem thêm {pending.length - 8} đặt bàn →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
  )
}
