import { cookies } from 'next/headers'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { createClient } from '@/utils/supabase/server'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  return {
    title: `${dict.store.title} | Ban Hàng ERP`,
    description: dict.store.subtitle,
  }
}

export default async function StorePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const d = dict.store

  // Lấy sản phẩm nổi bật - không cần auth, dùng anon client
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: featuredItems } = await supabase
    .from('cf_itemtbl')
    .select('itemid, itemname, unit, categoryid, isservice')
    .eq('isdisable', false)
    .eq('isservice', false)
    .limit(8)

  const { data: categories } = await supabase
    .from('cf_categorytbl')
    .select('categoryid, categoryname')

  const categoryMap: Record<string, string> = {}
  categories?.forEach(c => { categoryMap[c.categoryid] = c.categoryname })

  // Màu gradient theo index
  const cardGradients = [
    'from-orange-500/20 to-red-600/10',
    'from-amber-500/20 to-orange-600/10',
    'from-rose-500/20 to-pink-600/10',
    'from-yellow-500/20 to-amber-600/10',
    'from-red-500/20 to-rose-600/10',
    'from-orange-400/20 to-red-500/10',
    'from-amber-400/20 to-yellow-500/10',
    'from-rose-400/20 to-red-500/10',
  ]

  const foodEmojis = ['🍜', '🍚', '🥗', '🍲', '🥘', '🍱', '🥩', '🍣']

  return (
    <div className="min-h-screen bg-[#0a0806] text-white">

      {/* Navbar công khai */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${lang}/store`} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-lg shadow-lg shadow-orange-500/25">
              🍽️
            </div>
            <div>
              <span className="font-black text-sm tracking-tight uppercase text-white">Ban Hàng</span>
              <span className="block text-[10px] font-bold tracking-[0.15em] text-orange-400">RESTAURANT</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href={`/${lang}/reservation`}
              className="px-5 py-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white text-sm font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all hover:scale-105 active:scale-95"
            >
              {d.hero_cta_book}
            </Link>
            <Link
              href={`/${lang}/dashboard`}
              className="px-4 py-2 text-xs text-gray-400 hover:text-white border border-white/10 rounded-xl hover:bg-white/5 transition-all"
            >
              ERP ↗
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-950/80 via-red-950/60 to-[#0a0806]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(249,115,22,0.15),_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(239,68,68,0.1),_transparent_60%)]" />

        {/* Floating orbs */}
        <div className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-orange-500/5 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 rounded-full bg-red-600/5 blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6 py-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
            Mở cửa 07:00 – 22:00 hàng ngày
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none mb-6">
            <span className="block text-white">Hương Vị</span>
            <span
              className="block"
              style={{
                background: 'linear-gradient(135deg, #f97316, #ef4444, #f59e0b)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Việt Nam
            </span>
          </h1>

          <p className="text-xl text-gray-300/80 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
            {d.subtitle}
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="#menu"
              className="group px-8 py-4 rounded-2xl border border-white/10 hover:bg-white/5 text-white font-bold text-base transition-all flex items-center gap-2"
            >
              <span>📋</span>
              {d.hero_cta_menu}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-y-1 transition-transform">
                <path d="M12 5v14M5 12l7 7 7-7"/>
              </svg>
            </Link>
            <Link
              href={`/${lang}/reservation`}
              className="group px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold text-base transition-all shadow-2xl shadow-orange-500/30 flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <span>📅</span>
              {d.hero_cta_book}
            </Link>
          </div>

          {/* Stats bar */}
          <div className="mt-20 flex flex-wrap justify-center gap-12">
            {[
              { value: '10+', label: 'Năm kinh nghiệm' },
              { value: '50+', label: 'Món đặc sản' },
              { value: '1000+', label: 'Khách hàng/ngày' },
              { value: '4.9★', label: 'Đánh giá' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-black text-orange-400">{s.value}</p>
                <p className="text-xs text-gray-500 font-medium mt-1 uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-600">
          <span className="text-[10px] uppercase tracking-widest">Cuộn xuống</span>
          <div className="w-px h-12 bg-gradient-to-b from-gray-600 to-transparent animate-pulse" />
        </div>
      </section>

      {/* Featured Menu Section */}
      <section id="menu" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-orange-500 text-xs font-bold uppercase tracking-[0.3em] mb-3">✦ Thực Đơn ✦</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">{d.featured_title}</h2>
            <p className="text-gray-500 mt-4 text-lg font-light">{d.featured_subtitle}</p>
          </div>

          {featuredItems && featuredItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featuredItems.map((item, idx) => (
                <div
                  key={item.itemid}
                  className={`group relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br ${cardGradients[idx % cardGradients.length]} p-6 hover:border-orange-500/30 transition-all duration-300 hover:scale-[1.03] cursor-pointer`}
                >
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {foodEmojis[idx % foodEmojis.length]}
                  </div>
                  <h3 className="font-bold text-white text-sm leading-tight line-clamp-2">{item.itemname}</h3>
                  <div className="flex items-center gap-2 mt-3">
                    {item.categoryid && categoryMap[item.categoryid] && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400/70 bg-orange-500/10 px-2 py-0.5 rounded-full">
                        {categoryMap[item.categoryid]}
                      </span>
                    )}
                    {item.unit && (
                      <span className="text-[10px] text-gray-600 font-medium">/{item.unit}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 text-gray-600">
              <p className="text-6xl mb-4">🍽️</p>
              <p className="text-lg font-medium">Thực đơn đang được cập nhật</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              href={`/${lang}/reservation`}
              className="inline-flex items-center gap-2 text-orange-400 hover:text-orange-300 font-bold text-base transition-colors"
            >
              {d.view_all_menu}
            </Link>
          </div>
        </div>
      </section>

      {/* Contact / Info Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent to-orange-950/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: '🕐',
                title: d.open_hours,
                value: d.open_hours_value,
                sub: 'Phục vụ cả ngày lễ',
              },
              {
                icon: '📍',
                title: d.address,
                value: d.address_value,
                sub: 'Bãi đỗ xe miễn phí',
              },
              {
                icon: '📞',
                title: d.phone,
                value: d.phone_value,
                sub: 'Gọi để đặt bàn nhanh',
              },
            ].map(info => (
              <div
                key={info.title}
                className="p-8 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-orange-500/20 transition-all group"
              >
                <div className="text-4xl mb-5 group-hover:scale-110 transition-transform">{info.icon}</div>
                <p className="text-[11px] text-orange-500 font-bold uppercase tracking-[0.2em] mb-2">{info.title}</p>
                <p className="text-white font-bold text-lg leading-tight">{info.value}</p>
                <p className="text-gray-600 text-xs mt-2">{info.sub}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16 text-center p-16 rounded-3xl border border-orange-500/10 bg-gradient-to-br from-orange-950/30 to-red-950/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(249,115,22,0.08),_transparent_70%)]" />
            <div className="relative z-10">
              <p className="text-6xl mb-6">🎉</p>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Đặt Bàn Ngay Hôm Nay!</h2>
              <p className="text-gray-400 mb-10 text-lg max-w-xl mx-auto font-light">
                Xác nhận nhanh trong vòng 30 phút. Không mất phí đặt bàn.
              </p>
              <Link
                href={`/${lang}/reservation`}
                className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-black text-lg rounded-2xl shadow-2xl shadow-orange-500/30 transition-all hover:scale-105 active:scale-95"
              >
                <span>📅</span>
                {d.hero_cta_book}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-white/5 text-center">
        <p className="text-gray-700 text-xs">
          © 2026 Ban Hàng ERP · Trang quản lý nội bộ:{' '}
          <Link href={`/${lang}/dashboard`} className="text-gray-600 hover:text-orange-500 transition-colors">
            Dashboard ↗
          </Link>
        </p>
      </footer>
    </div>
  )
}
