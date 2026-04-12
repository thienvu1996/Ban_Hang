'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { saveEmployeeAction } from '@/app/[lang]/hr/employees/actions'

interface EmployeeFormProps {
  initialData?: any
  id?: string
  dict: any
  branches: { branchid: string; branchname: string }[]
}

const POSITION_PREFIXES: Record<string, string> = {
  'giám đốc': 'GD',
  'phó giám đốc': 'PGD',
  'kế toán': 'KT',
  'bếp': 'B',
  'đầu bếp': 'B',
  'nhân viên': 'NV',
  'quản lý': 'QL',
  'bảo vệ': 'BV',
  'lái xe': 'LX',
  'kỹ thuật': 'KY',
  'thủ kho': 'TK',
  'marketing': 'MK',
  'lễ tân': 'LT',
  'phục vụ': 'PV',
  'pha chế': 'PC',
  'thu ngân': 'TN',
}

function getPrefix(position: string): string {
  if (!position) return 'NV'
  const normalized = position.toLowerCase().trim()
  for (const [key, prefix] of Object.entries(POSITION_PREFIXES)) {
    if (normalized.includes(key)) return prefix
  }
  return normalized.split(' ').map(w => w[0]?.toUpperCase() ?? '').join('').slice(0, 2) || 'NV'
}

function generateEmployeeId(position: string, branch: string, seq: number): string {
  const prefix = getPrefix(position)
  const branchCode = branch ? `-${branch.toUpperCase().replace(/\s+/g, '').slice(0, 3)}` : ''
  const seqStr = String(seq).padStart(2, '0')
  return `${prefix}${branchCode}-${seqStr}`
}

