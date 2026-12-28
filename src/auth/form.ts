import type { SignupInput } from './authService'

export type Mode = 'login' | 'signup'
export type Team = { id: string | number; name: string }
export type AuthForm = Omit<SignupInput, 'teamName'> & {
  team: Team | null
  confirmPassword: string
}

export const emptyForm: AuthForm = {
  firstName: '', lastName: '', email: '', team: null, password: '', confirmPassword: '',
}

export function validate(mode: Mode, form: AuthForm) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.'
  if (!form.password) return 'Enter your password.'
  if (mode === 'login') return ''
  if (form.password.length < 6) return 'Use at least 6 characters for your password.'
  if (form.password !== form.confirmPassword) return 'Your passwords do not match.'
  return ''
}
