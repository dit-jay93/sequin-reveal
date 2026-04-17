import { useEffect, useRef } from 'react'

interface CanvasSize { width: number; height: number; dpr: number }

/**
 * Canvas를 DPR(Device Pixel Ratio)에 맞게 설정하고,
 * 창 크기 변경 시 자동으로 리사이즈한다.
 *
 * 성능 이유: DPR 배율 적용으로 Retina 디스플레이에서
 * 선명하게 렌더링하되, CSS 크기는 논리적 크기 유지.
 */
export function useCanvasResize(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  onResize: (size: CanvasSize) => void
) {
  const onResizeRef = useRef(onResize)
  onResizeRef.current = onResize

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const apply = () => {
      const dpr = window.devicePixelRatio || 1
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      const ctx = canvas.getContext('2d')!
      ctx.scale(dpr, dpr)
      onResizeRef.current({ width: w, height: h, dpr })
    }

    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [canvasRef])
}
