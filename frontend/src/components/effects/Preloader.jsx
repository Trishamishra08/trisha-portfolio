import { useEffect } from 'react'

/** Immediately reveals the portfolio without blocking the initial paint behind a splash counter. */
export default function Preloader({ onDone }) {
  useEffect(() => {
    onDone()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
