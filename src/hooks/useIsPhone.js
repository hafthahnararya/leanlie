import { useEffect, useState } from 'react'

export default function useIsPhone() {
  const [isPhone, setIsPhone] = useState(window.innerWidth < 768)

  useEffect(() => {
    const onResize = () => setIsPhone(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return isPhone
}
