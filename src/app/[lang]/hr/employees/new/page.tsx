import EmployeeForm from '@/components/hr/EmployeeForm'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Thêm nhân viên mới | Ban Hàng ERP' }

export default async function NewEmployeePage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)

  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Fetch branches for the form context (dropdown)
  const { data: branches } = await supabase
    .from('rb_branchtbl')
    .select('branchid, branchname')
    .eq('is_active', true)

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Navigation & Header */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-8 bg-card border border-border-custom rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">{dict.hr.add_employee}</h1>
            <p className="text-muted-foreground text-sm font-medium mt-1 uppercase tracking-wider text-[10px]">
              {lang === 'vi' ? '⚡ Mã NV sẽ được tự động sinh theo chức vụ và chi nhánh' : '⚡ Employee ID will be auto-generated based on position & branch'}
            </p>
          </div>
          <Link 
            href={`/${lang}/hr/employees`} 
            className="flex items-center gap-2 px-6 py-2.5 bg-muted hover:bg-muted/80 text-muted-foreground font-bold rounded-xl transition-all text-xs uppercase tracking-widest border border-border-custom"
          >
            {dict.common.cancel}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <EmployeeForm dict={dict} branches={branches || []} />
      </div>
    </div>
  )
}
