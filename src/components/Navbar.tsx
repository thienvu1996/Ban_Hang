'use client'

import { useTheme } from './ThemeProvider'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function Navbar({ dict, userEmail }: { dict: any, userEmail?: string | null }) {
  const { theme, toggleTheme } = useTheme()
  const params = useParams()
  const lang = params.lang as string

  return (
    <nav className="border-b border-border-custom bg-header/80 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href={`/${lang}/dashboard`} prefetch={false} className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 bg-blue-600 rounded-xl rotate-6 transition-transform group-hover:rotate-12 group-hover:scale-110 shadow-lg shadow-blue-500/20"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl transition-transform group-hover:-rotate-3 shadow-md"></div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 drop-shadow-sm">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-black text-sm tracking-tight leading-none text-foreground uppercase">Ban Hàng</span>
              <span className="font-bold text-[10px] tracking-[0.2em] text-blue-500 mt-0.5 ml-0.5">ERP SYSTEM</span>
            </div>
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
             {/* Navigation Links would go here for larger apps */}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/5 border border-border-custom text-gray-400 hover:text-blue-400 transition-all active:scale-90"
            title={theme === 'dark' ? 'Chuyển sang Chế độ Sáng' : 'Chuyển sang Chế độ Tối'}
          >
            {theme === 'dark' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>

          {/* Language Selector */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-border-custom">
            <Link href={`/vi/dashboard`} prefetch={false} className={`px-3 py-1 rounded-lg text-xs transition-all ${lang === 'vi' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}>VI</Link>
            <Link href={`/en/dashboard`} prefetch={false} className={`px-3 py-1 rounded-lg text-xs transition-all ${lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}>EN</Link>
          </div>

          {/* Profile link */}
          {userEmail && (
            <Link href={`/${lang}/profile`} prefetch={false} className="hidden sm:block text-xs text-gray-400 hover:text-white px-3 py-2 border border-border-custom rounded-xl transition-all hover:bg-white/5">
              {userEmail}
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
