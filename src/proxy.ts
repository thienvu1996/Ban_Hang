import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/refresh-session'

const locales = ['vi', 'en']
const defaultLocale = 'vi'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // 1. Bỏ qua các API route — không thêm locale vào /api/...
  if (pathname.startsWith('/api/')) {
    return createClient(request)
  }

  // 2. Kiểm tra xem đường dẫn đã có locale chưa
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (!pathnameHasLocale) {
    // Redirect nếu chưa có locale, mặc định về 'vi'
    request.nextUrl.pathname = `/${defaultLocale}${pathname}`
    return NextResponse.redirect(request.nextUrl)
  }

  // 3. Logic refresh session Supabase
  return createClient(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next (Next.js static files)
     * - Static assets (images, favicon, etc)
     */
    '/((?!_next|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
