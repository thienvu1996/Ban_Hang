'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useCallback, useTransition } from 'react'

interface Props {
  lang: string
  depts: string[]
  defaultQ?: string
  defaultPhongban?: string
  defaultStatus?: string
}

export default function EmployeeSearchBar({ lang, depts, defaultQ, defaultPhongban, defaultStatus }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const updateURL = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(window.location.search)
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    // Always reset to page 1 when filter/search changes
    params.delete('page')
    
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`)
    })
  }, [router, pathname])

  return (
    <div className={`flex flex-col sm:flex-row gap-3 transition-opacity ${isPending ? 'opacity-60' : ''}`}>
      {/* Search */}
      <div className="relative flex-1">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text"
          defaultValue={defaultQ}
          placeholder={lang === 'vi' ? "Tìm theo tên, mã NV, SĐT..." : "Search by name, ID, phone..."}
          onChange={e => {
            clearTimeout((window as any).__empSearchTimer)
            ;(window as any).__empSearchTimer = setTimeout(() => updateURL('q', e.target.value), 350)
          }}
          className="w-full pl-9 pr-4 py-2.5 bg-card border border-border-custom rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary-custom transition-all shadow-sm"
        />
        {isPending && (
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
        )}
      </div>

      {/* Filter Phòng ban */}
      <select
        defaultValue={defaultPhongban || 'all'}
        onChange={e => updateURL('phongban', e.target.value)}
        className="px-4 py-2.5 bg-card border border-border-custom rounded-xl text-sm text-foreground focus:outline-none focus:border-primary-custom transition-all cursor-pointer min-w-[160px] shadow-sm font-bold"
      >
        <option value="all" className="bg-card text-foreground">{lang === 'vi' ? '🏢 Tất cả phòng ban' : '🏢 All departments'}</option>
        {depts.sort().map(d => (
          <option key={d} value={d} className="bg-card text-foreground">{d}</option>
        ))}
      </select>

      {/* Filter Trạng thái */}
      <select
        defaultValue={defaultStatus || 'all'}
        onChange={e => updateURL('status', e.target.value)}
        className="px-4 py-2.5 bg-card border border-border-custom rounded-xl text-sm text-foreground focus:outline-none focus:border-primary-custom transition-all cursor-pointer min-w-[150px] shadow-sm font-bold"
      >
        <option value="all" className="bg-card text-foreground">{lang === 'vi' ? '👤 Tất cả trạng thái' : '👤 All statuses'}</option>
        <option value="1" className="bg-card text-foreground">{lang === 'vi' ? '✅ Đang làm' : '✅ Working'}</option>
        <option value="0" className="bg-card text-foreground">{lang === 'vi' ? '🚪 Đã nghỉ' : '🚪 Resigned'}</option>
      </select>
    </div>
  )
}
