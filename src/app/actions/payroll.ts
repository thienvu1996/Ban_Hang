'use server'

import { revalidatePath } from 'next/cache'
import { getAuthenticatedUser } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

// ─── Đọc config từ DB ────────────────────────────────────────
async function getPayrollConfig(supabase: Awaited<ReturnType<typeof getAuthenticatedUser>>['supabase']) {
  const [{ data: configs }, { data: brackets }] = await Promise.all([
    supabase.from('hr_payroll_config').select('code, value, unit'),
    supabase.from('hr_tax_brackets').select('from_amount, to_amount, rate').order('bracket'),
  ])

  const cfgMap: Record<string, number> = {}
  configs?.forEach(c => { cfgMap[c.code] = Number(c.value) })

  return {
    bhxh_nld:   cfgMap['BHXH_NLD']    ?? 0.08,
    bhyt_nld:   cfgMap['BHYT_NLD']    ?? 0.015,
    bhtn_nld:   cfgMap['BHTN_NLD']    ?? 0.01,
    giam_tru_bt:cfgMap['GIAM_TRU_BT'] ?? 11_000_000,
    giam_tru_pt:cfgMap['GIAM_TRU_PT'] ?? 4_400_000,
    taxBrackets: (brackets ?? []).map(b => ({
      from: Number(b.from_amount),
      to: b.to_amount != null ? Number(b.to_amount) : Infinity,
      rate: Number(b.rate),
    })),
  }
}

// ─── Tính BHXH/BHYT/BHTN ─────────────────────────────────────
function calcInsuranceFromConfig(luongcoban: number, cfg: Awaited<ReturnType<typeof getPayrollConfig>>) {
  return {
    bhxh_nld: Math.round(luongcoban * cfg.bhxh_nld),
    bhyt_nld: Math.round(luongcoban * cfg.bhyt_nld),
    bhtn_nld: Math.round(luongcoban * cfg.bhtn_nld),
  }
}

// ─── Tính thuế TNCN lũy tiến từ DB brackets ──────────────────
function calcThueTNCNFromBrackets(
  thunhapchiu_thue: number,
  cfg: Awaited<ReturnType<typeof getPayrollConfig>>
): number {
  const taxable = Math.max(0, thunhapchiu_thue - cfg.giam_tru_bt)
  if (taxable <= 0) return 0

  // Lũy tiến: tính thuế từng đoạn
  let tax = 0
  let remaining = taxable
  const brackets = cfg.taxBrackets

  for (let i = 0; i < brackets.length; i++) {
    const b = brackets[i]
    const prevTo = i === 0 ? 0 : brackets[i - 1].to === Infinity ? Infinity : brackets[i - 1].to
    const bracketSize = b.to === Infinity ? Infinity : b.to - b.from + 1
    const taxable_in_bracket = Math.min(remaining, bracketSize === Infinity ? remaining : bracketSize)

    if (taxable_in_bracket <= 0) break
    tax += Math.round(taxable_in_bracket * b.rate)
    remaining -= taxable_in_bracket
    if (remaining <= 0) break
  }
  return tax
}

