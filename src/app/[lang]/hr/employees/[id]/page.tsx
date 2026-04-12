import EmployeeForm from '@/components/hr/EmployeeForm'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'

export default async function EditEmployeePage({ params }: { params: { id: string, lang: string } }) {
  const { id, lang } = await params
  const dict = await getDictionary(lang as Locale)
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect(`/${lang}/login`)

  // Fetch employee data
  const { data: employee, error: empError } = await supabase
    .from('hr_persontbl')
    .select('*')
    .eq('personid', id)
    .single()

  // Fetch branches for the header/form context
  const { data: branches } = await supabase
    .from('rb_branchtbl')
    .select('branchid, branchname')
    .eq('is_active', true)

  if (empError || !employee) {
    return notFound()
  }

  const currentBranch = branches?.find(b => b.branchid === employee.chinhanh || b.branchid === employee.branchid)?.branchname || employee.chinhanh || 'Mặc định'

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="grid grid-cols-1 gap-8">
        {/* Profile Card & Navigation is handled inside EmployeeForm for a unified look */}
        <EmployeeForm initialData={employee} id={id} dict={dict} branches={branches || []} />
      </div>
    </div>
  )
}
