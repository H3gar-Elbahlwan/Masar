import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { setNavigate } from './navigateStore'

/** Lets tests reach pages that are no longer in the side menu (Discover, Radar). */
export default function NavigateProbe() {
  const navigate = useNavigate()
  useEffect(() => {
    setNavigate(navigate)
  }, [navigate])
  return null
}
