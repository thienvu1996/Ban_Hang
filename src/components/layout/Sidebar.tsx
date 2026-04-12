'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

interface Branch {
  branchid: string
  branchname: string
}

interface SidebarProps {
  lang: string
  dict: any
  userEmail?: string
}

export default function Sidebar({ lang, dict, userEmail }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [branches, setBranches] = useState<Branch[]>([])
  const [currentBranch, setCurrentBranch] = useState<string>('00000000-0000-0000-0000-000000000000')
  const supabase = createClient()

  useEffect(() => {
    // Read sidebar state from cookie
    const sideState = document.cookie.split('; ').find(row => row.startsWith('sidebarCollapsed='))
    if (sideState) {
      setIsCollapsed(sideState.split('=')[1] === 'true')
    }
    
    const fetchBranches = async () => {
      const { data } = await supabase.from('rb_branchtbl').select('branchid, branchname').eq('is_active', true)
      if (data) setBranches(data)
    }
    fetchBranches()

    const gets = document.cookie.split('; ').find(row => row.startsWith('activeBranchId='))
    if (gets) {
      setCurrentBranch(gets.split('=')[1])
    }
  }, [supabase])

  const handleBranchChange = (branchId: string) => {
    setCurrentBranch(branchId)
    document.cookie = `activeBranchId=${branchId}; path=/; max-age=${60 * 60 * 24 * 30}`
    router.refresh()
  }

  const toggleSidebar = () => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    document.cookie = `sidebarCollapsed=${newState}; path=/; max-age=${60 * 60 * 24 * 30}`
    
    // Trigger a window resize event to help charts/layouts adjust
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('resize'))
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push(`/${lang}/login`)
    router.refresh()
  }

  const navItems = [
    { href: `/${lang}/dashboard`, label: dict.common.back_dashboard || 'Tổng quan', icon: '📊' },
    { href: `/${lang}/hr/employees`, label: dict.hr.title || 'Nhân sự', icon: '👥' },
    { href: `/${lang}/rb/reservations`, label: 'Đặt bàn', icon: '📅' },
    { href: `/${lang}/items`, label: 'Hàng hóa', icon: '📦' },
    { href: `/${lang}/menu`, label: 'Thực đơn', icon: '🍽️' },
    { href: `/${lang}/inv`, label: 'Kho hàng', icon: '🏠' },
    { href: `/${lang}/dms`, label: 'Tài liệu', icon: '📁' },
  ]

  return (
    <aside 
      className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 border-r border-border-custom bg-card flex flex-col ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Logo */}
      <div className="flex items-center gap-3 p-6 mb-2">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xl shadow-lg shadow-orange-500/20 flex-shrink-0">
          ☕
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden whitespace-nowrap">
            <h1 className="font-black text-foreground text-sm tracking-tight leading-none uppercase">Ban Hàng</h1>
            <span className="text-[10px] font-bold text-orange-500 tracking-[0.2em]">{lang === 'vi' ? 'QUẢN TRỊ' : 'ADMIN'}</span>
          </div>
        )}
      </div>

      {/* Branch Selector */}
      {!isCollapsed && (
        <div className="px-6 mb-6">
          <div className="p-3 rounded-2xl bg-white/5 border border-border-custom">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Chi nhánh</label>
            <select 
              value={currentBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="w-full bg-transparent text-sm font-bold text-foreground outline-none cursor-pointer"
            >
              {branches.map(b => (
                <option key={b.branchid} value={b.branchid} className="bg-card text-foreground">{b.branchname}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Main Nav */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group ${
                isActive 
                  ? 'bg-amber-500/10 text-amber-500 shadow-sm border border-amber-500/10' 
                  : 'text-gray-500 hover:bg-white/5 hover:text-foreground'
              }`}
            >
              <span className={`text-lg transition-transform group-hover:scale-110 ${isCollapsed ? 'mx-auto' : ''}`}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span className="text-sm font-bold tracking-tight">{item.label}</span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-border-custom mt-auto bg-white/5">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'px-2'}`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-black text-white shadow-lg overflow-hidden flex-shrink-0">
             {userEmail?.charAt(0).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate">{userEmail}</p>
              <Link href={`/${lang}/profile`} className="text-[10px] font-bold text-gray-500 hover:text-amber-500 transition-colors uppercase tracking-widest">Hồ sơ của tôi</Link>
            </div>
          )}
        </div>
        
        {/* Logout */}
        {!isCollapsed && (
          <button 
            onClick={handleLogout}
            className="mt-4 w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-bold text-xs"
          >
             <span>🚪</span>
             <span>{lang === 'vi' ? 'ĐĂNG XUẤT' : 'LOGOUT'}</span>
          </button>
        )}

        {/* Collapse Toggle */}
        <button 
          onClick={toggleSidebar}
          className="mt-4 w-full flex items-center justify-center py-2 text-gray-600 hover:text-white transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}>
             <path d="m15 18-6-6 6-6"/>
          </svg>
        </button>
      </div>
    </aside>
  )
}
