import { useEffect } from 'react'
import { useApp } from '../state/context'

/**
 * Makes the track shown in the URL the "current track" of the app, so the Dashboard and the navigation
 * agree with the page you landed on (also after a direct visit such as /roadmap/web).
 */
export function useSyncTrack(trackId: string | undefined) {
  const { setTid } = useApp()
  useEffect(() => {
    if (trackId) setTid(trackId)
  }, [trackId, setTid])
}
