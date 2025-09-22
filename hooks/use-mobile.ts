import { useEffect, useState } from 'react'

// Lightweight hook used in some UI components. Returns true if window.innerWidth < 768.
export default function useMobile() {
  const [isMobile, setIsMobile] = useState<boolean>(false)
  useEffect(() => {
    function check() {
      setIsMobile(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  return isMobile
}
