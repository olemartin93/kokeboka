import { useEffect, useState } from 'react'

/** Galleriet får et eget steg i historikken, så tilbakeknappen lukker det i stedet for oppskriften. */
export function useGallery() {
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    const close = () => setIndex(null)
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [])

  return {
    index,
    setIndex,
    open: (next: number): void => {
      history.pushState(null, '')
      setIndex(next)
    },
    close: (): void => history.back(),
  }
}
