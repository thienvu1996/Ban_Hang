import { getAuthenticatedUser } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'

export const metadata = { title: 'Chi tiết Phiếu Nhập Kho | Ban Hàng ERP' }

export default async function InventoryInputDetailPage({ params }: {
  params: { lang: string, id: string }
}) {
  const { lang, id } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy thông tin Header
  const { data: header } = await supabase
    .from('iv_inputtbl')
    .select('*')
    .eq('documentid', id)
    .single()

  if (!header) notFound()

  // Lấy thông tin chi tiết (Details) kèm tên hàng
  const { data: details } = await supabase
    .from('iv_inputdetailtbl')
    .select(`
      *,
      cf_itemtbl (
        itemname,
        unit
      )
    `)
    .eq('documentid', id)

  const d = dict.inv.input

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="no-print">
        <Navbar dict={dict} userEmail={user.email} />
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Navigation - hidden on print */}
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
             <Link href={`/${lang}/inv/input`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{d.list}</Link>
             <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
             <span className="text-gray-400 font-bold uppercase tracking-tight">{id}</span>
          </div>
          <button 
            onClick={() => window.print()} 
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            In phiếu
          </button>
        </div>

        {/* The Printable Document */}
        <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-12 text-black print:border-0 print:shadow-none print:p-0 transition-colors">
           {/* Report Header */}
           <div className="flex justify-between items-start mb-10 border-b border-gray-100 pb-8">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                 </div>
                 <div>
                    <h2 className="text-lg font-black tracking-tight leading-none uppercase">Ban Hàng</h2>
                    <p className="text-[10px] font-bold text-blue-600 tracking-[0.2em] mt-1 uppercase">ERP System - F&B Module</p>
                 </div>
              </div>
              <div className="text-right">
                 <h1 className="text-2xl font-black uppercase tracking-widest">{d.title}</h1>
                 <p className="text-sm font-mono text-gray-500 mt-1">{id}</p>
                 <p className="text-xs font-bold text-gray-400 mt-1">{new Date(header.documentdate).toLocaleDateString('vi-VN')}</p>
              </div>
           </div>

           {/* Metadata */}
           <div className="grid grid-cols-2 gap-y-4 mb-10 text-sm">
              <div className="flex gap-2">
                 <span className="text-gray-400 font-bold uppercase text-[10px] w-32 tracking-wider">{d.fields.supplier}:</span>
                 <span className="font-bold">{header.objectid || '—'}</span>
              </div>
              <div className="flex gap-2">
                 <span className="text-gray-400 font-bold uppercase text-[10px] w-32 tracking-wider">{d.fields.deliverer}:</span>
                 <span className="font-bold">{header.deliverer || '—'}</span>
              </div>
              <div className="col-span-2 flex gap-2 pt-2">
                 <span className="text-gray-400 font-bold uppercase text-[10px] w-32 tracking-wider">{d.fields.memo}:</span>
                 <span className="text-gray-600 leading-relaxed">{header.memo || '—'}</span>
              </div>
           </div>

           {/* Table */}
           <table className="w-full text-sm border-t border-gray-200 mb-12">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                 <tr>
                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-gray-500">STT</th>
                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-gray-500">Tên hàng / Quy cách</th>
                    <th className="px-4 py-3 text-center text-[10px] font-black uppercase tracking-widest text-gray-500">ĐVT</th>
                    <th className="px-4 py-3 text-right text-[10px] font-black uppercase tracking-widest text-gray-500">Số lượng</th>
                    <th className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-gray-500">Kho</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 border-b border-gray-200">
                 {details && details.map((row: any, i: number) => (
                    <tr key={row.userautoid}>
                       <td className="px-4 py-4 text-xs font-mono text-gray-400">{i + 1}</td>
                       <td className="px-4 py-4">
                          <p className="font-bold text-gray-900">{row.cf_itemtbl?.itemname}</p>
                          <p className="text-[10px] font-mono text-gray-400 mt-1 uppercase tracking-tighter">{row.itemid}</p>
                       </td>
                       <td className="px-4 py-4 text-center font-bold text-gray-500 uppercase text-[11px]">{row.cf_itemtbl?.unit}</td>
                       <td className="px-4 py-4 text-right">
                          <span className="font-mono font-bold text-lg">{row.quantity?.toLocaleString('vi-VN')}</span>
                       </td>
                       <td className="px-4 py-4 text-xs font-bold text-gray-500 uppercase">{row.storehouseid}</td>
                    </tr>
                 ))}
              </tbody>
           </table>

           {/* Signatures */}
           <div className="grid grid-cols-3 text-center text-xs font-bold gap-8 pt-8">
              <div className="space-y-16">
                 <p className="uppercase tracking-widest text-[10px] text-gray-400">Người giao hàng</p>
                 <p className="italic text-gray-300 font-normal">(Ký, họ tên)</p>
              </div>
              <div className="space-y-16">
                 <p className="uppercase tracking-widest text-[10px] text-gray-400">Người nhận hàng</p>
                 <p className="italic text-gray-300 font-normal">(Ký, họ tên)</p>
              </div>
              <div className="space-y-16">
                 <p className="uppercase tracking-widest text-[10px] text-gray-400">Thủ kho</p>
                 <p className="italic text-gray-300 font-normal">(Ký, họ tên)</p>
              </div>
           </div>
        </div>
      </div>

      {/* Special Inline Script for Printing from Server Component */}
      <script dangerouslySetInnerHTML={{ __html: `
        // No-op for now, but ready for any print hooks
      ` }} />
    </div>
  )
}
