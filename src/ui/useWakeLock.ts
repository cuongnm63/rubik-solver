import { useEffect } from 'react'

/** Keeps the screen on, because both hands are busy with the cube. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let stopped = false

    async function request() {
      if (document.visibilityState !== 'visible') return
      try {
        const granted = await navigator.wakeLock?.request('screen')
        if (stopped) void granted?.release()
        else lock = granted
      } catch {
        // Refused in low power mode: the screen just dims as usual
      }
    }

    void request()
    // The browser drops the lock whenever the page is hidden
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [])
}
