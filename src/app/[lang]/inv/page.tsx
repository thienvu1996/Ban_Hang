import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'

export const metadata = { title: 'Tồn kho (INV) | Ban Hàng Restaurant' }

export default async function InventoryPage({ params, searchParams }: {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ warehouse?: string; category?: string; search?: string }>
}) {
  const { lang } = await params
  const { warehouse, category, search } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const d = dict.inv
  const c = dict.common

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy tất cả items (hàng hoá)
  const { data: items } = await supabase
    .from('cf_itemtbl')
    .select('itemid, itemname, unit, categoryid, isservice')
    .eq('isdisable', false)

  // Nhập từ mua hàng (AP)
  const { data: apInputs } = await supabase
    .from('ap_purchasedetailtbl')
    .select('itemid, quantity, storehouseid')

  // Xuất từ bán hàng (AR)
  const { data: arOutputs } = await supabase
    .from('ar_invoicedetailtbl')
    .select('itemid, quantity, storehouseid')

  // Nhập kho nội bộ (IV_Input)
  const { data: ivInputs } = await supabase
    .from('iv_inputdetailtbl')
    .select('itemid, quantity, storehouseid')

  // Xuất kho nội bộ (IV_Output)
  const { data: ivOutputs } = await supabase
    .from('iv_outputdetailtbl')
    .select('itemid, quantity, storehouseid')

  // Lấy danh mục
  const { data: categories } = await supabase
    .from('cf_categorytbl')
    .select('categoryid, categoryname')

  const categoryMap: Record<string, string> = {}
  categories?.forEach(c => { categoryMap[c.categoryid] = c.categoryname })

  // Tính tồn kho cho mỗi item * warehouse
  type StockKey = string // `${itemId}|${warehouseId}`
  const stockMap: Record<StockKey, number> = {}

  const addStock = (itemid: string | null, qty: number | null, wh: string | null, sign: 1 | -1) => {
    if (!itemid) return
    const key = `${itemid}|${wh ?? 'ALL'}`
    stockMap[key] = (stockMap[key] ?? 0) + (qty ?? 0) * sign
  }

  apInputs?.forEach(r => addStock(r.itemid, Number(r.quantity), r.storehouseid, 1))
  ivInputs?.forEach(r => addStock(r.itemid, Number(r.quantity), r.storehouseid, 1))
  arOutputs?.forEach(r => addStock(r.itemid, Number(r.quantity), r.storehouseid, -1))
  ivOutputs?.forEach(r => addStock(r.itemid, Number(r.quantity), r.storehouseid, -1))

  // Gom tồn kho theo item (tổng tất cả kho)
  const itemStockTotal: Record<string, number> = {}
  Object.entries(stockMap).forEach(([key, qty]) => {
    const [itemId] = key.split('|')
    itemStockTotal[itemId] = (itemStockTotal[itemId] ?? 0) + qty
  })

  // Danh sách kho duy nhất
  const warehouses = [...new Set([
    ...(apInputs?.map(r => r.storehouseid).filter(Boolean) ?? []),
    ...(ivInputs?.map(r => r.storehouseid).filter(Boolean) ?? []),
  ])] as string[]

  // Filter
  let filtered = items?.filter(item => !item.isservice) ?? []
  if (search) filtered = filtered.filter(i => i.itemname?.toLowerCase().includes(search.toLowerCase()) || i.itemid.toLowerCase().includes(search.toLowerCase()))
  if (category) filtered = filtered.filter(i => i.categoryid === category)

  const formatQty = (n: number) => {
    if (n === 0) return <span className="text-gray-500">0</span>
    if (n < 0) return <span className="text-red-500 font-bold">{n.toLocaleString('vi-VN')}</span>
    return <span className="text-emerald-500 font-medium">{n.toLocaleString('vi-VN')}</span>
  }

  const apMap: Record<string, number> = {}
  apInputs?.forEach(r => { if (r.itemid) apMap[r.itemid] = (apMap[r.itemid] ?? 0) + Number(r.quantity) })
  const ivInMap: Record<string, number> = {}
  ivInputs?.forEach(r => { if (r.itemid) ivInMap[r.itemid] = (ivInMap[r.itemid] ?? 0) + Number(r.quantity) })
  const arMap: Record<string, number> = {}
  arOutputs?.forEach(r => { if (r.itemid) arMap[r.itemid] = (arMap[r.itemid] ?? 0) + Number(r.quantity) })
  const ivOutMap: Record<string, number> = {}
  ivOutputs?.forEach(r => { if (r.itemid) ivOutMap[r.itemid] = (ivOutMap[r.itemid] ?? 0) + Number(r.quantity) })

  const lowStock = filtered.filter(i => (itemStockTotal[i.itemid] ?? 0) < 0).length
  const zeroStock = filtered.filter(i => (itemStockTotal[i.itemid] ?? 0) === 0).length

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
           <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{c.back_dashboard}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <span className="text-gray-400 font-bold uppercase tracking-tight">{d.title}</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{d.title}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{d.subtitle}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: d.stats.total_items, value: filtered.length, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>, color: 'border-blue-500/20' },
            { label: d.stats.negative, value: lowStock, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>, color: 'border-red-500/20' },
            { label: d.stats.zero, value: zeroStock, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>, color: 'border-orange-500/20' },
            { label: d.stats.warehouses, value: warehouses.length || '—', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M3 21h18"/><path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4"/><path d="M5 21V10.85"/><path d="M19 21V10.85"/><path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/></svg>, color: 'border-gray-500/20' },
          ].map(s => (
            <div key={s.label} className={`p-4 rounded-2xl bg-card border border-border-custom transition-all shadow-sm`}>
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{s.label}</p>
                <div className="p-1.5 bg-white/5 rounded-lg border border-white/5">{s.icon}</div>
              </div>
              <p className="text-xl font-bold mt-2 truncate tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <form method="GET" className="flex flex-wrap gap-3 p-4 bg-card/50 border border-border-custom rounded-2xl">
          <div className="relative w-80">
             <input
                name="search"
                defaultValue={search}
                placeholder={d.search_placeholder}
                className="w-full bg-card border border-border-custom rounded-xl px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-3.5 text-gray-500"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <select name="category" defaultValue={category} className="bg-card border border-border-custom rounded-xl px-4 py-2.5 text-sm focus:outline-none min-w-[180px] font-medium">
            <option value="">{d.all_categories}</option>
            {categories?.map(c => (
              <option key={c.categoryid} value={c.categoryid}>{c.categoryname}</option>
            ))}
          </select>
          <button type="submit" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95">{c.filter}</button>
          <Link href={`/${lang}/inv`} className="px-6 py-2.5 bg-card hover:bg-white/5 text-gray-500 text-sm font-bold rounded-xl border border-border-custom transition-all">{c.reset}</Link>
        </form>

        {/* Table */}
        <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.item_id}</th>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.item_name}</th>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.category}</th>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.unit}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-blue-500">{d.fields.ap_in}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-purple-500">{d.fields.iv_in}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-rose-500">{d.fields.ar_out}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-orange-500">{d.fields.iv_out}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-green-500">{d.fields.balance}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-foreground font-medium">
                {filtered.length ? filtered.map(item => {
                  const nhapMua = apMap[item.itemid] ?? 0
                  const nhapKho = ivInMap[item.itemid] ?? 0
                  const xuatBan = arMap[item.itemid] ?? 0
                  const xuatKho = ivOutMap[item.itemid] ?? 0
                  const ton = nhapMua + nhapKho - xuatBan - xuatKho
                  return (
                    <tr key={item.itemid} className={`hover:bg-white/10 transition-colors group ${ton < 0 ? 'bg-red-500/5' : ''}`}>
                      <td className="px-5 py-4 font-mono text-blue-500 text-xs font-bold">{item.itemid}</td>
                      <td className="px-5 py-4 font-bold">{item.itemname}</td>
                      <td className="px-5 py-4 text-gray-500 text-xs font-semibold uppercase">{categoryMap[item.categoryid ?? ''] ?? '—'}</td>
                      <td className="px-5 py-4 text-gray-500 text-xs font-semibold">{item.unit ?? '—'}</td>
                      <td className="px-5 py-4 text-right text-blue-400 font-mono text-xs">{nhapMua ? nhapMua.toLocaleString('vi-VN') : '—'}</td>
                      <td className="px-5 py-4 text-right text-purple-400 font-mono text-xs">{nhapKho ? nhapKho.toLocaleString('vi-VN') : '—'}</td>
                      <td className="px-5 py-4 text-right text-rose-400 font-mono text-xs">{xuatBan ? xuatBan.toLocaleString('vi-VN') : '—'}</td>
                      <td className="px-5 py-4 text-right text-orange-400 font-mono text-xs">{xuatKho ? xuatKho.toLocaleString('vi-VN') : '—'}</td>
                      <td className="px-5 py-4 text-right font-black">{formatQty(ton)}</td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={9} className="px-5 py-24 text-center text-gray-500/40 font-bold uppercase text-xs tracking-widest">
                      <div className="flex flex-col items-center gap-4">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                        <p>{d.no_records}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
              {filtered.length > 0 && (
                <tfoot className="border-t-2 border-white/5 bg-white/5 font-black text-xs">
                  <tr>
                    <td colSpan={4} className="px-5 py-4 uppercase text-gray-500 tracking-widest">{d.total_row}</td>
                    <td className="px-5 py-4 text-right text-blue-400">
                      {Object.values(apMap).reduce((s: any, v: any) => s + v, 0).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-4 text-right text-purple-400">
                      {Object.values(ivInMap).reduce((s: any, v: any) => s + v, 0).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-4 text-right text-rose-400">
                      {Object.values(arMap).reduce((s: any, v: any) => s + v, 0).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-4 text-right text-orange-400">
                      {Object.values(ivOutMap).reduce((s: any, v: any) => s + v, 0).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-4 text-right font-black text-foreground">
                      {filtered.reduce((s: any, i: any) => {
                        const ton = (apMap[i.itemid] ?? 0) + (ivInMap[i.itemid] ?? 0) - (arMap[i.itemid] ?? 0) - (ivOutMap[i.itemid] ?? 0)
                        return s + ton
                      }, 0).toLocaleString('vi-VN')}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-[10px] font-bold uppercase tracking-widest text-gray-500/60 p-4 border border-border-custom rounded-2xl bg-card/30">
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> <span>{d.fields.ap_in}: {d.legend.ap_in}</span></div>
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div> <span>{d.fields.iv_in}: {d.legend.iv_in}</span></div>
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> <span>{d.fields.ar_out}: {d.legend.ar_out}</span></div>
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div> <span>{d.fields.iv_out}: {d.legend.iv_out}</span></div>
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> <span>Âm tồn: {d.legend.negative}</span></div>
        </div>
      </div>
  )
}
