'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

interface FormData {
  guestname: string
  phone: string
  email: string
  partysize: string
  resdate: string
  restime: string
  note: string
}

interface ReservationFormProps {
  dict: {
    form_title: string
    field_name: string
    field_phone: string
    field_email: string
    field_date: string
    field_time: string
    field_party: string
    field_note: string
    note_placeholder: string
    submit: string
    submitting: string
    success_title: string
    success_msg: string
    success_back: string
    info_title: string
    info_hours: string
    info_hours_val: string
    info_address: string
    info_address_val: string
    info_phone: string
    info_phone_val: string
    info_note: string
  }
}

export default function ReservationForm({ dict }: ReservationFormProps) {
  const params = useParams()
  const lang = params.lang as string

  const [form, setForm] = useState<FormData>({
    guestname: '',
    phone: '',
    email: '',
    partysize: '2',
    resdate: '',
    restime: '12:00',
    note: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/reservation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Có lỗi xảy ra. Vui lòng thử lại.')
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Không thể kết nối. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  // Generate time slots tự động: 07:00 - 21:30, bước 30 phút
  const generateTimeSlots = (startH = 7, endH = 21, stepMin = 30) => {
    const slots: string[] = []
    for (let h = startH; h <= endH; h++) {
      for (let m = 0; m < 60; m += stepMin) {
        if (h === endH && m > 30) break
        slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      }
    }
    return slots
  }
  const timeSlots = generateTimeSlots()

  const today = new Date().toISOString().split('T')[0]

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/20 flex items-center justify-center mx-auto">
            <span className="text-6xl select-none">🎉</span>
          </div>
          <div className="absolute inset-0 rounded-full animate-ping bg-green-500/5" />
        </div>
        <h2 className="text-3xl font-black text-white mb-4">{dict.success_title}</h2>
        <p className="text-gray-400 text-lg max-w-md leading-relaxed mb-4">{dict.success_msg}</p>

        <div className="p-6 rounded-2xl border border-green-500/15 bg-green-500/5 max-w-sm text-left mb-8">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 font-medium">Tên khách</span>
              <span className="text-white font-bold">{form.guestname}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 font-medium">Ngày giờ</span>
              <span className="text-white font-bold">{form.resdate} · {form.restime}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 font-medium">Số khách</span>
              <span className="text-white font-bold">{form.partysize} người</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setSuccess(false)
            setForm({ guestname: '', phone: '', email: '', partysize: '2', resdate: '', restime: '12:00', note: '' })
          }}
          className="px-8 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-all font-bold"
        >
          {dict.success_back}
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form */}
      <div className="lg:col-span-2">
        <div className="p-8 rounded-2xl border border-white/5 bg-white/[0.02]">
          <h2 className="text-xl font-black text-white mb-8 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-base">📝</span>
            {dict.form_title}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Tên */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {dict.field_name}
                </label>
                <input
                  type="text"
                  name="guestname"
                  value={form.guestname}
                  onChange={handleChange}
                  required
                  placeholder="Nguyễn Văn A"
                  className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:ring-2 focus:ring-green-500/10"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {dict.field_phone}
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="0901 234 567"
                  className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:ring-2 focus:ring-green-500/10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                {dict.field_email}
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="example@email.com"
                className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:ring-2 focus:ring-green-500/10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {/* Date */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {dict.field_date}
                </label>
                <input
                  type="date"
                  name="resdate"
                  value={form.resdate}
                  min={today}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all focus:ring-2 focus:ring-green-500/10 [color-scheme:dark]"
                />
              </div>

              {/* Time Slot */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {dict.field_time}
                </label>
                <select
                  name="restime"
                  value={form.restime}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all focus:ring-2 focus:ring-green-500/10 [color-scheme:dark]"
                >
                  {timeSlots.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Party size */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {dict.field_party}
                </label>
                <select
                  name="partysize"
                  value={form.partysize}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all focus:ring-2 focus:ring-green-500/10 [color-scheme:dark]"
                >
                  {[1,2,3,4,5,6,7,8,9,10,12,15,20].map(n => (
                    <option key={n} value={n}>{n} người</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Note */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {dict.field_note}
                </label>
                <span className="text-[10px] text-gray-600 font-bold uppercase tracking-tight">Gợi ý chọn nhanh</span>
              </div>
              
              {/* Note Tags */}
              <div className="flex flex-wrap gap-2 mb-3">
                {[
                  { label: '🎂 Sinh nhật', val: 'Đặt tiệc sinh nhật' },
                  { label: '💍 Kỷ niệm', val: 'Kỷ niệm ngày đặc biệt' },
                  { label: '🧒 Ghế trẻ em', val: 'Cần ghế trẻ em' },
                  { label: '🛋️ Yên tĩnh', val: 'Cần chỗ ngồi yên tĩnh' },
                  { label: '🥦 Ăn chay', val: 'Nhóm có người ăn chay' },
                  { label: '❄️ Máy lạnh', val: 'Ngồi phòng máy lạnh' },
                ].map(tag => (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => {
                      const newNote = form.note 
                        ? form.note.includes(tag.val) ? form.note : `${form.note}, ${tag.val}`
                        : tag.val
                      setForm(prev => ({ ...prev, note: newNote }))
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[11px] font-bold text-gray-400 hover:text-green-400 hover:bg-green-500/10 hover:border-green-500/20 transition-all active:scale-95"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>

              <textarea
                name="note"
                value={form.note}
                onChange={handleChange}
                rows={3}
                placeholder={dict.note_placeholder}
                className="w-full bg-white/5 border border-white/10 focus:border-green-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all focus:ring-2 focus:ring-green-500/10 resize-none"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white font-black text-base shadow-xl shadow-green-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  {dict.submitting}
                </>
              ) : (
                <>
                  <span>📅</span>
                  {dict.submit}
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Info sidebar */}
      <div className="space-y-5">
        {/* Info card */}
        <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            {dict.info_title}
          </h3>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="text-2xl w-8 flex-shrink-0">🕐</div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{dict.info_hours}</p>
                <p className="text-white text-sm font-bold mt-1">{dict.info_hours_val}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="text-2xl w-8 flex-shrink-0">📍</div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{dict.info_address}</p>
                <p className="text-white text-sm font-bold mt-1">{dict.info_address_val}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="text-2xl w-8 flex-shrink-0">📞</div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{dict.info_phone}</p>
                <p className="text-white text-sm font-bold mt-1">{dict.info_phone_val}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Note */}
        <div className="p-5 rounded-2xl border border-amber-500/15 bg-amber-500/5">
          <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">⚠️ Lưu ý</p>
          <p className="text-gray-400 text-xs leading-relaxed">{dict.info_note}</p>
        </div>

        {/* Quick links */}
        <div className="p-5 rounded-2xl border border-white/5 bg-white/[0.02] space-y-3">
          <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Tham khảo thêm</p>
          <Link href={`/${lang}/store`} className="flex items-center gap-3 text-sm text-gray-400 hover:text-white transition-colors py-2">
            <span>📋</span>
            <span>Xem thực đơn</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto">
              <path d="m9 18 6-6-6-6"/>
            </svg>
          </Link>
          <Link href={`/${lang}/restaurant`} className="flex items-center gap-3 text-sm text-gray-400 hover:text-white transition-colors py-2">
            <span>🍽️</span>
            <span>Về chúng tôi</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto">
              <path d="m9 18 6-6-6-6"/>
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}
