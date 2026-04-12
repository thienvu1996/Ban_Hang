'use client'

import { useState } from 'react'
import ItemForm from './ItemForm'
import { deleteItem } from '@/lib/item-actions'

interface Props {
  initialItems: any[]
  categories: any[]
  taxes: any[]
  lang: string
  dict: any
}

export default function ItemsClient({ initialItems, categories, taxes, lang, dict }: Props) {
  const [items, setItems] = useState(initialItems)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setIsFormOpen(true)
  }

  const handleDelete = async (itemId: string) => {
    if (confirm('Bạn có chắc chắn muốn ngừng kinh doanh sản phẩm này?')) {
      const res = await deleteItem(itemId, lang)
      if (res.error) alert(res.error)
      else window.location.reload()
    }
  }

  const filteredItems = items.filter(i => 
    i.itemname?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.itemid.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const catMap: any = {}
  categories.forEach(c => catMap[c.categoryid] = c.categoryname)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-card/50 border border-border-custom rounded-2xl">
        <div className="relative w-80">
          <input
            type="text"
            placeholder="Tìm theo mã hoặc tên hàng..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-card border border-border-custom rounded-xl px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-3.5 text-gray-500"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
        <button
          onClick={() => { setEditingItem(null); setIsFormOpen(true); }}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Thêm sản phẩm
        </button>
      </div>

      <div className="bg-card border border-border-custom rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">Mã hàng</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">Tên sản phẩm</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">ĐVT</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">Danh mục</th>
                <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-gray-500">Loại</th>
                <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-gray-500">Trạng thái</th>
                <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-gray-500">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-foreground font-medium">
              {filteredItems.map(item => (
                <tr key={item.itemid} className="hover:bg-white/10 transition-colors group">
                  <td className="px-6 py-4 font-mono text-blue-500 text-xs font-bold">{item.itemid}</td>
                  <td className="px-6 py-4 font-bold text-foreground">{item.itemname}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs font-semibold">{item.unit}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs font-semibold uppercase">{catMap[item.categoryid] || '—'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${item.isservice ? 'text-purple-500 bg-purple-500/10 border-purple-500/20' : 'text-amber-500 bg-amber-500/10 border-amber-500/20'}`}>
                      {item.isservice ? 'Dịch vụ' : 'Hàng hoá'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${!item.isdisable ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' : 'text-red-500 bg-red-500/10 border-red-500/20'}`}>
                      {!item.isdisable ? 'Kinh doanh' : 'Ngừng KD'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button onClick={() => handleEdit(item)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all" title="Sửa">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                    {!item.isdisable && (
                      <button onClick={() => handleDelete(item.itemid)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all" title="Ngừng kinh doanh">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/></svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <ItemForm
          item={editingItem}
          items={items}
          categories={categories}
          taxes={taxes}
          lang={lang}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </div>
  )
}
