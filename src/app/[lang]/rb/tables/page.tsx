import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import TableStatusToggle from '@/components/rb/TableStatusToggle'

export const metadata = { title: 'Sơ Đồ Bàn | Ban Hàng ERP' }

export default async function TablesPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  const today = new Date().toISOString().split('T')[0]
  const nowTime = new Date().toTimeString().slice(0, 8)

  // Lấy tất cả bàn
  const { data: tables } = await supabase
    .from('rb_tabletbl')
    .select('tableid, tablename, capacity, floor, status, note')
    .order('tableid')

  // Lấy reservations hôm nay (confirmed) để biết bàn nào đang có khách
  const { data: activeRes } = await supabase
    .from('rb_reservationtbl')
    .select('id, guestname, partysize, restime, tableid')
    .eq('resdate', today)
    .eq('status', 'confirmed')
    .not('tableid', 'is', null)

  // Map bàn → reservation hiện tại
  const tableResMap: Record<string, typeof activeRes[0]> = {}
  activeRes?.forEach(r => {
    if (r.tableid) tableResMap[r.tableid] = r
  })

  // Group theo floor / khu vực
  const floors = [...new Set(tables?.map(t => t.floor) ?? [])]

  const statusConfig = {
    available: { label: 'Trống', color: 'green', icon: '🟢' },
    occupied:  { label: 'Có khách', color: 'red', icon: '🔴' },
    reserved:  { label: 'Đã đặt', color: 'amber', icon: '🟡' },
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <Navbar dict={dict} userEmail={user.email} />
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-tight">
          <Link href={`/${lang}/dashboard`} className="hover:text-amber-500 transition-colors">Dashboard</Link>
          <span className="text-gray-700">›</span>
          <Link href={`/${lang}/rb`} className="hover:text-amber-500 transition-colors">Nhà hàng</Link>
          <span className="text-gray-700">›</span>
          <span>Sơ đồ bàn</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-black tracking-tight">🪑 Sơ Đồ Bàn</h1>
          <div className="flex gap-4 items-center flex-wrap">
            {Object.entries(statusConfig).map(([k, v]) => (
              <div key={k} className="flex items-center gap-2 text-xs font-bold text-gray-400">
                <span>{v.icon}</span> {v.label}
              </div>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(statusConfig).map(([k, v]) => {
            const count = tables?.filter(t => t.status === k).length ?? 0
            return (
              <div key={k} className="bg-card border border-border-custom rounded-2xl p-4 flex items-center gap-4">
                <span className="text-2xl">{v.icon}</span>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-tight">{v.label}</p>
                  <p className={`text-2xl font-black ${
                    v.color === 'green' ? 'text-green-400' :
                    v.color === 'red' ? 'text-red-400' : 'text-amber-400'
                  }`}>{count} bàn</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Floor sections */}
        {floors.map(floor => {
          const floorTables = tables?.filter(t => t.floor === floor) ?? []
          return (
            <div key={floor} className="bg-card border border-border-custom rounded-3xl overflow-hidden">
              <div className="px-6 py-4 border-b border-border-custom bg-white/5 flex items-center justify-between">
                <p className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                  <span className="text-amber-400">📍</span> {floor}
                </p>
                <span className="text-xs text-gray-600 font-bold">{floorTables.length} bàn</span>
              </div>
              <div className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {floorTables.map(table => {
                  const status = table.status as keyof typeof statusConfig
                  const cfg = statusConfig[status] ?? statusConfig.available
                  const res = tableResMap[table.tableid]
                  return (
                    <div
                      key={table.tableid}
                      className={`relative rounded-2xl border p-5 flex flex-col items-center text-center transition-all hover:scale-[1.02] ${
                        status === 'available' ? 'border-green-500/20 bg-green-500/5 hover:border-green-500/30' :
                        status === 'occupied'  ? 'border-red-500/20 bg-red-500/5 hover:border-red-500/30' :
                        'border-amber-500/20 bg-amber-500/5 hover:border-amber-500/30'
                      }`}
                    >
                      {/* Status dot */}
                      <span className="absolute top-3 right-3 text-base">{cfg.icon}</span>

                      {/* Table name */}
                      <p className="font-black text-white text-sm mb-1">{table.tablename}</p>
                      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-3">
                        👥 {table.capacity} người
                      </p>

                      {/* Reservation info if occupied/reserved */}
                      {res && (
                        <div className="w-full p-2 rounded-lg bg-white/5 mb-3 text-left">
                          <p className="text-[10px] font-bold text-white truncate">{res.guestname}</p>
                          <p className="text-[10px] text-gray-500">{res.restime?.slice(0,5)} · {res.partysize}người</p>
                        </div>
                      )}

                      {/* Status toggle */}
                      <TableStatusToggle tableId={table.tableid} currentStatus={status} />
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
