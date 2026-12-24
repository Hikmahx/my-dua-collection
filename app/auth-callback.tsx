import { useRouter } from 'expo-router'
import { useEffect } from 'react'

/** Android can open the sign-in redirect as a screen too. lib/auth.ts reads it, so just go back. */
export default function AuthCallback() {
  const router = useRouter()
  useEffect(() => {
    if (router.canGoBack()) router.back()
    else router.replace('/')
  }, [router])
  return null
}
