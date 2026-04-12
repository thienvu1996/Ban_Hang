import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { getActiveBranchId } from '@/utils/branch'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ItemsClient from '@/components/items/ItemsClient'

export const metadata = {
  title: 'Danh mục Sản phẩm | Ban Hàng ERP',
  description: 'Quản lý danh sách hàng hoá, dịch vụ và vật tư',
}

export default async function ItemsPage({ params, searchParams }: {
  params: { lang: string }
  searchParams: { category?: string; search?: string }
}) {
  const { lang } = await params
  const { category, search } = await searchParams
  const dict = await getDictionary(lang as Locale)
  const d = dict.inv
  const c = dict.common
  const branchId = await getActiveBranchId()

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Lấy danh sách hàng hoá theo chi nhánh
  let query = supabase.from('cf_itemtbl').select('*').eq('branchid', branchId).order('itemid')
  if (category) query = query.eq('categoryid', category)
  if (search) query = query.ilike('itemname', `%${search}%`)
  const { data: items } = await query

  // Lấy dữ liệu danh mục & thuế cho Form
  const { data: categories } = await supabase.from('cf_categorytbl').select('*').order('categoryname')
  const { data: taxes } = await supabase.from('cf_vattbl').select('*')

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
           <Link href={`/${lang}/dashboard`} className="hover:text-blue-500">{c.back_dashboard}</Link>
           <span>/</span>
           <Link href={`/${lang}/inv`} className="hover:text-blue-500">{d.title}</Link>
           <span>/</span>
           <span className="text-gray-400 font-medium">Items</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{dict.inv.fields.item_name}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{dict.inv.subtitle}</p>
        </div>

        <ItemsClient 
          initialItems={items ?? []} 
          categories={categories ?? []} 
          taxes={taxes ?? []} 
          lang={lang}
          dict={dict}
        />
      </div>
  )
}
