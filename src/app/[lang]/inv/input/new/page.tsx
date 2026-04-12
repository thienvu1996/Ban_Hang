import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import Navbar from '@/components/Navbar'
import InventoryInputForm from '@/components/inv/InventoryInputForm'

export const metadata = { title: 'Tạo phiếu Nhập kho | Ban Hàng ERP' }

export default async function NewInventoryInputPage({ params }: {
  params: { lang: string }
}) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy dữ liệu danh mục để phục vụ Form
  const { data: items } = await supabase
    .from('cf_itemtbl')
    .select('itemid, itemname, unit, invaccid')
    .eq('isdisable', false)
    .order('itemid')

  // Fetching objects (Suppliers/Vendors) for the "Đơn vị giao hàng" field
  const { data: objects } = await supabase
    .from('cf_objecttbl')
    .select('objectid, objectname')
    .eq('isvendor', true)
    .order('objectname')

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <Navbar dict={dict} userEmail={user.email} />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
           <Link href={`/${lang}/dashboard`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{dict.common.back_dashboard}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <Link href={`/${lang}/inv`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{dict.inv.title}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <Link href={`/${lang}/inv/input`} className="hover:text-blue-500 transition-colors uppercase tracking-tight">{dict.inv.input.list}</Link>
           <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><path d="m9 18 6-6-6-6"/></svg>
           <span className="text-gray-400 font-bold uppercase tracking-tight">{dict.inv.input.new}</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{dict.inv.input.new}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{dict.inv.input.subtitle}</p>
        </div>

        <InventoryInputForm 
          items={items ?? []} 
          objects={objects ?? []}
          lang={lang}
          dict={dict}
        />
      </div>
    </div>
  )
}
