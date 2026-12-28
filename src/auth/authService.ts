import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from './supabase'

export type LoginInput = { email: string; password: string }
export type SignupInput = LoginInput & {
  firstName: string
  lastName: string
  teamName: string
}

// TeamDesk's Vue login form calls the Pinia action, which uses Supabase Auth.
export async function login({ email, password }: LoginInput) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
  return data
}

// Keep registration inside the same Edge Function used by the web app.
export async function signup(input: SignupInput) {
  const { data, error } = await supabase.functions.invoke('register', {
    body: {
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim(),
      teamName: input.teamName.trim(),
      password: input.password,
    },
  })
  if (error instanceof FunctionsHttpError) {
    const detail = await error.context.json().catch(() => null)
    const message = detail?.error || detail?.message
    throw new Error(typeof message === 'string' ? message : 'Registration failed. Please try again.')
  }
  if (error) throw error
  if (data?.error || data?.success === false) {
    throw new Error(data.error || data.message || 'Registration failed. Please try again.')
  }
}

export async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
