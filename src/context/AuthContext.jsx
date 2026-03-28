import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)
      setLoading(false)
      
      // IDENTITY HYDRATION: Perform in background to prevent UI blocking
      if (currentUser) {
        supabase.from('users').upsert({
          id: currentUser.id,
          email: currentUser.email,
          name: currentUser.user_metadata?.name || currentUser.email?.split('@')[0] || 'Campus Student'
        }).then(({ error }) => {
          if (error) console.error("Identity Hydration Signal Weak:", error)
        })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = (email, password, name) => {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }
      }
    })
  }

  const signIn = (email, password) => {
    return supabase.auth.signInWithPassword({ email, password })
  }

  const signOut = () => {
    return supabase.auth.signOut()
  }

  const signInWithGoogle = () => {
    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        queryParams: {
          hd: 'srmap.edu.in',
          prompt: 'select_account'
        },
        redirectTo: window.location.origin
      }
    })
  }

  return (
    <AuthContext.Provider value={{ user, signUp, signIn, signOut, signInWithGoogle, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
