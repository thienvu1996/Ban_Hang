import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'

export const metadata = { title: 'Bán hàng (AR) | Ban Hàng Restaurant' }

export default async function ARPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const d = dict.ar
  const c = dict.common

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy danh sách hóa đơn + tổng tiền từ detail
  const { data: invoices } = await supabase
    .from('ar_invoicetbl')
    .select(`
      documentid,
      documentdate,
      invoiceno,
      memo,
      status,
      objectid,
      ar_invoicedetailtbl (
        amount,
        vatamount
      )
    `)
    .order('documentdate', { ascending: false })
    .limit(100)

  // Lấy khách hàng
  const { data: objects } = await supabase
    .from('cf_objecttbl')
    .select('objectid, objectname')
    .eq('iscustomer', true)

  const objectMap: Record<string, string> = {}
  objects?.forEach(o => { objectMap[o.objectid] = o.objectname })

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

  const statusLabel = (s: number | null) => {
    if (s === 1) return { text: 'Đã duyệt', cls: 'text-green-500 bg-green-500/10 border-green-500/20' }
    if (s === 2) return { text: 'Đã khoá', cls: 'text-red-500 bg-red-500/10 border-red-500/20' }
    return { text: 'Nháp', cls: 'text-gray-500 bg-white/5 border-border-custom' }
  }

  const totalRevenue = invoices?.reduce((sum, inv) => {
    const amt = (inv.ar_invoicedetailtbl as any[])?.reduce((s, d) => s + (d.amount ?? 0), 0) ?? 0
    return sum + amt
  }, 0) ?? 0

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
           <Link href={`/${lang}/dashboard`} className="hover:text-blue-500">{c.back_dashboard}</Link>
           <span>/</span>
           <span className="text-gray-400 font-medium">{d.title}</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{d.title}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{d.subtitle}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: d.stats.total, value: invoices?.length ?? 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1Z"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>, color: 'border-blue-500/20' },
            { label: d.stats.revenue, value: formatCurrency(totalRevenue), icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>, color: 'border-green-500/20' },
            { label: d.stats.approved, value: invoices?.filter(i => i.status === 1).length ?? 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>, color: 'border-emerald-500/20' },
            { label: d.stats.draft, value: invoices?.filter(i => !i.status).length ?? 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><path d="M20 14.66V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5.34"/><polygon points="18 2 22 6 12 16 8 16 8 12 18 2"/></svg>, color: 'border-gray-500/20' },
          ].map(s => (
            <div key={s.label} className={`p-4 rounded-2xl bg-card border border-border-custom transition-all shadow-sm`}>
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{s.label}</p>
                <div className="p-1.5 bg-white/5 rounded-lg">{s.icon}</div>
              </div>
              <p className="text-xl font-bold mt-2 truncate">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2">
            <Link href={`/${lang}/ar/new`} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95">
              + {d.new_invoice}
            </Link>
        </div>

        {/* Table */}
        <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 border-b border-white/5">
                <tr>
                  {[d.fields.doc_id, d.fields.date, d.fields.customer, d.fields.invoice_no, d.fields.memo, d.fields.total, c.status, ''].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-foreground font-medium">
                {invoices?.length ? invoices.map(inv => {
                  const total = (inv.ar_invoicedetailtbl as any[])?.reduce((s, d) => s + (d.amount ?? 0), 0) ?? 0
                  const st = statusLabel(inv.status)
                  return (
                    <tr key={inv.documentid} className="hover:bg-white/10 transition-colors group">
                      <td className="px-5 py-4 font-mono text-blue-500 text-xs font-bold">{inv.documentid}</td>
                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap">{formatDate(inv.documentdate)}</td>
                      <td className="px-5 py-4 truncate max-w-[160px]">{objectMap[inv.objectid ?? ''] ?? inv.objectid ?? '—'}</td>
                      <td className="px-5 py-4 text-gray-400 font-mono text-xs">{inv.invoiceno ?? '—'}</td>
                      <td className="px-5 py-4 text-gray-500 max-w-[180px] truncate">{inv.memo ?? '—'}</td>
                      <td className="px-5 py-4 text-right font-bold text-foreground">{formatCurrency(total)}</td>
                      <td className="px-5 py-4 text-center">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${st.cls}`}>{st.text}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/${lang}/ar/${inv.documentid}`} className="text-blue-500 hover:underline text-xs flex items-center justify-end gap-1 group/link">
                          {c.detail}
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover/link:translate-x-0.5 transition-transform"><path d="m9 18 6-6-6-6"/></svg>
                        </Link>
                      </td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={8} className="px-5 py-24 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-4">
                        <div className="p-4 bg-white/5 rounded-full">
                           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1Z"/></svg>
                        </div>
                        <p>{d.no_records} <Link href={`/${lang}/ar/new`} className="text-blue-500 font-bold hover:underline">{d.create_first}</Link></p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  )
}
