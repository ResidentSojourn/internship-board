export type Role = 'none' | 'admin' | 'superAdmin'

const role = ref<Role>('none')

const adminID = ref(0)

export async function login(): Promise<boolean> {

  adminID.value = 3
  const admin = await $fetch<{
    isActive: boolean
  }>(`/api/admin/${adminID.value}/session`)

  if (!admin.isActive) {
    logout()
    return false
  }

  role.value = 'superAdmin'
  return true
}

export function logout(): void {
  role.value = 'none'
  adminID.value = 0
}

export function isAdmin(): boolean {
  return role.value === 'admin' || role.value === 'superAdmin'
}

export function isSuperAdmin(): boolean {
  return role.value === 'superAdmin'
}

export function getAdminID(): number {
  return adminID.value
}