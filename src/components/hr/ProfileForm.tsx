'use client'

import { useState, useTransition, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

interface Employee {
  personid?: string; personname?: string; phongban?: string; postionname?: string
  dienthoai?: string; personstatus?: number; email?: string
  gioitinh?: string; ngaysinh?: string; diachi?: string
  cmnd?: string; ngaycap?: string; noicap?: string
  ngayvaolam?: string; loaihopdon?: string; luongcoban?: number
  stk?: string; nganhang?: string; masothue?: string
  nguoilienhe?: string; quanhe?: string; sdtlienhe?: string
  chucvu?: string; chinhanh?: string; trinhdo?: string; chuyennganh?: string
  avatar_url?: string
}

interface Props {
  employee: Employee
  authEmail?: string
  authId?: string
  lang: string
  dict: any
}

export default function ProfileForm({ employee, authEmail, authId, lang, dict }: Props) {
  const [form, setForm] = useState<Employee>(employee)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [, startTransition] = useTransition()
  const avatarRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const SECTIONS = [
    {
      title: dict.profile?.sections?.personal || 'Thông tin cá nhân',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
      fields: [
        { key: 'personid', label: dict.hr?.fields?.id || 'Mã nhân viên', type: 'text', readOnly: !!employee?.personid },
        { key: 'personname', label: dict.hr?.fields?.name || 'Họ và tên', type: 'text' },
        { key: 'gioitinh', label: dict.hr?.fields?.gender || 'Giới tính', type: 'select', options: [lang === 'vi' ? 'Nam' : 'Male', lang === 'vi' ? 'Nữ' : 'Female', lang === 'vi' ? 'Khác' : 'Other'] },
        { key: 'ngaysinh', label: dict.hr?.fields?.dob || 'Ngày sinh', type: 'date' },
        { key: 'diachi', label: dict.hr?.fields?.address || 'Địa chỉ', type: 'text' },
        { key: 'dienthoai', label: dict.hr?.fields?.phone || 'Số điện thoại', type: 'tel' },
        { key: 'email', label: dict.hr?.fields?.email || 'Email', type: 'text' },
      ]
    },
    {
      title: dict.profile?.sections?.id_card || 'CMND / CCCD',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10"/><path d="M7 12h10"/><path d="M7 16h6"/></svg>,
      fields: [
        { key: 'cmnd', label: dict.hr?.fields?.id_card || 'Số CMND/CCCD', type: 'text' },
        { key: 'ngaycap', label: dict.hr?.fields?.id_date || 'Ngày cấp', type: 'date' },
        { key: 'noicap', label: dict.hr?.fields?.id_place || 'Nơi cấp', type: 'text' },
      ]
    },
    {
      title: dict.profile?.sections?.work || 'Công việc',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
      fields: [
        { key: 'phongban', label: dict.hr?.fields?.dept || 'Phòng ban', type: 'text' },
        { key: 'chucvu', label: dict.hr?.fields?.pos || 'Chức vụ', type: 'text' },
        { key: 'postionname', label: lang === 'vi' ? 'Vị trí' : 'Job Title', type: 'text' },
        { key: 'chinhanh', label: lang === 'vi' ? 'Chi nhánh' : 'Branch', type: 'text' },
        { key: 'ngayvaolam', label: dict.hr?.fields?.join_date || 'Ngày vào làm', type: 'date' },
        { key: 'loaihopdon', label: dict.hr?.fields?.contract_type || 'Loại hợp đồng', type: 'select', options: [lang === 'vi' ? 'Toàn thời gian' : 'Full-time', lang === 'vi' ? 'Bán thời gian' : 'Part-time', lang === 'vi' ? 'Thời vụ' : 'Seasonal', lang === 'vi' ? 'Thử việc' : 'Probation'] },
        { key: 'personstatus', label: dict.hr?.fields?.status || 'Trạng thái', type: 'select', options: ['1:Đang làm', '0:Đã nghỉ'] },
      ]
    },
  ]

  const handleChange = (key: string, value: string | number) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (res.ok) {
        const { url } = await res.json()
        setForm(prev => ({ ...prev, avatar_url: url }))
      }
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSave = async () => {
    if (!form.personid?.trim()) {
      setMsg({ type: 'error', text: lang === 'vi' ? 'Vui lòng nhập Mã nhân viên trước khi lưu.' : 'Please enter an Employee ID before saving.' })
      return
    }
    setSaving(true)
    setMsg(null)
    const payload = {
      personname: form.personname || null, phongban: form.phongban || null,
      postionname: form.postionname || null, dienthoai: form.dienthoai || null,
      email: form.email || null, gioitinh: form.gioitinh || null,
      ngaysinh: form.ngaysinh || null, diachi: form.diachi || null,
      cmnd: form.cmnd || null, ngaycap: form.ngaycap || null,
      noicap: form.noicap || null, ngayvaolam: form.ngayvaolam || null,
      loaihopdon: form.loaihopdon || null,
      luongcoban: form.luongcoban ? Number(form.luongcoban) : null,
      stk: form.stk || null, nganhang: form.nganhang || null,
      masothue: form.masothue || null, nguoilienhe: form.nguoilienhe || null,
      quanhe: form.quanhe || null, sdtlienhe: form.sdtlienhe || null,
      chucvu: form.chucvu || null, chinhanh: form.chinhanh || null,
      trinhdo: form.trinhdo || null, chuyennganh: form.chuyennganh || null,
      avatar_url: form.avatar_url || null,
      personstatus: form.personstatus !== undefined && form.personstatus !== '' ? Number(form.personstatus) : 1,
    }
    try {
      // Nếu bản ghi đã tồn tại (tìm thấy từ DB): UPDATE. Nếu không: INSERT
      const isExisting = !!employee?.personid
      let error
      if (isExisting) {
        const res = await supabase.from('hr_persontbl').update(payload).eq('personid', form.personid!)
        error = res.error
      } else {
        const res = await supabase.from('hr_persontbl').insert([{ personid: form.personid, ...payload }])
        error = res.error
      }

      if (error) setMsg({ type: 'error', text: error.message })
      else {
        setMsg({ type: 'success', text: lang === 'vi' ? 'Lưu thành công!' : 'Saved successfully!' })
        startTransition(() => router.refresh())
      }
    } finally {
      setSaving(false)
    }
  }

  const initials = (form.personname ?? authEmail ?? 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Avatar + Header */}
        <div className="flex items-center gap-6 p-6 bg-card border border-border-custom rounded-3xl shadow-xl">
          <div className="relative flex-shrink-0">
            <div
              className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 cursor-pointer overflow-hidden flex items-center justify-center shadow-lg group"
              onClick={() => avatarRef.current?.click()}
            >
              {form.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
              ) : (
                <span className="text-3xl font-bold text-white uppercase tracking-tighter">{initials}</span>
              )}
            </div>
            {uploadingAvatar && (
              <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center">
                 <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              </div>
            )}
            <button
              onClick={() => avatarRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs hover:bg-blue-500 transition-all shadow-lg active:scale-90"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            </button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{form.personname || 'Chưa cập nhật'}</h1>
            <p className="text-gray-500 font-medium text-sm mt-1 flex items-center gap-2">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
               {form.chucvu || form.postionname || '—'} · {form.phongban || '—'}
            </p>
            <p className="text-gray-400 text-xs mt-1.5 flex items-center gap-2">
               <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.5 0 4.5 2 4.5 4.5V17z"/><path d="m22 9.5-10 7-10-7"/></svg>
               {authEmail}
            </p>
          </div>
        </div>

        {/* Message */}
        {msg && (
          <div className={`p-4 rounded-2xl text-sm font-bold border transition-all animate-in fade-in slide-in-from-top-2 ${
            msg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
              : 'bg-red-500/10 border-red-500/20 text-red-500'
          }`}>
            <div className="flex items-center gap-2">
               {msg.type === 'success' ? (
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
               ) : (
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
               )}
               {msg.text}
            </div>
          </div>
        )}

        {/* Sections */}
        {SECTIONS.map(section => (
          <div key={section.title} className="bg-card border border-border-custom rounded-3xl overflow-hidden shadow-lg">
            <div className="px-6 py-4 border-b border-border-custom bg-white/5 flex items-center gap-2">
              <span key="icon">{section.icon}</span>
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">{section.title}</h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {section.fields.map(field => {
                const value = form[field.key as keyof Employee] ?? ''
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label className="block text-xs text-gray-400 font-bold uppercase tracking-tight">{field.label}</label>
                    {field.type === 'select' ? (
                      <select
                        value={String(value)}
                        disabled={field.readOnly}
                        onChange={e => handleChange(field.key, e.target.value)}
                        className="w-full bg-background border border-border-custom rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        <option value="">-- {dict.common.select || 'Chọn'} --</option>
                        {field.options?.map(opt => (
                          <option key={opt} value={opt.includes(':') ? opt.split(':')[0] : opt} className="bg-card">
                            {opt.includes(':') ? opt.split(':')[1] : opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        value={String(value)}
                        readOnly={field.readOnly}
                        onChange={e => handleChange(field.key, e.target.value)}
                        className="w-full bg-background border border-border-custom rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 read-only:bg-card/50 read-only:cursor-not-allowed placeholder:text-gray-600 font-medium"
                        placeholder={`...`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* Save Button */}
        <div className="flex justify-end gap-3 pb-20">
          <button
            type="button"
            onClick={() => router.push(`/${lang}/dashboard`)}
            className="px-8 py-3 bg-card hover:bg-white/5 border border-border-custom text-gray-500 font-bold rounded-2xl transition-all text-sm uppercase tracking-widest active:scale-95"
          >
            {dict.common.cancel || 'Huỷ'}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-10 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-500/20 active:scale-95 disabled:opacity-50 text-sm uppercase tracking-widest flex items-center gap-2"
          >
            {saving ? (
               <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
            )}
            {saving ? dict.common.saving || 'Đang lưu...' : dict.common.save || 'Lưu hồ sơ'}
          </button>
        </div>
      </div>
    </div>
  )
}
