import { useState, useEffect } from 'react'

const hasWindow = typeof window !== 'undefined'

const getWindowDimensions = () => {
  if (!hasWindow) {
    return {}
  }
  const width = window.innerWidth
  const height = window.innerHeight
  const size: Spaciousness = width < 500 ? 'sm' : width < 800 ? 'md' : 'lg'
  return {
    width,
    height,
    size
  }
}

export type Spaciousness = 'sm' | 'md' | 'lg'

export const useWindowDimensions: () => {
  width?: number
  height?: number
  size?: Spaciousness
} = () => {
  const [windowDimensions, setWindowDimensions] = useState(getWindowDimensions())

  useEffect(() => {
    if (!hasWindow) {
      return
    }
    const handleResize = () => {
      setWindowDimensions(getWindowDimensions())
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return windowDimensions
}
