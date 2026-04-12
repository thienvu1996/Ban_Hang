import { cookies } from 'next/headers'

export const DEFAULT_BRANCH_ID = '00000000-0000-0000-0000-000000000000'

export async function getActiveBranchId() {
  const cookieStore = await cookies()
  const branchId = cookieStore.get('activeBranchId')?.value
  return branchId || DEFAULT_BRANCH_ID
}
