// Admin emails — add here to grant admin access
export const ADMIN_EMAILS: readonly string[] = [
  'uxmega@mail.ru',
]

export function isAdmin(email: string | undefined | null): boolean {
  if (!email) return false
  return ADMIN_EMAILS.includes(email)
}
