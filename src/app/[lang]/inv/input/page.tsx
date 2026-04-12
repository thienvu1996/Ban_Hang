import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'

export const metadata = { title: 'Dánh sách Nhập kho | Ban Hàng ERP' }

export default async function InventoryInputListPage({ params, searchParams }: {
  params: { lang: string }
  searchParams: { search?: string }
}) {
  const { lang } = await params
  const { search } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const d = dict.inv.input
  const c = dict.common

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy danh sách phiếu nhập
  let query = supabase
    .from('iv_inputtbl')
    .select('*')
    .order('documentdate', { ascending: false })

  if (search) query = query.ilike('memo', `%${search}%`)

  const { data: inputs } = await query

  return (
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
           <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{dict.common.back_dashboard}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <Link href={`/${lang}/inv`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{dict.inv.title}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <span className="text-gray-400 font-bold uppercase tracking-tight">{d.list}</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{d.title}</h1>
            <p className="text-gray-400 text-sm mt-0.5">{d.subtitle}</p>
          </div>
          <Link 
            href={`/${lang}/inv/input/new`}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-center"
          >
            {d.new}
          </Link>
        </div>

        {/* Filters */}
        <form method="GET" className="flex flex-wrap gap-3 p-4 bg-card/50 border border-border-custom rounded-2xl">
          <div className="relative w-full md:w-80">
             <input
                name="search"
                defaultValue={search}
                placeholder={dict.inv.search_placeholder}
                className="w-full bg-card border border-border-custom rounded-xl px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-3.5 text-gray-500"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <button type="submit" className="px-6 py-2.5 bg-card hover:bg-white/5 text-gray-400 text-sm font-bold rounded-xl border border-border-custom transition-all">{c.filter}</button>
        </form>

        {/* List */}
        <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.doc_id}</th>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.date}</th>
                  <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">{d.fields.memo}</th>
                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-gray-500">{c.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-foreground font-medium">
                {inputs && inputs.length > 0 ? inputs.map(item => (
                  <tr key={item.documentid} className="hover:bg-white/10 transition-colors group">
                    <td className="px-5 py-4 font-mono text-blue-500 text-xs font-bold">{item.documentid}</td>
                    <td className="px-5 py-4">{new Date(item.documentdate).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</td>
                    <td className="px-5 py-4 text-gray-400 text-xs">{item.memo}</td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/${lang}/inv/input/${item.documentid}`} className="text-blue-500 hover:text-blue-400 font-bold text-xs uppercase tracking-tight">{c.detail}</Link>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-gray-500">
                       <div className="flex flex-col items-center gap-2">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                        <p>{dict.common.no_data}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
