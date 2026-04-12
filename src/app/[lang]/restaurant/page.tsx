import { cookies } from 'next/headers'
import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import { createClient } from '@/utils/supabase/server'

export async function generateMetadata({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  return {
    title: `${dict.restaurant.title} | Ban Hàng ERP`,
    description: dict.restaurant.subtitle,
  }
}

export default async function RestaurantPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const d = dict.restaurant

  const values = [
    { icon: '🌿', title: d.val_fresh, desc: d.val_fresh_desc, color: 'from-green-500/10 to-emerald-500/5 border-green-500/20' },
    { icon: '👨‍🍳', title: d.val_chef, desc: d.val_chef_desc, color: 'from-orange-500/10 to-amber-500/5 border-orange-500/20' },
    { icon: '✨', title: d.val_space, desc: d.val_space_desc, color: 'from-purple-500/10 to-violet-500/5 border-purple-500/20' },
    { icon: '💛', title: d.val_service, desc: d.val_service_desc, color: 'from-yellow-500/10 to-amber-500/5 border-yellow-500/20' },
  ]

  // Load gallery items từ Supabase
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: galleryData } = await supabase
    .from('cf_itemtbl')
    .select('itemid, itemname, categoryid')
    .eq('isdisable', false)
    .eq('isservice', false)
    .limit(6)
    .order('itemid', { ascending: true })

  const { data: categories } = await supabase
    .from('cf_categorytbl')
    .select('categoryid, categoryname')

  const categoryMap: Record<string, string> = {}
  categories?.forEach(c => { categoryMap[c.categoryid] = c.categoryname })

  // Emoji map theo danh mục, fallback theo index
  const fallbackEmojis = ['🍜', '🥗', '🍲', '🥘', '🍱', '🍣', '🥩', '🍛']
  const categoryEmojiMap: Record<string, string> = {
    'THUCUONG': '🍜', 'NUOCUONG': '🥤', 'TRANGMIENG': '🍮',
    'KHAIVI': '🥗', 'COMBO': '🍱', 'BANH': '🥐',
  }

  const galleryItems = (galleryData ?? []).map((item, idx) => ({
    label: item.itemname ?? '—',
    category: categoryMap[item.categoryid ?? ''] ?? '',
    emoji: categoryEmojiMap[item.categoryid ?? ''] ?? fallbackEmojis[idx % fallbackEmojis.length],
  }))

  const getSizeClass = (idx: number) => idx === 0 ? 'col-span-2 row-span-2' : ''

  return (
    <div className="min-h-screen bg-[#080604] text-white">

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${lang}/store`} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-lg shadow-lg shadow-amber-500/20">
              🍽️
            </div>
            <div>
              <span className="font-black text-sm tracking-tight uppercase text-white">Ban Hàng</span>
              <span className="block text-[10px] font-bold tracking-[0.15em] text-amber-400">RESTAURANT</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link href={`/${lang}/store`} className="text-xs text-gray-400 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">
              Menu
            </Link>
            <Link
              href={`/${lang}/reservation`}
              className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-sm font-bold rounded-xl shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95"
            >
              {d.cta_btn}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-950/40 via-orange-950/20 to-[#080604]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.1),_transparent_70%)]" />

        {/* Decorative circles */}
        <div className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full border border-amber-500/5 animate-spin" style={{ animationDuration: '30s' }} />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full border border-orange-500/5 animate-spin" style={{ animationDuration: '45s', animationDirection: 'reverse' }} />

        <div className="relative z-10 text-center max-w-5xl mx-auto px-6 py-32">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-widest mb-8">
            ✦ Thành lập từ năm 2014 ✦
          </div>

          <p
            className="text-7xl md:text-9xl font-black tracking-tighter leading-none mb-6"
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #f97316, #fbbf24)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {d.title}
          </p>
          <p className="text-2xl text-amber-200/50 font-light tracking-wide">{d.subtitle}</p>

          <div className="mt-16 flex flex-wrap justify-center gap-4">
            <Link
              href={`/${lang}/reservation`}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-base shadow-2xl shadow-amber-500/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
            >
              <span>📅</span> {d.cta_btn}
            </Link>
            <Link
              href={`/${lang}/store`}
              className="px-8 py-4 rounded-2xl border border-white/10 text-white font-bold text-base hover:bg-white/5 transition-all flex items-center gap-2"
            >
              <span>📋</span> Xem Menu
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Text */}
            <div>
              <p className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-4">✦ {d.about_title} ✦</p>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight mb-8">
                Một thập kỷ <br />
                <span
                  style={{
                    background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  đam mê ẩm thực
                </span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed font-light">{d.about_text}</p>

              <div className="mt-10 flex flex-wrap gap-6">
                {[
                  { num: '10+', text: 'Năm hoạt động' },
                  { num: '50+', text: 'Đầu bếp tài năng' },
                  { num: '200+', text: 'Món ăn đa dạng' },
                ].map(s => (
                  <div key={s.text} className="p-5 rounded-2xl border border-amber-500/15 bg-amber-500/5 flex items-center gap-4">
                    <p
                      className="text-3xl font-black"
                      style={{
                        background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {s.num}
                    </p>
                    <p className="text-gray-400 text-sm font-medium">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual card */}
            <div className="relative">
              <div className="w-full aspect-square max-w-sm mx-auto rounded-3xl bg-gradient-to-br from-amber-950/50 to-orange-950/30 border border-amber-500/10 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-4 rounded-2xl border border-amber-500/5" />
                <div className="text-center">
                  <div className="text-[120px] leading-none select-none filter drop-shadow-2xl">🍽️</div>
                  <p className="text-amber-400/50 text-sm font-bold uppercase tracking-widest mt-4">Fine Dining</p>
                </div>
              </div>
              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-2xl backdrop-blur-sm flex items-center gap-2">
                <span className="text-green-400 text-xs font-bold">✓ 100% Tươi ngon</span>
              </div>
              <div className="absolute -bottom-4 -left-4 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-2xl backdrop-blur-sm flex items-center gap-2">
                <span className="text-amber-400 text-xs font-bold">⭐ Đánh giá 4.9/5</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent via-amber-950/5 to-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-3">✦ Triết Lý ✦</p>
            <h2 className="text-4xl font-black text-white">{d.values_title}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map(v => (
              <div
                key={v.title}
                className={`group p-8 rounded-2xl border bg-gradient-to-br ${v.color} hover:scale-[1.03] transition-all duration-300 cursor-default`}
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">{v.icon}</div>
                <h3 className="font-black text-white text-base mb-3">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-3">✦ Gallery ✦</p>
            <h2 className="text-4xl font-black text-white">{d.gallery_title}</h2>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {galleryItems.length > 0 ? galleryItems.map((item, idx) => (
              <div
                key={idx}
                className={`${getSizeClass(idx)} aspect-square rounded-2xl bg-gradient-to-br from-amber-950/40 to-orange-950/20 border border-amber-500/10 flex flex-col items-center justify-center gap-3 hover:border-amber-500/30 hover:scale-[1.02] transition-all duration-300 group cursor-pointer overflow-hidden`}
              >
                <span className="text-6xl group-hover:scale-125 transition-transform duration-500 select-none">{item.emoji}</span>
                <div className="text-center px-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-amber-300 font-bold uppercase tracking-wider block">{item.label}</span>
                  {item.category && <span className="text-[10px] text-amber-500/50 mt-0.5 block">{item.category}</span>}
                </div>
              </div>
            )) : (
              // Fallback nếu chưa có dữ liệu
              ['🍜','🥗','🍲','🥘','🍱','🍣'].map((emoji, idx) => (
                <div key={idx} className={`${idx === 0 ? 'col-span-2 row-span-2' : ''} aspect-square rounded-2xl bg-gradient-to-br from-amber-950/40 to-orange-950/20 border border-amber-500/10 flex items-center justify-center hover:border-amber-500/30 hover:scale-[1.02] transition-all duration-300 group cursor-pointer`}>
                  <span className="text-6xl group-hover:scale-125 transition-transform duration-500 select-none">{emoji}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center p-20 rounded-3xl border border-amber-500/10 bg-gradient-to-br from-amber-950/30 to-orange-950/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.08),_transparent_70%)]" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">{d.cta_title}</h2>
            <p className="text-gray-400 text-lg mb-10 font-light">{d.cta_subtitle}</p>
            <Link
              href={`/${lang}/reservation`}
              className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black text-lg rounded-2xl shadow-2xl shadow-amber-500/30 transition-all hover:scale-105 active:scale-95"
            >
              <span>📅</span> {d.cta_btn}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-white/5 text-center">
        <div className="flex flex-wrap justify-center gap-8 mb-6 text-xs text-gray-700 font-medium">
          <Link href={`/${lang}/store`} className="hover:text-amber-500 transition-colors">Menu</Link>
          <Link href={`/${lang}/reservation`} className="hover:text-amber-500 transition-colors">Đặt bàn</Link>
          <Link href={`/${lang}/dashboard`} className="hover:text-amber-500 transition-colors">ERP System ↗</Link>
        </div>
        <p className="text-gray-700 text-xs">© 2026 Ban Hàng Restaurant · All rights reserved</p>
      </footer>
    </div>
  )
}