// ─── Tạo bảng lương tháng (aggregate phụ cấp + thưởng/phạt) ──
export async function createMonthlyPayroll(thang: number, nam: number) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  // Load config từ DB (rates + tax brackets)
  const cfg = await getPayrollConfig(supabase)

  // Lấy danh sách nhân viên đang làm
  const { data: employees, error: empErr } = await supabase
    .from('hr_persontbl')
    .select('personid, luongcoban')
    .eq('personstatus', 1)

  if (empErr) return { error: empErr.message }
  if (!employees || employees.length === 0) return { error: 'Không có nhân viên nào đang làm' }

  const personIds = employees.map(e => e.personid)

  // Lấy phụ cấp còn hiệu lực trong tháng này
  const { data: phucapRows } = await supabase
    .from('hr_phucaptbl')
    .select('personid, sotien, den_thang, den_nam, tu_thang, tu_nam')
    .in('personid', personIds)
    .or(`den_thang.is.null,and(den_nam.gt.${nam - 1},den_thang.gte.${thang})`)

  // Lấy thưởng/phạt tháng này
  const { data: thuongphatRows } = await supabase
    .from('hr_thuongphattbl')
    .select('personid, loai, sotien')
    .in('personid', personIds)
    .eq('thang', thang)
    .eq('nam', nam)

  // Tổng hợp phụ cấp + thưởng + phạt theo personid
  const phucapMap: Record<string, number> = {}
  const thuongMap: Record<string, number> = {}
  const phatMap: Record<string, number> = {}

  ;(phucapRows ?? []).forEach(r => {
    // Kiểm tra phụ cấp còn áp dụng trong tháng này
    const startOk = r.tu_nam < nam || (r.tu_nam === nam && r.tu_thang <= thang)
    const endOk = r.den_nam == null || r.den_nam > nam || (r.den_nam === nam && (r.den_thang ?? 12) >= thang)
    if (startOk && endOk) {
      phucapMap[r.personid] = (phucapMap[r.personid] || 0) + Number(r.sotien)
    }
  })
  ;(thuongphatRows ?? []).forEach(r => {
    if (r.loai === 'thuong') {
      thuongMap[r.personid] = (thuongMap[r.personid] || 0) + Number(r.sotien)
    } else {
      phatMap[r.personid] = (phatMap[r.personid] || 0) + Number(r.sotien)
    }
  })

  // Build rows
  const rows = employees.map(emp => {
    const luong = Number(emp.luongcoban) || 0
    const phucap = phucapMap[emp.personid] || 0
    const thuong = thuongMap[emp.personid] || 0
    const khautru_khac = phatMap[emp.personid] || 0
    const { bhxh_nld, bhyt_nld, bhtn_nld } = calcInsuranceFromConfig(luong, cfg)
    const taxable = (luong + phucap + thuong) - bhxh_nld - bhyt_nld - bhtn_nld
    const thue_tncn = calcThueTNCNFromBrackets(taxable, cfg)
    return {
      personid: emp.personid,
      thang,
      nam,
      luongcoban: luong,
      phucap,
      thuong,
      bhxh_nld,
      bhyt_nld,
      bhtn_nld,
      thue_tncn,
      khautru_khac,
      status: 'draft',
    }
  })

  // Upsert — cập nhật nếu đã tồn tại (không ignoreDuplicates)
  const { error } = await supabase
    .from('hr_payrolltbl')
    .upsert(rows, { onConflict: 'personid,thang,nam' })

  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll', 'page')
  return { success: true, count: rows.length }
}

// ─── Cập nhật 1 dòng lương (phụ cấp / thưởng / khấu trừ) ──
export async function updatePayrollRow(
  id: string,
  data: {
    phucap?: number
    thuong?: number
    khautru_khac?: number
    note?: string
  }
) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  // Load config từ DB
  const cfg = await getPayrollConfig(supabase)

  // Lấy lại lương cơ bản để recalculate
  const { data: row } = await supabase
    .from('hr_payrolltbl')
    .select('luongcoban, phucap, thuong, khautru_khac')
    .eq('id', id)
    .single()

  if (!row) return { error: 'Không tìm thấy bản ghi' }

  const luong = Number(row.luongcoban)
  const { bhxh_nld, bhyt_nld, bhtn_nld } = calcInsuranceFromConfig(luong, cfg)
  const newPhucap = data.phucap ?? Number(row.phucap)
  const newThuong = data.thuong ?? Number(row.thuong)
  const taxable = (luong + newPhucap + newThuong) - bhxh_nld - bhyt_nld - bhtn_nld
  const thue_tncn = calcThueTNCNFromBrackets(taxable, cfg)

  const { error } = await supabase
    .from('hr_payrolltbl')
    .update({
      ...data,
      bhxh_nld,
      bhyt_nld,
      bhtn_nld,
      thue_tncn,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll', 'page')
  return { success: true }
}

// ─── Lưu thay đổi config (rate) ──────────────────────────────
export async function updatePayrollConfigRate(code: string, value: number) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('hr_payroll_config')
    .update({ value, updated_at: new Date().toISOString() })
    .eq('code', code)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/config', 'page')
  return { success: true }
}

// ─── Lưu thay đổi biểu thuế ──────────────────────────────────
export async function updateTaxBracket(id: number, rate: number) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('hr_tax_brackets')
    .update({ rate, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll/config', 'page')
  return { success: true }
}

// ─── Xác nhận / đánh dấu đã thanh toán ──────────────────────
export async function updatePayrollStatus(
  ids: string[],
  status: 'confirmed' | 'paid'
) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('hr_payrolltbl')
    .update({ status })
    .in('id', ids)

  if (error) return { error: error.message }
  revalidatePath('/[lang]/hr/payroll', 'page')
  return { success: true }
}
