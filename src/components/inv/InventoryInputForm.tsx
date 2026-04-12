'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

interface Item {
  itemid: string
  itemname: string
  unit: string
  invaccid: string
}

interface Object {
  objectid: string
  objectname: string
}

interface Row {
  tempId: number
  itemid: string
  itemname: string
  unit: string
  quantity: number
  storehouseid: string
  expiry_date: string
  condition: string
}

interface Props {
  items: Item[]
  objects: Object[]
  lang: string
  dict: any
}

export default function InventoryInputForm({ items, objects, lang, dict }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const d = dict.inv.input
  const c = dict.common

  const [documentId, setDocumentId] = useState(`IN-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`)
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().slice(0, 10))
  const [objectId, setObjectId] = useState('')
  const [deliverer, setDeliverer] = useState('')
  const [memo, setMemo] = useState('')
  
  const [rows, setRows] = useState<Row[]>([
    { tempId: Date.now(), itemid: '', itemname: '', unit: '', quantity: 0, storehouseid: 'KHO_KHO', expiry_date: '', condition: '' }
  ])
  const [isSaving, setIsSaving] = useState(false)

  const handleAddItem = () => {
    setRows([...rows, { tempId: Date.now(), itemid: '', itemname: '', unit: '', quantity: 0, storehouseid: 'KHO_KHO', expiry_date: '', condition: '' }])
  }

  const handleRemoveItem = (tempId: number) => {
    if (rows.length > 1) {
      setRows(rows.filter(r => r.tempId !== tempId))
    }
  }

  const handleRowChange = (tempId: number, field: keyof Row, value: any) => {
    setRows(rows.map(r => {
      if (r.tempId === tempId) {
        const updated = { ...r, [field]: value }
        if (field === 'itemid') {
          const item = items.find(i => i.itemid === value)
          if (item) {
            updated.itemname = item.itemname
            updated.unit = item.unit
          }
        }
        return updated
      }
      return r
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSaving) return
    setIsSaving(true)

    try {
      // 1. Insert Header
      const { error: headerError } = await supabase
        .from('iv_inputtbl')
        .insert({
          documentid: documentId,
          documentdate: documentDate,
          memo: memo,
          status: 0
        })

      if (headerError) throw headerError

      // 2. Insert Details
      const details = rows.filter(r => r.itemid && r.quantity > 0).map(r => ({
        documentid: documentId,
        itemid: r.itemid,
        quantity: r.quantity,
        storehouseid: r.storehouseid,
        invaccid: items.find(i => i.itemid === r.itemid)?.invaccid || null
      }))

      if (details.length === 0) {
        throw new Error('Vui lòng nhập ít nhất một mặt hàng với số lượng > 0')
      }

      const { error: detailError } = await supabase
        .from('iv_inputdetailtbl')
        .insert(details)

      if (detailError) throw detailError

      router.push(`/${lang}/inv/input`)
      router.refresh()
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra khi lưu phiếu nhập kho')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header Card */}
      <div className="bg-card border border-border-custom rounded-3xl p-8 shadow-2xl backdrop-blur-sm bg-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full -mr-32 -mt-32 transition-all group-hover:bg-blue-500/10"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">{d.fields.doc_id}</label>
            <input 
              required
              value={documentId}
              onChange={e => setDocumentId(e.target.value)}
              className="w-full bg-black/20 border border-white/5 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-mono font-bold text-blue-400"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">{d.fields.date}</label>
            <input 
              required
              type="date"
              value={documentDate}
              onChange={e => setDocumentDate(e.target.value)}
              className="w-full bg-black/20 border border-white/5 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">{d.fields.supplier}</label>
            <select
              value={objectId}
              onChange={e => setObjectId(e.target.value)}
              className="w-full bg-black/20 border border-white/5 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold"
            >
              <option value="">-- Chọn đơn vị --</option>
              {objects.map(o => (
                <option key={o.objectid} value={o.objectid} className="bg-gray-900">{o.objectname}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-1 space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">{d.fields.deliverer}</label>
            <input 
              value={deliverer}
              onChange={e => setDeliverer(e.target.value)}
              placeholder="Nhập tên người giao hàng..."
              className="w-full bg-black/20 border border-white/5 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">{d.fields.memo}</label>
            <input 
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder="Ghi chú nội dung phiếu nhập..."
              className="w-full bg-black/20 border border-white/5 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* Details Table */}
      <div className="bg-card border border-border-custom rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-white/5 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-gray-500">#</th>
                <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-gray-500 w-[40%]">{d.detail.item}</th>
                <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-500">ĐVT</th>
                <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-500 w-[12%]">{d.detail.qty}</th>
                <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-500 w-[15%]">Hạn SD</th>
                <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-gray-500 w-[18%]">{d.detail.wh}</th>
                <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-gray-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {rows.map((row, index) => (
                <tr key={row.tempId} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 text-gray-600 font-mono text-xs">{index + 1}</td>
                  <td className="px-6 py-4">
                    <select
                      required
                      value={row.itemid}
                      onChange={e => handleRowChange(row.tempId, 'itemid', e.target.value)}
                      className="w-full bg-transparent border-b border-white/5 py-1 focus:outline-none focus:border-blue-500/50 appearance-none font-bold text-foreground"
                    >
                      <option value="">-- Chọn mặt hàng --</option>
                      {items.map(i => (
                        <option key={i.itemid} value={i.itemid} className="bg-gray-900">{i.itemid} - {i.itemname}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-center text-gray-500 text-xs font-bold uppercase tracking-tighter">
                    {row.unit || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <input 
                      required
                      type="number"
                      step="any"
                      min="0.0001"
                      value={row.quantity || ''}
                      onChange={e => handleRowChange(row.tempId, 'quantity', parseFloat(e.target.value))}
                      className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-mono text-emerald-400 font-bold"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input 
                      type="date"
                      value={row.expiry_date}
                      onChange={e => handleRowChange(row.tempId, 'expiry_date', e.target.value)}
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-2 py-2 text-center text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <select
                      value={row.storehouseid}
                      onChange={e => handleRowChange(row.tempId, 'storehouseid', e.target.value)}
                      className="w-full bg-transparent border-b border-white/5 py-1 focus:outline-none focus:border-blue-500/50 font-bold text-xs"
                    >
                      <option value="KHO_KHO" className="bg-gray-900 text-xs">Kho Khô</option>
                      <option value="KHO_LANH" className="bg-gray-900 text-xs">Kho Lạnh</option>
                      <option value="QUAY_BAR" className="bg-gray-900 text-xs">Quầy Bar</option>
                      <option value="BEP" className="bg-gray-900 text-xs">Bếp</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      type="button"
                      onClick={() => handleRemoveItem(row.tempId)}
                      className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
                      disabled={rows.length === 1}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 bg-white/5 border-t border-white/5 flex justify-between items-center">
          <button 
            type="button"
            onClick={handleAddItem}
            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-black uppercase tracking-widest rounded-xl transition-all border border-white/5 active:scale-95"
          >
            {d.detail.add_row}
          </button>
          
          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Tổng mặt hàng</p>
                <p className="text-xl font-black text-blue-500 text-right">{rows.filter(r => r.itemid && r.quantity > 0).length}</p>
             </div>
             <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Tổng số lượng</p>
                <p className="text-xl font-black text-emerald-500 text-right">
                  {rows.reduce((sum, r) => sum + (r.quantity || 0), 0).toLocaleString('vi-VN')}
                </p>
             </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-white/5">
        <button 
          type="button"
          onClick={() => router.back()}
          className="px-8 py-3.5 bg-card hover:bg-white/10 text-gray-400 font-black uppercase tracking-widest rounded-2xl border border-border-custom transition-all text-sm"
        >
          {c.cancel}
        </button>
        <button 
          type="submit"
          disabled={isSaving}
          className="px-12 py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-blue-600/20 transition-all active:scale-95 text-sm disabled:opacity-50 flex items-center gap-3"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              {c.loading}
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Lưu phiếu nhập
            </>
          )}
        </button>
      </div>
    </form>
  )
}
