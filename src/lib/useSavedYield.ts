import { useState } from 'react'

/** Husker valgt antall, så det overlever at telefonen lukker appen midt i matlagingen. */
export function useSavedYield(id: string, initial: number): [number, (value: number) => void] {
  const key = `kokeboka:antall:${id}`
  const [value, setValue] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(key))
      return Number.isFinite(saved) && saved > 0 ? saved : initial
    } catch {
      return initial
    }
  })

  const save = (next: number): void => {
    setValue(next)
    try {
      localStorage.setItem(key, String(next))
    } catch {
      // Lagring kan være blokkert. Kalkulatoren virker uansett.
    }
  }
  return [value, save]
}
