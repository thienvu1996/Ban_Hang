'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { upsertItem } from '@/lib/item-actions'

interface Props {
  item?: any
  items: any[]
  categories: any[]
  taxes: any[]
  lang: string
  onClose: () => void
}

export default function ItemForm(props: Props) {
  const { item, items, categories, taxes, lang, onClose } = props
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    itemid: item?.itemid || '',
    itemname: item?.itemname || '',
    itemname_en: item?.itemname_en || '',
    description_vi: item?.description_vi || '',
    description_en: item?.description_en || '',
    categoryid: item?.categoryid || '',
    unit: item?.unit || '',
    vatid: item?.vatid || '',
    image_url: item?.image_url || '',
    emoji: item?.emoji || '',
    isservice: item?.isservice || false,
    isdisable: item?.isdisable || false,
  })
  const router = useRouter()

  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSug, setShowSug] = useState(false)

  const handleIdChange = (val: string) => {
    setFormData({ ...formData, itemid: val })
    if (val.length > 0 && !item) {
      const filtered = items?.filter((i: any) => 
        i.itemid.toLowerCase().includes(val.toLowerCase()) || 
        i.itemname.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 5) || []
      setSuggestions(filtered)
      setShowSug(true)
    } else {
      setSuggestions([])
      setShowSug(false)
    }
  }

  const selectSuggestion = (s: any) => {
    setFormData({
      itemid: s.itemid,
      itemname: s.itemname,
      itemname_en: s.itemname_en || '',
      description_vi: s.description_vi || '',
      description_en: s.description_en || '',
      categoryid: s.categoryid,
      unit: s.unit,
      vatid: s.vatid,
      image_url: s.image_url || '',
      emoji: s.emoji || '',
      isservice: s.isservice,
      isdisable: s.isdisable,
    })
    setSuggestions([])
    setShowSug(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await upsertItem(formData, lang)
    if (res.error) {
      alert(res.error)
    } else {
      onClose()
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <h2 className="text-lg font-bold flex items-center gap-2">
             <span className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-500 flex items-center justify-center text-sm">📦</span>
             {item ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5 relative">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">Mã hàng</label>
              <input
                required
                disabled={!!item}
                value={formData.itemid}
                onChange={e => handleIdChange(e.target.value)}
                onBlur={() => setTimeout(() => setShowSug(false), 200)}
                onFocus={() => formData.itemid && !item && setShowSug(true)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all disabled:opacity-50"
                placeholder="Nhập mã hàng..."
                autoComplete="off"
              />
              
              {/* Autocomplete Dropdown */}
              {showSug && suggestions.length > 0 && (
                <div className="absolute top-[calc(100%+4px)] left-0 right-[-100%] bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-[60] overflow-hidden max-w-[400px]">
                  <div className="p-2 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Gợi ý sản phẩm</span>
                    <span className="text-[10px] text-blue-500 font-bold">{suggestions.length} kết quả</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-white/5 font-medium">
                    {suggestions.map(s => (
                      <button
                        key={s.itemid}
                        type="button"
                        onClick={() => selectSuggestion(s)}
                        className="w-full px-4 py-3 text-left hover:bg-blue-600/10 transition-colors flex items-center gap-3 group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-all">📦</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-bold truncate">{s.itemname}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-blue-500 font-mono font-black">{s.itemid}</span>
                            <span className="text-[10px] text-gray-600">·</span>
                            <span className="text-[10px] text-gray-500">ĐVT: {s.unit}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">ĐVT</label>
              <input
                required
                value={formData.unit}
                onChange={e => setFormData({ ...formData, unit: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                placeholder="Cái, Bộ, Kg..."
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">Tên sản phẩm</label>
            <input
              required
              value={formData.itemname}
              onChange={e => setFormData({ ...formData, itemname: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
              placeholder="Nhập tên hàng hoá..."
            />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">Danh mục</label>
              <select
                required
                value={formData.categoryid}
                onChange={e => setFormData({ ...formData, categoryid: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
              >
                <option value="" disabled className="bg-[#111]">Chọn danh mục</option>
                {categories.map(c => (
                  <option key={c.categoryid} value={c.categoryid} className="bg-[#111]">{c.categoryname}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-bold uppercase tracking-tight">Thuế VAT</label>
              <select
                required
                value={formData.vatid}
                onChange={e => setFormData({ ...formData, vatid: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
              >
                <option value="" disabled className="bg-[#111]">Chọn mức thuế</option>
                {taxes.map(t => (
                  <option key={t.vatid} value={t.vatid} className="bg-[#111]">{t.vatpercent}%</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={formData.isservice}
                onChange={e => setFormData({ ...formData, isservice: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 bg-white/5 accent-blue-600 transition-all cursor-pointer"
              />
              <span className="text-xs font-bold text-gray-500 group-hover:text-white transition-colors uppercase tracking-tight">Là dịch vụ</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={formData.isdisable}
                onChange={e => setFormData({ ...formData, isdisable: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 bg-white/5 accent-red-600 transition-all cursor-pointer"
              />
              <span className="text-xs font-bold text-gray-500 group-hover:text-white transition-colors uppercase tracking-tight">Ngừng KD</span>
            </label>
          </div>

          {/* Menu Settings Section */}
          <div className="pt-6 border-t border-white/5 space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-4 bg-orange-500 rounded-full"></div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500/80">Cấu hình Thực đơn (Menu)</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Tên tiếng Anh</label>
                <input
                  value={formData.itemname_en}
                  onChange={e => setFormData({ ...formData, itemname_en: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                  placeholder="English name..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Emoji / Icon</label>
                <input
                  value={formData.emoji}
                  onChange={e => setFormData({ ...formData, emoji: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                  placeholder="🍕, ☕, 🍹..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">URL Hình ảnh</label>
              <input
                value={formData.image_url}
                onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-mono"
                placeholder="https://..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Mô tả (VI)</label>
                <textarea
                  value={formData.description_vi}
                  onChange={e => setFormData({ ...formData, description_vi: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all h-20 resize-none"
                  placeholder="Mô tả món ăn bằng tiếng Việt..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Mô tả (EN)</label>
                <textarea
                  value={formData.description_en}
                  onChange={e => setFormData({ ...formData, description_en: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all h-20 resize-none"
                  placeholder="English description..."
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 font-bold rounded-xl text-xs uppercase tracking-widest transition-all active:scale-95"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
