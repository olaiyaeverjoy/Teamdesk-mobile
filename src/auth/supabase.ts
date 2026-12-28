import 'react-native-url-polyfill/auto'
import 'expo-sqlite/localStorage/install'
import { Platform } from 'react-native'
import { createClient } from '@supabase/supabase-js'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error('Set the Supabase project URL and public client key in your Expo .env file.')
}

export const supabase = createClient(url, key, {
  auth: {
    ...(Platform.OS !== 'web' && { storage: globalThis.localStorage }),
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