export default function EmployeeForm({ initialData, id, dict, branches }: EmployeeFormProps) {
  const [activeTab, setActiveTab] = useState('general')
  const [formData, setFormData] = useState<any>(initialData || {
    personid: '',
    personname: '',
    phongban: '',
    dienthoai: '',
    gioitinh: '',
    chinhanh: '',
    chucvu: '',
    postionname: '',
    ngayvaolam: '',
    personstatus: 1,
    email: '',
    diachi: '',
  })
  const [seqInput, setSeqInput] = useState(1)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const params = useParams()
  const lang = params.lang as string

  useEffect(() => {
    if (!id) {
      const newId = generateEmployeeId(formData.chucvu || formData.postionname || '', formData.chinhanh || '', seqInput)
      setFormData((prev: any) => ({ ...prev, personid: newId }))
    }
  }, [formData.chucvu, formData.postionname, formData.chinhanh, seqInput, id])

  const tabs = [
    { id: 'general', label: dict.hr.tabs.general, icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
    )},
    { id: 'identity', label: dict.hr.tabs.identity, icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.333 0 4 1 4 3" /></svg>
    )},
    { id: 'employment', label: dict.hr.tabs.employment, icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
    )},
    { id: 'finance', label: dict.hr.tabs.finance, icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    )},
    { id: 'contact', label: dict.hr.tabs.contact, icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
    )},
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const result = await saveEmployeeAction(formData, id, lang)
      if (result.success) {
        router.push(`/${lang}/hr/employees`)
        router.refresh()
      } else {
        alert(`${dict.common.error || 'Lỗi'}: ${result.error}`)
      }
    })
  }

  const inputCls = 'w-full bg-background/50 border border-border-custom rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-50 placeholder:text-muted-foreground font-medium'
  const labelCls = 'block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1'

  const InputGroup = ({ label, name, type = 'text', placeholder = '', readOnly = false }: {
    label: string; name: string; type?: string; placeholder?: string; readOnly?: boolean
  }) => (
    <div className="space-y-1 group">
      <label className={labelCls}>{label}</label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={formData[name] || ''}
        onChange={handleChange}
        disabled={isPending}
        readOnly={readOnly}
        className={`${inputCls} ${readOnly ? 'bg-muted cursor-not-allowed font-mono' : 'hover:border-muted-foreground/30'}`}
      />
    </div>
  )

  const SelectGroup = ({ label, name, options }: { label: string; name: string; options: { value: string | number; label: string }[] }) => (
    <div className="space-y-1">
      <label className={labelCls}>{label}</label>
      <select
        name={name}
        value={formData[name] ?? ''}
        onChange={handleChange}
        disabled={isPending}
        className={inputCls}
      >
        <option value="" className="bg-card">-- {lang === 'vi' ? 'Chọn' : 'Select'} --</option>
        {options.map(o => (
          <option key={o.value} value={o.value} className="bg-card">{o.label}</option>
        ))}
      </select>
    </div>
  )

  const currentBranchName = branches.find(b => b.branchid === formData.chinhanh || b.branchid === formData.branchid)?.branchname || formData.chinhanh || (lang === 'vi' ? 'Mặc định' : 'Default')

  return (
    <div className="flex flex-col gap-8">
      {/* Premium Profile Header */}
      <div className="relative overflow-hidden bg-card border border-border-custom rounded-[32px] p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full -ml-16 -mb-16 blur-2xl"></div>
        
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          {/* Avatar Section */}
          <div className="relative">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-primary/20 ring-4 ring-card uppercase">
              {formData.personname?.charAt(0) || 'U'}
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 border-4 border-card rounded-2xl flex items-center justify-center text-white shadow-lg" title={lang === 'vi' ? 'Đang làm việc' : 'Active'}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
            </div>
          </div>

          {/* Info Section */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div>
              <h2 className="text-3xl font-black text-foreground tracking-tight">{formData.personname || (lang === 'vi' ? 'Chưa đặt tên' : 'Unnamed')}</h2>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-lg border border-primary/20">
                  {formData.personid}
                </span>
                <span className="px-3 py-1 bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-lg border border-border-custom">
                  {currentBranchName}
                </span>
                <span className="px-3 py-1 bg-amber-500/10 text-amber-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-amber-500/20">
                  {formData.phongban || (lang === 'vi' ? 'Chưa gán phòng' : 'No Dept')}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground text-sm font-medium flex items-center justify-center md:justify-start gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              {formData.diachi || (lang === 'vi' ? 'Chưa cập nhật địa chỉ' : 'No address provided')}
            </p>
          </div>

          {/* Action Button */}
          <div className="hidden lg:block">
            <button
               onClick={handleSubmit}
               disabled={isPending}
               className="px-8 py-3.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-3 uppercase text-xs tracking-widest"
            >
              {isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
              )}
              {isPending ? dict.common.loading : dict.common.save}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-72 flex flex-col gap-2 sticky top-24">
          <div className="bg-card border border-border-custom rounded-[24px] p-3 shadow-xl">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl text-sm font-bold transition-all group ${
                    isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <span className={`${isActive ? 'text-white' : 'text-muted-foreground group-hover:text-primary'} transition-colors`}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 w-full bg-card border border-border-custom rounded-[32px] shadow-2xl mb-24 overflow-hidden">
          <div className="p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-10">
              {activeTab === 'general' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-border-custom">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      {tabs[0].icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">{dict.hr.tabs.general}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{lang === 'vi' ? 'Thông tin định danh và cơ bản của nhân viên' : 'Identity and basic employee information'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                     <InputGroup label={dict.hr.fields.id} name="personid" readOnly={true} />
                     <InputGroup label={dict.hr.fields.name} name="personname" />
                     <SelectGroup label={lang === 'vi' ? 'Chi nhánh' : 'Branch'} name="chinhanh" options={branches.map(b => ({ value: b.branchid, label: b.branchname }))} />
                     <SelectGroup label={dict.hr.fields.gender} name="gioitinh" options={[
                        { value: 'Nam', label: lang === 'vi' ? 'Nam' : 'Male' },
                        { value: 'Nữ', label: lang === 'vi' ? 'Nữ' : 'Female' },
                        { value: 'Khác', label: lang === 'vi' ? 'Khác' : 'Other' },
                      ]} />
                     <InputGroup label={dict.hr.fields.dept} name="phongban" />
                     <InputGroup label={dict.hr.fields.pos} name="chucvu" />
                     <InputGroup label={dict.hr.fields.join_date} name="ngayvaolam" type="date" />
                     <InputGroup label={dict.hr.fields.phone} name="dienthoai" type="tel" />
                     <InputGroup label={dict.hr.fields.email} name="email" type="email" />
                     <SelectGroup label={dict.hr.fields.status} name="personstatus" options={[
                        { value: 1, label: dict.hr.fields.active },
                        { value: 0, label: dict.hr.fields.inactive },
                      ]} />
                  </div>
                </div>
              )}

              {activeTab === 'identity' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-border-custom">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                      {tabs[1].icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">{dict.hr.tabs.identity}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{lang === 'vi' ? 'Giấy tờ tùy thân và nguồn gốc' : 'Personal documents and origin'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <InputGroup label={dict.hr.fields.id_card} name="cmnd" />
                    <InputGroup label={dict.hr.fields.id_date} name="ngaycap" type="date" />
                    <InputGroup label={dict.hr.fields.id_place} name="noicap" />
                    <InputGroup label={dict.hr.fields.dob} name="ngaysinh" type="date" />
                    <InputGroup label={dict.hr.fields.nation} name="quoctich" />
                    <SelectGroup label={dict.hr.fields.marriage} name="honnhan" options={[
                      { value: 'Độc thân', label: lang === 'vi' ? 'Độc thân' : 'Single' },
                      { value: 'Đã kết hôn', label: lang === 'vi' ? 'Đã kết hôn' : 'Married' },
                    ]} />
                  </div>
                </div>
              )}

              {activeTab === 'employment' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-border-custom">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      {tabs[2].icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">{dict.hr.tabs.employment}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{lang === 'vi' ? 'Thông tin hợp đồng và ca làm việc' : 'Contract and shift information'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <InputGroup label={dict.hr.fields.contract_no} name="sohopdon" />
                    <SelectGroup label={dict.hr.fields.contract_type} name="loaihopdon" options={[
                      { value: 'Toàn thời gian', label: 'Toàn thời gian' },
                      { value: 'Bán thời gian', label: 'Bán thời gian' },
                    ]} />
                    <InputGroup label={dict.hr.fields.contract_start} name="ngayhopdon" type="date" />
                    <InputGroup label={dict.hr.fields.contract_end} name="ngayhethopdon" type="date" />
                  </div>
                </div>
              )}

              {activeTab === 'finance' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-border-custom">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                      {tabs[3].icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">{dict.hr.tabs.finance}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{lang === 'vi' ? 'Lương, ngân hàng và bảo hiểm' : 'Salary, bank and insurance'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <InputGroup label={lang === 'vi' ? 'Lương cơ bản' : 'Base Salary'} name="luongcoban" type="number" />
                    <InputGroup label={dict.hr.fields.bank_name} name="nganhang" />
                    <InputGroup label={dict.hr.fields.bank_acc} name="stk" />
                    <InputGroup label={dict.hr.fields.social_id} name="mabhxh" />
                    <InputGroup label={dict.hr.fields.tax_id || 'Mã thuế'} name="masothue" />
                  </div>
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-border-custom">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                      {tabs[4].icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-foreground">{dict.hr.tabs.contact}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{lang === 'vi' ? 'Địa chỉ và thông tin liên hệ khẩn cấp' : 'Address and emergency contact'}</p>
                    </div>
                  </div>
                  <div className="space-y-8">
                    <InputGroup label={dict.hr.fields.address} name="diachi" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <InputGroup label={dict.hr.fields.emergency_contact} name="nguoilienhe" />
                      <InputGroup label={dict.hr.fields.relative_phone} name="sdtlienhe" />
                    </div>
                    <textarea
                      name="ghichu"
                      rows={4}
                      value={formData.ghichu || ''}
                      onChange={handleChange}
                      placeholder={dict.hr.fields.notes}
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                </div>
              )}

              {/* Mobile Only Footer Buttons */}
              <div className="flex lg:hidden flex-col gap-3 pt-8 border-t border-border-custom">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-4 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 uppercase tracking-widest text-xs"
                >
                  {isPending ? dict.common.loading : dict.common.save}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="w-full py-4 bg-muted text-muted-foreground font-bold rounded-2xl uppercase tracking-widest text-xs"
                >
                  {dict.common.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
