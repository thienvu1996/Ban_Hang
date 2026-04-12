import Link from 'next/link'
import { getDictionary, Locale } from '@/app/[lang]/dictionaries'
import ReservationForm from '@/components/reservation/ReservationForm'

export async function generateMetadata({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  return {
    title: `${dict.reservation.title} | Ban Hàng ERP`,
    description: dict.reservation.subtitle,
  }
}

export default async function ReservationPage({ params }: { params: { lang: string } }) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  const d = dict.reservation

  return (
    <div className="min-h-screen bg-[#080a08] text-white">

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${lang}/store`} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-lg shadow-lg shadow-green-500/20">
              📅
            </div>
            <div>
              <span className="font-black text-sm tracking-tight uppercase text-white">Ban Hàng</span>
              <span className="block text-[10px] font-bold tracking-[0.15em] text-green-400">ĐẶT BÀN</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link href={`/${lang}/store`} className="text-xs text-gray-400 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">
              📋 Menu
            </Link>
            <Link href={`/${lang}/restaurant`} className="text-xs text-gray-400 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">
              🍽️ Về chúng tôi
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Banner nhỏ */}
      <div className="relative pt-16 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-green-950/30 via-emerald-950/10 to-[#080a08]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.06),_transparent_70%)]" />
        {/* Animated background dots */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(rgba(34,197,94,0.8) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Xác nhận trong 30 phút
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter leading-none mb-4">
            <span className="text-white">{d.title}</span>
          </h1>
          <p className="text-gray-500 text-lg font-light">{d.subtitle}</p>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-4xl mx-auto px-6 mb-12">
        <div className="flex items-center justify-center gap-0">
          {[
            { num: '01', label: 'Điền thông tin', active: true },
            { num: '02', label: 'Xác nhận', active: false },
            { num: '03', label: 'Chào đón', active: false },
          ].map((step, idx) => (
            <div key={step.num} className="flex items-center">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black border ${
                  step.active
                    ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/30'
                    : 'border-white/10 text-gray-700'
                }`}>
                  {step.num}
                </div>
                <span className={`text-sm font-bold hidden sm:block ${step.active ? 'text-white' : 'text-gray-700'}`}>{step.label}</span>
              </div>
              {idx < 2 && (
                <div className="w-16 sm:w-24 h-px bg-white/5 mx-4" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Form Area */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        <ReservationForm dict={d} />
      </div>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-white/5 text-center">
        <p className="text-gray-700 text-xs">
          © 2026 Ban Hàng Restaurant ·{' '}
          <Link href={`/${lang}/store`} className="hover:text-green-500 transition-colors">Menu</Link>
          {' · '}
          <Link href={`/${lang}/restaurant`} className="hover:text-green-500 transition-colors">Về chúng tôi</Link>
        </p>
      </footer>
    </div>
  )
}
