import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react'
import { AppState, Platform, type AppStateStatus } from 'react-native'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

// undefined means storage is still loading. null means the user is signed out.
const SessionContext = createContext<Session | null | undefined>(undefined)

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    // INITIAL_SESSION also delivers a previously saved session on startup.
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (Platform.OS === 'web') return
    function syncRefresh(state: AppStateStatus) {
      if (state === 'active') void supabase.auth.startAutoRefresh()
      else void supabase.auth.stopAutoRefresh()
    }
    syncRefresh(AppState.currentState)
    const listener = AppState.addEventListener('change', syncRefresh)
    return () => {
      listener.remove()
      void supabase.auth.stopAutoRefresh()
    }
  }, [])

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

export function useSession() {
  return useContext(SessionContext)
}
