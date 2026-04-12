'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createInvoice } from '@/lib/ar-actions'

interface Props {
  customers: any[]
  items: any[]
  taxes: any[]
  lang: string
  dict: any
}

export default function InvoiceForm({ customers, items, taxes, lang, dict }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const [header, setHeader] = useState({
    documentid: `SI-${Date.now().toString().slice(-6)}`,
    documentdate: new Date().toISOString().split('T')[0],
    invoiceno: '',
    objectid: '',
    memo: '',
    revaccid: '1311',
  })

  const [details, setDetails] = useState<any[]>([
    { id: 1, itemid: '', quantity: 1, amount: 0, vatid: '', vatamount: 0, memo: '' }
  ])

  const addLine = () => {
    setDetails([...details, { id: Date.now(), itemid: '', quantity: 1, amount: 0, vatid: '', vatamount: 0, memo: '' }])
  }

  const removeLine = (id: number) => {
    if (details.length > 1) setDetails(details.filter(d => d.id !== id))
  }

  const updateDetail = (id: number, field: string, value: any) => {
    setDetails(details.map(d => {
      if (d.id === id) {
        const updated = { ...d, [field]: value }
        // Auto-calculate VAT amount if item or quantity/amount changes
        if (field === 'itemid' || field === 'amount' || field === 'quantity' || field === 'vatid') {
          const item = items.find(i => i.itemid === updated.itemid)
          const vat = taxes.find(t => t.vatid === (updated.vatid || item?.vatid))
          const subtotal = (updated.quantity || 0) * (updated.amount || 0)
          updated.vatamount = subtotal * (vat?.vatpercent || 0) / 100
          if (field === 'itemid' && item) updated.vatid = item.vatid
        }
        return updated
      }
      return d
    }))
  }

  const subtotal = details.reduce((sum, d) => sum + (d.quantity * d.amount), 0)
  const totalVat = details.reduce((sum, d) => sum + (d.vatamount || 0), 0)
  const grandTotal = subtotal + totalVat

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!header.objectid) return alert('Vui lòng chọn khách hàng')
    setLoading(true)
    const res = await createInvoice(header, details, lang)
    if (res.error) alert(res.error)
    else router.push(`/${lang}/ar`)
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header Card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400 mb-6">Thông tin chung</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Khách hàng</label>
            <select
              required
              value={header.objectid}
              onChange={e => setHeader({ ...header, objectid: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="" className="bg-[#111]">Chọn khách hàng...</option>
              {customers.map(c => <option key={c.objectid} value={c.objectid} className="bg-[#111]">{c.objectname}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Số chứng từ</label>
            <input
              value={header.documentid}
              onChange={e => setHeader({ ...header, documentid: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Ngày hạch toán</label>
            <input
              type="date"
              value={header.documentdate}
              onChange={e => setHeader({ ...header, documentdate: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Nội dung / Ghi chú</label>
            <input
              value={header.memo}
              onChange={e => setHeader({ ...header, memo: e.target.value })}
              placeholder="Xuất hoá đơn bán hàng cho khách hàng..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Số hoá đơn (VAT No.)</label>
            <input
              value={header.invoiceno}
              onChange={e => setHeader({ ...header, invoiceno: e.target.value })}
              placeholder="GTGT-0001..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* Details Table */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">Chi tiết mặt hàng</h3>
          <button
            type="button"
            onClick={addLine}
            className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition-all"
          >
            + Thêm dòng
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Sản phẩm / Dịch vụ</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 w-24">Số lượng</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 w-40">Đơn giá</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-32">Thuế VAT</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 w-40">Thành tiền</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {details.map((d, index) => (
                <tr key={index} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <select
                      required
                      value={d.itemid}
                      onChange={e => updateDetail(d.id, 'itemid', e.target.value)}
                      className="w-full bg-transparent border-none focus:ring-0 text-sm"
                    >
                      <option value="" className="bg-[#111]">Chọn sản phẩm...</option>
                      {items.map(i => <option key={i.itemid} value={i.itemid} className="bg-[#111]">{i.itemname}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={d.quantity}
                      onChange={e => updateDetail(d.id, 'quantity', Number(e.target.value))}
                      className="w-full bg-transparent border-none text-right focus:ring-0 text-sm"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={d.amount}
                      onChange={e => updateDetail(d.id, 'amount', Number(e.target.value))}
                      className="w-full bg-transparent border-none text-right focus:ring-0 text-sm"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={d.vatid}
                      onChange={e => updateDetail(d.id, 'vatid', e.target.value)}
                      className="w-full bg-transparent border-none text-center focus:ring-0 text-sm"
                    >
                      {taxes.map(t => <option key={t.vatid} value={t.vatid} className="bg-[#111]">{t.vatpercent}%</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">
                    {(d.quantity * d.amount).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button type="button" onClick={() => removeLine(d.id)} className="text-gray-600 hover:text-red-500 transition-colors">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Footer Summary */}
        <div className="bg-white/5 px-8 py-6 border-t border-white/10">
          <div className="flex flex-col items-end space-y-3">
            <div className="flex justify-between w-64 text-sm">
              <span className="text-gray-400">Tạm tính:</span>
              <span className="font-medium">{subtotal.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex justify-between w-64 text-sm">
              <span className="text-gray-400">Thuế GTGT:</span>
              <span className="font-medium text-amber-400">+{totalVat.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex justify-between w-64 pt-3 border-t border-white/10 text-lg">
              <span className="font-bold">Tổng cộng:</span>
              <span className="font-bold text-blue-400">{grandTotal.toLocaleString('vi-VN')} đ</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pb-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-xl text-sm font-medium transition-all"
        >
          Huỷ bỏ
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-12 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Đang hạch toán...' : 'Lưu hoá đơn & Hạch toán'}
        </button>
      </div>
    </form>
  )
}
