'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

interface MenuItem {
  itemid: string
  itemname: string
  itemname_en?: string
  description_vi?: string
  description_en?: string
  price?: number
  categoryid: string
  emoji?: string
  image_url?: string
}

interface Category {
  categoryid: string
  categoryname: string
}

interface CartItem {
  id: string
  name: string
  price: number
  emoji: string
  qty: number
}

const TABLES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  available: ![2, 5, 8].includes(i + 1),
  seats: i < 4 ? 2 : i < 8 ? 4 : 6
}))

export default function OrderPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: initialLang } = React.use(params)
  const [lang, setLang] = useState<'vi' | 'en'>(initialLang as any || 'vi')
  const [items, setItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [category, setCategory] = useState('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [view, setView] = useState<'menu' | 'table' | 'cart'>('menu')
  const [selectedTable, setSelectedTable] = useState<number | null>(null)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [time, setTime] = useState('18:00')
  const [guests, setGuests] = useState(2)
  const [note, setNote] = useState('')
  const [showCart, setShowCart] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const isVi = lang === 'vi'
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [itemsRes, catsRes] = await Promise.all([
        supabase.from('rb_itemtbl').select('*').eq('isdisable', false),
        supabase.from('rb_categorytbl').select('*').order('sort_order')
      ])
      
      if (itemsRes.data) setItems(itemsRes.data)
      if (catsRes.data) setCategories(catsRes.data)
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  const toggleLang = () => {
    const next = lang === 'vi' ? 'en' : 'vi'
    setLang(next)
  }

  const filtered = category === 'all' ? items : items.filter(i => i.categoryid === category)
  const totalItems = cart.reduce((s, c) => s + c.qty, 0)
  const totalPrice = cart.reduce((s, c) => s + (c.price || 0) * c.qty, 0)

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.itemid)
      if (existing) return prev.map(c => c.id === item.itemid ? { ...c, qty: c.qty + 1 } : c)
      return [
        ...prev, 
        { 
          id: item.itemid, 
          name: isVi ? item.itemname : (item.itemname_en || item.itemname), 
          price: item.price || 0, 
          emoji: item.emoji || '🍽️', 
          qty: 1 
        }
      ]
    })
  }

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === id)
      if (!existing) return prev
      if (existing.qty <= 1) return prev.filter(c => c.id !== id)
      return prev.map(c => c.id === id ? { ...c, qty: c.qty - 1 } : c)
    })
  }

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTable) return
    
    setSubmitting(true)
    const { error } = await supabase.from('rb_reservationtbl').insert({
      guestname: name,
      phone,
      resdate: date,
      restime: time,
      partysize: guests,
      tableid: `T${selectedTable.toString().padStart(2, '0')}`,
      note: note || null,
      status: 'pending'
    })

    if (!error) {
      setOrderPlaced(true)
      setCart([])
      setName('')
      setPhone('')
      setNote('')
    }
    setSubmitting(false)
  }

  const cartQtyForItem = (id: string) => cart.find(c => c.id === id)?.qty ?? 0

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c0c 0%, #1a1208 50%, #0f0c0c 100%)', fontFamily: "'Inter', sans-serif" }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b" style={{ background: 'rgba(15,12,12,0.9)', borderColor: 'rgba(255,180,50,0.1)' }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-black" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>☕</div>
            <div>
              <p className="font-black text-white text-sm leading-none">BAN HÀNG CAFE</p>
              <p className="text-[10px] font-bold" style={{ color: '#f59e0b' }}>{isVi ? 'Cà phê & Ẩm thực' : 'Coffee & Cuisine'}</p>
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-1">
            {[
              { id: 'menu', label: isVi ? 'Thực đơn' : 'Menu', icon: '🍽️' },
              { id: 'table', label: isVi ? 'Đặt bàn' : 'Reserve', icon: '🪑' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setView(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  view === tab.id
                    ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
                style={view === tab.id ? { background: 'rgba(245,158,11,0.2)', color: '#f59e0b' } : {}}
              >{tab.icon} {tab.label}</button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className="px-3 py-1.5 rounded-xl text-xs font-black border transition-all" style={{ borderColor: 'rgba(245,158,11,0.3)', color: '#f59e0b' }}>
              {lang === 'vi' ? 'EN' : 'VI'}
            </button>
            <button onClick={() => setShowCart(!showCart)} className="relative px-4 py-2 rounded-xl font-black text-xs text-white transition-all flex items-center gap-2" style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}>
              🛒 {totalItems > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center" style={{ background: '#ef4444' }}>{totalItems}</span>}
              {isVi ? 'Giỏ hàng' : 'Cart'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 pb-20 pt-10">
        {/* Hero Section */}
        {view === 'menu' && (
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">
              BAN HÀNG <span style={{ color: '#f59e0b' }}>CAFE</span>
            </h1>
            <p className="text-gray-400 text-sm">{isVi ? 'Hương vị đích thực từ trái tim' : 'Authentic flavors from the heart'}</p>
          </div>
        )}

        {/* Categories */}
        {view === 'menu' && (
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8">
            <button onClick={() => setCategory('all')} 
              className={`px-6 py-3 rounded-2xl text-xs font-black transition-all whitespace-nowrap ${category === 'all' ? 'text-white' : 'text-gray-400 bg-white/5'}`}
              style={category === 'all' ? { background: 'linear-gradient(135deg, #d97706, #f59e0b)' } : {}}
            >🍽️ {isVi ? 'Tất cả' : 'All'}</button>
            {categories.map(cat => (
              <button key={cat.categoryid} onClick={() => setCategory(cat.categoryid)}
                className={`px-6 py-3 rounded-2xl text-xs font-black transition-all whitespace-nowrap ${category === cat.categoryid ? 'text-white' : 'text-gray-400 bg-white/5'}`}
                style={category === cat.categoryid ? { background: 'linear-gradient(135deg, #d97706, #f59e0b)' } : {}}
              >✨ {cat.categoryname}</button>
            ))}
          </div>
        )}

        {/* Menu Grid */}
        {view === 'menu' && (
          loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
              {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-40 rounded-3xl bg-white/5" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {filtered.map(item => {
                const qty = cartQtyForItem(item.itemid)
                return (
                  <div key={item.itemid} className="bg-white/5 rounded-3xl border border-white/5 overflow-hidden p-4 space-y-3">
                     <div className="h-24 flex items-center justify-center text-4xl">
                        {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover rounded-2xl" /> : (item.emoji || '☕')}
                     </div>
                     <h3 className="font-bold text-white text-sm line-clamp-1">{isVi ? item.itemname : (item.itemname_en || item.itemname)}</h3>
                     <p className="text-[10px] text-gray-500 line-clamp-2 h-7">{isVi ? item.description_vi : (item.description_en || '')}</p>
                     <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-amber-500">{(item.price || 0).toLocaleString('vi-VN')}₫</span>
                        {qty > 0 ? (
                           <div className="flex items-center gap-2">
                              <button onClick={() => removeFromCart(item.itemid)} className="w-6 h-6 rounded-lg bg-red-500/20 text-red-500 text-xs font-black">−</button>
                              <span className="text-white text-xs font-black">{qty}</span>
                              <button onClick={() => addToCart(item)} className="w-6 h-6 rounded-lg bg-amber-500 text-black text-xs font-black">+</button>
                           </div>
                        ) : (
                           <button onClick={() => addToCart(item)} className="px-3 py-1 rounded-lg bg-amber-500 text-black text-[10px] font-black">{isVi ? '+ Thêm' : '+ Add'}</button>
                        )}
                     </div>
                  </div>
                )
              })}
            </div>
          )
        )}

        {/* Reservation View */}
        {view === 'table' && (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-black text-white">🪑 {isVi ? 'Đặt bàn của bạn' : 'Reserve your Table'}</h2>
              <p className="text-gray-400 text-sm">{isVi ? 'Chọn vị trí yêu thích' : 'Pick your favorite spot'}</p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              {TABLES.map(t => (
                <button key={t.id} onClick={() => setSelectedTable(t.id)} 
                  className={`p-6 rounded-2xl border transition-all ${selectedTable === t.id ? 'border-amber-500 bg-amber-500/10 text-amber-500' : 'border-white/5 bg-white/5 text-gray-400'}`}
                >
                  <p className="font-black text-lg">Bàn {t.id}</p>
                  <p className="text-[10px] font-bold uppercase opacity-60">{t.seats} {isVi ? 'chỗ' : 'seats'}</p>
                </button>
              ))}
            </div>

            {selectedTable && !orderPlaced && (
              <form onSubmit={handleOrder} className="bg-white/5 p-8 rounded-[2.5rem] border border-amber-500/20 space-y-5 shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Họ và tên' : 'Full Name'}</label>
                    <input required placeholder={isVi ? 'Nhập tên của bạn' : 'Enter your name'} value={name} onChange={e => setName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Số điện thoại' : 'Phone'}</label>
                    <input required placeholder={isVi ? 'Nhập số điện thoại' : 'Enter phone'} value={phone} onChange={e => setPhone(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Ngày' : 'Date'}</label>
                    <input type="date" required value={date} onChange={e => setDate(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Giờ' : 'Time'}</label>
                    <input type="time" required value={time} onChange={e => setTime(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Số khách' : 'Guests'}</label>
                    <input type="number" min="1" max="20" required value={guests} onChange={e => setGuests(parseInt(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">{isVi ? 'Ghi chú thêm' : 'Special Note'}</label>
                  <textarea rows={2} placeholder={isVi ? 'Yêu cầu đặc biệt (ví dụ: ngồi cạnh cửa sổ...)' : 'Special requests...'} value={note} onChange={e => setNote(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all resize-none" />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 py-4 rounded-2xl font-black text-black text-sm tracking-widest uppercase hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                >
                  {submitting ? (isVi ? 'ĐANG XỬ LÝ...' : 'PROCESSING...') : (isVi ? 'XÁC NHẬN ĐẶT BÀN' : 'CONFIRM RESERVATION')}
                </button>
              </form>
            )}

            {orderPlaced && (
               <div className="text-center bg-white/5 p-10 rounded-3xl border border-green-500/20">
                  <p className="text-4xl mb-4">🎉</p>
                  <h3 className="text-xl font-black text-white">{isVi ? 'Đã nhận thông tin!' : 'Received!'}</h3>
                  <p className="text-gray-400 text-sm mt-2">{isVi ? 'Chúng tôi sẽ gọi cho bạn ngay.' : 'We will call you shortly.'}</p>
                  <button onClick={() => {setOrderPlaced(false); setView('menu')}} className="mt-6 text-amber-500 font-bold text-sm underline">{isVi ? 'Quay lại Thực đơn' : 'Back to Menu'}</button>
               </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-10 pb-10 border-t border-white/5 text-center">
          <p className="text-gray-500 text-[10px] font-medium uppercase tracking-[0.3em] mb-6">
            © 2024 Ban Hàng Restaurant · {isVi ? 'Ẩm Thực Tận Tâm' : 'Cuisine with Heart'}
          </p>
          <Link 
            href={`/${lang}/login`}
            className="inline-flex items-center gap-2 text-[10px] font-black text-gray-700 hover:text-amber-500 transition-colors uppercase tracking-[0.2em] border border-white/5 px-4 py-2 rounded-full"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Staff Login
          </Link>
        </footer>
      </div>

      {/* Cart Slider */}
      {showCart && (
         <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCart(false)} />
            <div className="relative w-full max-w-sm bg-[#13100d] border-l border-white/10 h-full flex flex-col p-6">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-white">🛒 {isVi ? 'Giỏ hàng' : 'Cart'}</h3>
                  <button onClick={() => setShowCart(false)} className="text-gray-500 text-xl">✕</button>
               </div>
               <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide">
                  {cart.map(c => (
                     <div key={c.id} className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl">
                        <span className="text-2xl">{c.emoji}</span>
                        <div className="flex-1 min-w-0">
                           <p className="text-white text-xs font-bold truncate">{c.name}</p>
                           <p className="text-amber-500 text-[10px] font-black">{c.price.toLocaleString('vi-VN')}₫</p>
                        </div>
                        <div className="flex items-center gap-2">
                           <button onClick={() => removeFromCart(c.id)} className="w-6 h-6 rounded-lg bg-white/5 text-white">-</button>
                           <span className="text-white text-xs">{c.qty}</span>
                           <button onClick={() => addToCart(items.find(i => i.itemid === c.id)!)} className="w-6 h-6 rounded-lg bg-white/5 text-white">+</button>
                        </div>
                     </div>
                  ))}
               </div>
               <div className="pt-6 border-t border-white/5 mt-6">
                  <div className="flex justify-between items-center mb-4">
                     <span className="text-gray-500 font-bold">{isVi ? 'Tổng tiền' : 'Total'}</span>
                     <span className="text-xl font-black text-amber-500">{totalPrice.toLocaleString('vi-VN')}₫</span>
                  </div>
                  <button onClick={() => {setView('table'); setShowCart(false)}} className="w-full bg-amber-500 py-4 rounded-2xl text-black font-black">{isVi ? 'ĐẶT BÀN NGAY' : 'ORDER NOW'}</button>
               </div>
            </div>
         </div>
      )}
    </div>
  )
}
