'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from './Sidebar'
import TopHeader from './TopHeader'

interface Props {
  children: React.ReactNode
  lang: string
  dict: any
  userEmail?: string
}

export default function AdminLayout({ children, lang, dict, userEmail }: Props) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(true)

  useEffect(() => {
    // Sync collapse state with cookie
    const checkState = () => {
      const sideState = document.cookie.split('; ').find(row => row.startsWith('sidebarCollapsed='))
      if (sideState) {
        setIsCollapsed(sideState.split('=')[1] === 'true')
      }
    }

    checkState()

    // Listen for resize as a proxy for cookie changes (sent by Sidebar)
    window.addEventListener('resize', checkState)
    return () => window.removeEventListener('resize', checkState)
  }, [])

  // List of public paths that should NOT have the sidebar
  const publicPaths = [
    `/${lang}/login`,
    `/${lang}/register`,
    `/${lang}/order`,
    `/${lang}/store`,
    `/${lang}/reservation`,
    `/${lang}/resend-confirmation`
  ]

  // Check if current path is public
  const isPublic = publicPaths.some(p => pathname === p || pathname.startsWith(p + '/'))

  if (isPublic) {
    return <>{children}</>
  }

  return (

    <div className="flex min-h-screen bg-background text-foreground transition-all duration-300">
      {/* Sidebar - Fixed width drawer */}
      <Sidebar lang={lang} dict={dict} userEmail={userEmail} />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
        <TopHeader dict={dict} lang={lang} />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
