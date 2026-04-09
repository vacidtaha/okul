export function generateSchoolPassword(): string {
  // SFR-XXXX formati
  const number = Math.floor(Math.random() * 9000 + 1000) // 1000-9999
  return `SFR-${number}`
}

export function generateMudurPassword(): string {
  // 8 karakterlik guclu sifre
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'
  let password = ''
  for (let i = 0; i < 8; i++) {
    password += chars[Math.floor(Math.random() * chars.length)]
  }
  return password
}
