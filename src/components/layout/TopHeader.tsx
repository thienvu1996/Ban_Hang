import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from '../ThemeProvider'
import Link from 'next/link'

interface Props {
  dict: any
  lang: string
}

export default function TopHeader({ dict, lang }: Props) {
  const pathname = usePathname()
  const { theme, toggleTheme } = useTheme()
  
  // Simple breadcrumb logic
  const segments = pathname.split('/').filter(Boolean).slice(1) // skip lang
  const title = segments[segments.length - 1] || 'Dashboard'

  // Language navigation helper
  const getLangPath = (targetLang: string) => {
    const parts = pathname.split('/')
    parts[1] = targetLang
    return parts.join('/')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border-custom bg-header/80 px-8 backdrop-blur-xl transition-all">
      <div className="flex items-center gap-1">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter opacity-50 px-2 py-0.5 bg-white/5 rounded-md">{segments[0] || 'App'}</span>
        {segments.length > 1 && (
          <>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600 mx-1"><path d="m9 18 6-6-6-6"/></svg>
            <span className="text-xs font-black text-blue-500 uppercase tracking-widest">{title}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-6">
        {/* Search placeholder */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-1.5 rounded-xl bg-white/5 border border-white/5 text-gray-500 hover:border-white/10 transition-colors group cursor-text">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:text-blue-500 transition-colors"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
           <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'vi' ? 'Tìm kiếm nhanh...' : 'Quick search...'}</span>
           <span className="ml-4 text-[9px] bg-white/5 px-1.5 py-0.5 rounded border border-white/10">⌘K</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Action icons */}
          <div className="flex items-center gap-1 pr-3 border-r border-white/5">
            <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/5 transition-all text-gray-400 hover:text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            </button>
            <button 
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/5 transition-all text-gray-400 hover:text-blue-400"
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              )}
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
            <Link 
              href={getLangPath('vi')} 
              prefetch={false} 
              className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-tighter transition-all ${lang === 'vi' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-gray-500 hover:text-white'}`}
            >
              VI
            </Link>
            <Link 
              href={getLangPath('en')} 
              prefetch={false} 
              className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-tighter transition-all ${lang === 'en' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-gray-500 hover:text-white'}`}
            >
              EN
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
