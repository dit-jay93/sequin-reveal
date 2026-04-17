import { useEffect, useRef } from 'react'

type FrameCallback = (deltaTime: number, timestamp: number) => void

/** RAF 루프를 React 라이프사이클에 맞게 관리 */
export function useAnimationFrame(callback: FrameCallback, active: boolean) {
  const rafRef = useRef<number>(0)
  const prevTimeRef = useRef<number>(0)
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current)
      return
    }

    const loop = (timestamp: number) => {
      const delta = prevTimeRef.current ? timestamp - prevTimeRef.current : 16.67
      prevTimeRef.current = timestamp
      callbackRef.current(delta, timestamp)
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active])
}
