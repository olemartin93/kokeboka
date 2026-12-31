import { useEffect, useState } from 'react'

/** Fullskjermsvinduer får et eget steg i historikken, så tilbakeknappen lukker dem og ikke siden. */
export function useOverlay<T>() {
  const [value, setValue] = useState<T | null>(null)

  useEffect(() => {
    const close = () => setValue(null)
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [])

  return {
    value,
    setValue,
    open: (next: T): void => {
      history.pushState(null, '')
      setValue(next)
    },
    close: (): void => history.back(),
  }
}
