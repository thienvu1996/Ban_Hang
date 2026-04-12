'use client'

import { useTransition, useState } from 'react'
import { createMonthlyPayroll } from '@/app/actions/payroll'
import { useParams } from 'next/navigation'
import Link from 'next/link'

export default function CreatePayrollButton({ thang, nam }: { thang: number; nam: number }) {
  const [isPending, startTransition] = useTransition()
  const [noEmpError, setNoEmpError] = useState(false)
  const params = useParams()
  const lang = params?.lang ?? 'vi'

  const handleClick = () => {
    if (!confirm(`Tạo bảng lương tháng ${thang}/${nam} cho tất cả nhân viên đang làm?`)) return
    setNoEmpError(false)
    startTransition(async () => {
      const result = await createMonthlyPayroll(thang, nam)
      if (result?.error) {
        if (result.error.includes('nhân viên')) {
          setNoEmpError(true)
        } else {
          alert('Lỗi: ' + result.error)
        }
      }
    })
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleClick}
        disabled={isPending}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
      >
        {isPending ? (
          <>
            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            Đang tạo...
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
            </svg>
            Tạo bảng lương tháng {thang}/{nam}
          </>
        )}
      </button>

      {noEmpError && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-sm max-w-sm">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-bold text-amber-400 text-xs">Chưa có nhân viên đang làm</p>
            <p className="text-gray-400 text-xs mt-0.5">
              Vào{' '}
              <Link href={`/${lang}/hr/employees`} className="text-blue-400 underline font-bold">
                Quản lý nhân sự
              </Link>{' '}
              để thêm nhân viên trước.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
