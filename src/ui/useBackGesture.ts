import { useEffect, useRef } from 'react'

/** Sends the phone's Back button or gesture to `onBack`. Pass null to let it leave the app. */
export function useBackGesture(onBack: (() => void) | null) {
  const latest = useRef(onBack)

  // Runs after every render: each Back uses up the extra history entry, so it is added again
  useEffect(() => {
    latest.current = onBack
    if (onBack && !history.state?.canGoBack) history.pushState({ canGoBack: true }, '')
  })

  useEffect(() => {
    const onPopState = () => latest.current?.()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
}
