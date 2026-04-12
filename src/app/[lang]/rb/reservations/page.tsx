import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { getActiveBranchId } from '@/utils/branch'
import Link from 'next/link'
import ReservationActions from '@/components/rb/ReservationActions'

export const metadata = { title: 'Danh Sách Đặt Bàn | Ban Hàng ERP' }

export default async function ReservationsPage({
  params,
  searchParams,
}: {
  params: { lang: string }
  searchParams: { date?: string; status?: string }
}) {
  const { lang } = await params
  const { date, status } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const branchId = await getActiveBranchId()

  const today = new Date().toISOString().split('T')[0]
  const filterDate = date || today
  const filterStatus = status || 'all'

  let query = supabase
    .from('rb_reservationtbl')
    .select('id, guestname, phone, email, partysize, resdate, restime, note, status, tableid, created_at')
    .eq('branchid', branchId)
    .eq('resdate', filterDate)
    .order('restime', { ascending: true })

  if (filterStatus !== 'all') {
    query = query.eq('status', filterStatus)
  }

  const { data: reservations } = await query

  // Lấy danh sách bàn theo chi nhánh
  const { data: tables } = await supabase
    .from('rb_tabletbl')
    .select('tableid, tablename')
    .eq('branchid', branchId)
    .order('tableid')

  const tableMap: Record<string, string> = {}
  tables?.forEach(t => { tableMap[t.tableid] = t.tablename })

  const statuses = [
    { key: 'all', label: 'Tất cả', color: 'gray' },
    { key: 'pending', label: 'Chờ xác nhận', color: 'amber' },
    { key: 'confirmed', label: 'Đã xác nhận', color: 'green' },
    { key: 'cancelled', label: 'Đã hủy', color: 'red' },
  ]

  return (
    <div className="space-y-6">
      {/* Header + Filters */}

        {/* Header + Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-black tracking-tight">📋 Danh Sách Đặt Bàn</h1>
          <div className="flex gap-3 flex-wrap items-center">
            {/* Date filter */}
            <form className="flex items-center gap-2">
              <input
                type="date"
                name="date"
                defaultValue={filterDate}
                className="bg-white/5 border border-border-custom rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 [color-scheme:dark]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 text-xs font-black rounded-xl uppercase tracking-widest transition-all"
              >
                Lọc
              </button>
            </form>
          </div>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 flex-wrap">
          {statuses.map(s => {
            const isActive = filterStatus === s.key
            return (
              <Link
                key={s.key}
                href={`/${lang}/rb/reservations?date=${filterDate}&status=${s.key}`}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${
                  isActive
                    ? s.color === 'amber' ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' :
                      s.color === 'green' ? 'bg-green-500/15 border-green-500/30 text-green-400' :
                      s.color === 'red' ? 'bg-red-500/15 border-red-500/30 text-red-400' :
                      'bg-white/10 border-white/15 text-white'
                    : 'bg-white/[0.03] border-white/5 text-gray-600 hover:text-gray-400 hover:bg-white/5'
                }`}
              >
                {s.label}
              </Link>
            )
          })}
        </div>

        {/* Table */}
        <div className="bg-card border border-border-custom rounded-3xl overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-border-custom flex items-center justify-between bg-white/5">
            <p className="text-sm font-black uppercase tracking-widest">
              📅 {new Date(filterDate + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <span className="text-xs text-gray-500 font-bold">{reservations?.length ?? 0} đặt bàn</span>
          </div>

          {(!reservations || reservations.length === 0) ? (
            <div className="py-20 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-500 font-bold text-sm">Không có đặt bàn nào</p>
              <Link
                href={`/${lang}/reservation`}
                target="_blank"
                className="inline-block mt-4 px-5 py-2 bg-amber-500/10 text-amber-400 text-xs font-black rounded-xl border border-amber-500/20 hover:bg-amber-500/15 transition-all"
              >
                ↗ Mở trang đặt bàn
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 border-b border-border-custom">
                  <tr>
                    {['Giờ', 'Khách', 'SĐT', 'Email', 'Số người', 'Bàn', 'Ghi chú', 'Trạng thái', ''].map(h => (
                      <th key={h} className="px-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-custom">
                  {reservations.map(res => (
                    <tr key={res.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-4 py-4 font-mono font-black text-amber-400">{res.restime?.slice(0,5)}</td>
                      <td className="px-4 py-4 font-bold whitespace-nowrap">{res.guestname}</td>
                      <td className="px-4 py-4 text-gray-400 text-xs">{res.phone}</td>
                      <td className="px-4 py-4 text-gray-500 text-xs">{res.email || '—'}</td>
                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 text-xs font-bold">
                          👥 {res.partysize}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        {res.tableid
                          ? <span className="px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 font-bold">{tableMap[res.tableid] || res.tableid}</span>
                          : <span className="text-gray-700">Chưa gán</span>
                        }
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-500 max-w-[160px] truncate">{res.note || '—'}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight border ${
                          res.status === 'confirmed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          res.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {res.status === 'confirmed' ? 'Đã xác nhận' : res.status === 'cancelled' ? 'Đã hủy' : 'Chờ'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <ReservationActions reservation={res} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
  )
}
