import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import InvoiceForm from '@/components/ar/InvoiceForm'

export const metadata = {
  title: 'Tạo Hoá đơn mới | Ban Hàng ERP',
  description: 'Lập hoá đơn bán hàng và hạch toán doanh thu',
}

export default async function NewInvoicePage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy dữ liệu danh mục cho Form
  const { data: customers } = await supabase.from('cf_objecttbl').select('objectid, objectname').eq('iscustomer', true).order('objectname')
  const { data: items } = await supabase.from('cf_itemtbl').select('*').eq('isdisable', false).order('itemname')
  const { data: taxes } = await supabase.from('cf_vattbl').select('*').order('vatpercent')

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="border-b border-white/10 bg-[#0d0d0d]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/${lang}/ar`} className="text-gray-400 hover:text-white text-sm transition-colors">← Bán hàng</Link>
            <span className="text-gray-600">/</span>
            <span className="text-sm font-medium">Lập hoá đơn mới</span>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Lập hoá đơn bán hàng</h1>
          <p className="text-gray-400 text-sm mt-0.5">Chọn khách hàng và thêm các mặt hàng để hạch toán doanh thu</p>
        </div>

        <InvoiceForm 
          customers={customers ?? []} 
          items={items ?? []} 
          taxes={taxes ?? []} 
          lang={lang}
          dict={dict}
        />
      </div>
    </div>
  )
}
