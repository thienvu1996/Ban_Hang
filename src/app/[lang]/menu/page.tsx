'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Category {
  categoryid: string
  categoryname: string
  sort_order?: number
}

interface MenuItem {
  itemid: string
  itemname: string
  itemname_en?: string
  description_vi?: string
  description_en?: string
  price: number
  categoryid: string
  emoji?: string
  image_url?: string
  isdisable: boolean
  created_at?: string
}



const EMPTY_ITEM: Omit<MenuItem, 'itemid' | 'created_at'> = {
  itemname: '',
  itemname_en: '',
  description_vi: '',
  description_en: '',
  price: 0,
  categoryid: '',
  emoji: '☕',
  image_url: '',
  isdisable: false,
}

export default function MenuManagementPage({ params }: { params: Promise<{ lang: string }> }) {
  const [lang, setLang] = useState('vi')
  const [items, setItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filterCat, setFilterCat] = useState('all')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  // Modal state
  const [modal, setModal] = useState<'none' | 'item' | 'category' | 'delete'>('none')
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null)
  const [formData, setFormData] = useState(EMPTY_ITEM)

  // Category modal
  const [catForm, setCatForm] = useState({ categoryid: '', categoryname: '', sort_order: 0 })
  const [editingCat, setEditingCat] = useState<Category | null>(null)

  const supabase = createClient()

  useEffect(() => {
    params.then(p => setLang(p.lang || 'vi'))
  }, [params])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [itemsRes, catsRes] = await Promise.all([
      supabase.from('rb_itemtbl').select('*').order('created_at', { ascending: false }),
      supabase.from('rb_categorytbl').select('*').order('sort_order')
    ])
    if (itemsRes.data) setItems(itemsRes.data)
    if (catsRes.data) setCategories(catsRes.data)
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchData() }, [fetchData])

  const openAddItem = () => {
    setEditingItem(null)
    setFormData({ ...EMPTY_ITEM, categoryid: categories[0]?.categoryid || '' })
    setModal('item')
  }

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      itemname: item.itemname,
      itemname_en: item.itemname_en || '',
      description_vi: item.description_vi || '',
      description_en: item.description_en || '',
      price: item.price,
      categoryid: item.categoryid,
      emoji: item.emoji || '☕',
      image_url: item.image_url || '',
      isdisable: item.isdisable,
    })
    setModal('item')
  }

  const handleSaveItem = async () => {
    if (!formData.itemname.trim()) return
    setSaving(true)
    try {
      if (editingItem) {
        await supabase.from('rb_itemtbl').update(formData).eq('itemid', editingItem.itemid)
      } else {
        await supabase.from('rb_itemtbl').insert(formData)
      }
      setModal('none')
      await fetchData()
    } finally {
      setSaving(false)
    }
  }

  const handleToggleDisable = async (item: MenuItem) => {
    await supabase.from('rb_itemtbl').update({ isdisable: !item.isdisable }).eq('itemid', item.itemid)
    setItems(prev => prev.map(i => i.itemid === item.itemid ? { ...i, isdisable: !i.isdisable } : i))
  }

  const handleDeleteItem = async () => {
    if (!deletingItem) return
    setSaving(true)
    await supabase.from('rb_itemtbl').delete().eq('itemid', deletingItem.itemid)
    setModal('none')
    setDeletingItem(null)
    await fetchData()
    setSaving(false)
  }

  const handleSaveCat = async () => {
    if (!catForm.categoryname.trim()) return
    setSaving(true)
    try {
      if (editingCat) {
        await supabase.from('rb_categorytbl').update({ categoryname: catForm.categoryname, sort_order: catForm.sort_order }).eq('categoryid', editingCat.categoryid)
      } else {
        if (!catForm.categoryid.trim()) return
        await supabase.from('rb_categorytbl').insert(catForm)
      }
      setModal('none')
      await fetchData()
    } finally {
      setSaving(false)
    }
  }

  const openAddCat = () => {
    setEditingCat(null)
    setCatForm({ categoryid: '', categoryname: '', sort_order: categories.length + 1 })
    setModal('category')
  }

  const openEditCat = (cat: Category) => {
    setEditingCat(cat)
    setCatForm({ categoryid: cat.categoryid, categoryname: cat.categoryname, sort_order: cat.sort_order || 0 })
    setModal('category')
  }

  const filteredItems = items.filter(item => {
    const matchCat = filterCat === 'all' || item.categoryid === filterCat
    const matchSearch = !search || 
      item.itemname.toLowerCase().includes(search.toLowerCase()) ||
      (item.itemname_en || '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const stats = {
    total: items.length,
    active: items.filter(i => !i.isdisable).length,
    disabled: items.filter(i => i.isdisable).length,
    categories: categories.length,
  }

  const getCategoryName = (id: string) => categories.find(c => c.categoryid === id)?.categoryname || id

  return (
    <div className="min-h-screen p-6 lg:p-8" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">🍽️ Quản lý Thực đơn</h1>
          <p className="text-sm text-gray-500 mt-1">Thêm, sửa, ẩn/hiện các món ăn trong thực đơn</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openAddCat}
            className="px-4 py-2.5 rounded-xl text-xs font-black border border-white/10 text-gray-300 hover:bg-white/5 transition-all"
          >
            + Danh mục
          </button>
          <button
            onClick={openAddItem}
            className="px-5 py-2.5 rounded-xl text-xs font-black text-black transition-all hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}
          >
            + Thêm món
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Tổng món', value: stats.total, icon: '📋', color: '#f59e0b' },
          { label: 'Đang bán', value: stats.active, icon: '✅', color: '#22c55e' },
          { label: 'Đã ẩn', value: stats.disabled, icon: '🚫', color: '#ef4444' },
          { label: 'Danh mục', value: stats.categories, icon: '📁', color: '#8b5cf6' },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-white/5 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{s.label}</span>
              <span className="text-lg">{s.icon}</span>
            </div>
            <p className="text-3xl font-black" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm kiếm món ăn..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50"
          />
        </div>
        {/* Cat filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterCat('all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${filterCat === 'all' ? 'text-black' : 'text-gray-400 bg-white/5 hover:bg-white/10'}`}
            style={filterCat === 'all' ? { background: 'linear-gradient(135deg, #d97706, #f59e0b)' } : {}}
          >
            Tất cả ({items.length})
          </button>
          {categories.map(cat => {
            const count = items.filter(i => i.categoryid === cat.categoryid).length
            return (
              <button
                key={cat.categoryid}
                onClick={() => setFilterCat(cat.categoryid)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${filterCat === cat.categoryid ? 'text-black' : 'text-gray-400 bg-white/5 hover:bg-white/10'}`}
                style={filterCat === cat.categoryid ? { background: 'linear-gradient(135deg, #d97706, #f59e0b)' } : {}}
              >
                {cat.categoryname} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-52 rounded-2xl bg-white/5" />)}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 text-gray-600">
          <p className="text-4xl mb-3">🍽️</p>
          <p className="font-bold">Chưa có món nào</p>
          <p className="text-sm mt-1">Nhấn &quot;+ Thêm món&quot; để bắt đầu</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map(item => (
            <div
              key={item.itemid}
              className={`rounded-2xl border overflow-hidden transition-all group ${item.isdisable ? 'opacity-50 border-white/5 bg-white/3' : 'border-white/8 bg-white/5 hover:border-amber-500/20 hover:bg-white/8'}`}
            >
              {/* Image/Emoji */}
              <div className="h-28 flex items-center justify-center text-5xl relative" style={{ background: 'rgba(255,255,255,0.03)' }}>
                {item.image_url
                  ? <img src={item.image_url} alt={item.itemname} className="w-full h-full object-cover" />
                  : <span>{item.emoji || '🍽️'}</span>
                }
                {/* Status badge */}
                {item.isdisable && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-black bg-red-500/20 text-red-400 border border-red-500/20">
                    ẨN
                  </span>
                )}
                {/* Action overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                  <button
                    onClick={() => openEditItem(item)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-black text-[10px] font-black"
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    onClick={() => handleToggleDisable(item)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black ${item.isdisable ? 'bg-green-500 text-black' : 'bg-white/20 text-white'}`}
                  >
                    {item.isdisable ? '👁️ Hiện' : '🚫 Ẩn'}
                  </button>
                  <button
                    onClick={() => { setDeletingItem(item); setModal('delete') }}
                    className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-[10px] font-black"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="p-4 space-y-2">
                <div>
                  <p className="font-black text-white text-sm line-clamp-1">{item.itemname}</p>
                  {item.itemname_en && <p className="text-[10px] text-gray-600 line-clamp-1">{item.itemname_en}</p>}
                </div>
                <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{item.description_vi || '—'}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-black text-amber-500">{(item.price || 0).toLocaleString('vi-VN')}₫</span>
                  <span className="text-[9px] font-black text-gray-600 bg-white/5 px-2 py-1 rounded-lg uppercase tracking-wide">
                    {getCategoryName(item.categoryid)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===== MODAL: Add/Edit Item ===== */}
      {modal === 'item' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModal('none')} />
          <div className="relative w-full max-w-lg bg-[#13100d] border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <h3 className="font-black text-white text-base">
                {editingItem ? '✏️ Chỉnh sửa món' : '➕ Thêm món mới'}
              </h3>
              <button onClick={() => setModal('none')} className="text-gray-500 hover:text-white transition-colors text-lg">✕</button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Emoji Input */}
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Icon (Emoji)</label>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl flex-shrink-0">
                    {formData.emoji || '🍽️'}
                  </div>
                  <input
                    value={formData.emoji}
                    onChange={e => setFormData(f => ({ ...f, emoji: e.target.value }))}
                    placeholder="Nhập hoặc dán emoji vào đây..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                    maxLength={8}
                  />
                </div>
                <p className="text-[10px] text-gray-600 mt-1.5 px-1">Gõ emoji trực tiếp hoặc copy từ <a href="https://emojipedia.org" target="_blank" className="text-amber-600 hover:text-amber-500">emojipedia.org</a></p>
              </div>

              {/* Name VI/EN */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Tên món (VN) *</label>
                  <input
                    value={formData.itemname}
                    onChange={e => setFormData(f => ({ ...f, itemname: e.target.value }))}
                    placeholder="Cà Phê Sữa Đá"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Tên món (EN)</label>
                  <input
                    value={formData.itemname_en}
                    onChange={e => setFormData(f => ({ ...f, itemname_en: e.target.value }))}
                    placeholder="Iced Milk Coffee"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Mô tả (VN)</label>
                  <textarea
                    value={formData.description_vi}
                    onChange={e => setFormData(f => ({ ...f, description_vi: e.target.value }))}
                    rows={2}
                    placeholder="Hương vị đậm đà..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Mô tả (EN)</label>
                  <textarea
                    value={formData.description_en}
                    onChange={e => setFormData(f => ({ ...f, description_en: e.target.value }))}
                    rows={2}
                    placeholder="Rich bold flavor..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all resize-none"
                  />
                </div>
              </div>

              {/* Price + Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Giá (₫) *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={e => setFormData(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                    placeholder="35000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Danh mục *</label>
                  <select
                    value={formData.categoryid}
                    onChange={e => setFormData(f => ({ ...f, categoryid: e.target.value }))}
                    className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map(c => (
                      <option key={c.categoryid} value={c.categoryid}>{c.categoryname}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">URL Hình ảnh (tuỳ chọn)</label>
                <input
                  value={formData.image_url}
                  onChange={e => setFormData(f => ({ ...f, image_url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                />
              </div>

              {/* Disable toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={formData.isdisable}
                    onChange={e => setFormData(f => ({ ...f, isdisable: e.target.checked }))}
                    className="sr-only"
                  />
                  <div className={`w-10 h-5 rounded-full transition-all ${formData.isdisable ? 'bg-red-500' : 'bg-white/10'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${formData.isdisable ? 'left-5' : 'left-0.5'}`} />
                  </div>
                </div>
                <span className="text-sm text-gray-400 font-bold">Ẩn món này khỏi thực đơn</span>
              </label>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 px-6 py-4 border-t border-white/5">
              <button
                onClick={() => setModal('none')}
                className="flex-1 py-3 rounded-xl text-sm font-black text-gray-400 bg-white/5 hover:bg-white/10 transition-all"
              >
                Huỷ
              </button>
              <button
                onClick={handleSaveItem}
                disabled={saving || !formData.itemname.trim() || !formData.categoryid}
                className="flex-1 py-3 rounded-xl text-sm font-black text-black transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100"
                style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}
              >
                {saving ? 'Đang lưu...' : editingItem ? 'Cập nhật' : 'Thêm món'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: Category ===== */}
      {modal === 'category' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModal('none')} />
          <div className="relative w-full max-w-sm bg-[#13100d] border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <h3 className="font-black text-white text-base">
                {editingCat ? '✏️ Sửa danh mục' : '📁 Thêm danh mục'}
              </h3>
              <button onClick={() => setModal('none')} className="text-gray-500 hover:text-white text-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {!editingCat && (
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">ID Danh mục *</label>
                  <input
                    value={catForm.categoryid}
                    onChange={e => setCatForm(f => ({ ...f, categoryid: e.target.value.toUpperCase() }))}
                    placeholder="COFFEE"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-amber-500 transition-all"
                  />
                  <p className="text-[10px] text-gray-600 mt-1 px-1">Dùng chữ in hoa, không dấu, không khoảng trắng</p>
                </div>
              )}
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Tên danh mục *</label>
                <input
                  value={catForm.categoryname}
                  onChange={e => setCatForm(f => ({ ...f, categoryname: e.target.value }))}
                  placeholder="Cà Phê"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Thứ tự hiển thị</label>
                <input
                  type="number"
                  value={catForm.sort_order}
                  onChange={e => setCatForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-all"
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-white/5">
              <button onClick={() => setModal('none')} className="flex-1 py-3 rounded-xl text-sm font-black text-gray-400 bg-white/5 hover:bg-white/10 transition-all">Huỷ</button>
              <button
                onClick={handleSaveCat}
                disabled={saving || !catForm.categoryname.trim() || (!editingCat && !catForm.categoryid.trim())}
                className="flex-1 py-3 rounded-xl text-sm font-black text-black transition-all hover:scale-[1.02] disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}
              >
                {saving ? 'Đang lưu...' : editingCat ? 'Cập nhật' : 'Thêm'}
              </button>
            </div>

            {/* Category list */}
            {categories.length > 0 && (
              <div className="px-6 pb-6">
                <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-3">Danh mục hiện có</p>
                <div className="space-y-1.5">
                  {categories.map(cat => (
                    <div key={cat.categoryid} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-xl">
                      <div>
                        <span className="text-sm font-bold text-white">{cat.categoryname}</span>
                        <span className="text-[10px] text-gray-600 ml-2 font-mono">{cat.categoryid}</span>
                      </div>
                      <button onClick={() => openEditCat(cat)} className="text-amber-500 text-xs font-black hover:text-amber-400">Sửa</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== MODAL: Confirm Delete ===== */}
      {modal === 'delete' && deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModal('none')} />
          <div className="relative w-full max-w-xs bg-[#13100d] border border-red-500/20 rounded-3xl shadow-2xl p-6 text-center">
            <p className="text-4xl mb-3">🗑️</p>
            <h3 className="font-black text-white text-base mb-2">Xoá món ăn?</h3>
            <p className="text-sm text-gray-400 mb-5">
              Bạn có chắc muốn xoá <span className="text-white font-bold">{deletingItem.itemname}</span>? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setModal('none')} className="flex-1 py-3 rounded-xl text-sm font-black text-gray-400 bg-white/5 hover:bg-white/10 transition-all">Huỷ</button>
              <button onClick={handleDeleteItem} disabled={saving} className="flex-1 py-3 rounded-xl text-sm font-black text-white bg-red-500 hover:bg-red-600 transition-all disabled:opacity-50">
                {saving ? 'Đang xoá...' : 'Xoá'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
