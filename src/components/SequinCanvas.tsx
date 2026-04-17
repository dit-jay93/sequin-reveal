import { useRef, useCallback, useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { useAnimationFrame } from '../hooks/useAnimationFrame'
import { useCanvasResize } from '../hooks/useCanvasResize'
import { buildGrid } from '../core/SequinGrid'
import { renderFrame } from '../core/SequinRenderer'
import { updatePhysics } from '../core/PhysicsEngine'
import { PointerTracker } from '../core/PointerTracker'
import { DENSITY_PRESET } from '../core/Sequin'
import type { Sequin } from '../core/Sequin'

/** 웨이브 애니메이션으로 모든 스팽글을 일괄 뒤집기 (리셋 / 전체공개) */
function triggerWave(
  sequins: Sequin[],
  _canvasW: number,
  target: number,   // 0 = 뒷면, Math.PI = 앞면
  delay = 0.8       // 대각선 웨이브 속도 (ms/px)
) {
  sequins.forEach((s) => {
    // 여백 스팽글(이미지 밖)은 항상 뒷면 유지
    if (s.isOutOfBounds && target === Math.PI) return
    const dist = s.x * 0.7 + s.y * 0.3  // 왼쪽→오른쪽 대각선
    setTimeout(() => {
      s.targetRotation = target
      s.isDirty = true
    }, dist * delay)
  })
}

export function SequinCanvas({
  onReset,
  onRevealAll,
  onSave,
}: {
  onReset: () => void
  onRevealAll: () => void
  onSave: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sequinsRef = useRef<Sequin[]>([])
  const trackerRef = useRef(new PointerTracker())
  const canvasSizeRef = useRef({ width: 0, height: 0 })
  const hasActivePhysicsRef = useRef(false)

  const { imageData, imageW, imageH, density, brushRadius, backTheme, setSequinized } = useAppStore()

  // 캔버스 리사이즈 → 격자 재생성
  useCanvasResize(canvasRef, ({ width, height }) => {
    canvasSizeRef.current = { width, height }
    if (imageData) {
      rebuildGrid(width, height)
    }
  })

  const rebuildGrid = useCallback((w: number, h: number) => {
    if (!imageData) return
    const S = DENSITY_PRESET[density]
    const grid = buildGrid(w, h, S, imageData, imageW, imageH)
    sequinsRef.current = grid
    trackerRef.current.setSequins(grid)
    setSequinized(true)
    hasActivePhysicsRef.current = true

    // 최초 전체 렌더
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx) renderFrame(ctx, grid, backTheme, 0, true)
  }, [imageData, imageW, imageH, density, backTheme, setSequinized])

  // 이미지 변경 또는 밀도 변경 시 격자 재생성
  useEffect(() => {
    const { width, height } = canvasSizeRef.current
    if (width && height && imageData) {
      rebuildGrid(width, height)
    }
  }, [imageData, density, rebuildGrid])

  // 브러시 크기 동기화
  useEffect(() => {
    trackerRef.current.setBrushRadius(brushRadius)
  }, [brushRadius])

  // RAF 루프: 물리 업데이트 → 렌더
  useAnimationFrame((deltaTime, timestamp) => {
    const sequins = sequinsRef.current
    if (!sequins.length) return

    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return

    const activeCount = updatePhysics(sequins, deltaTime)
    hasActivePhysicsRef.current = activeCount > 0

    renderFrame(ctx, sequins, backTheme, timestamp, false)
  }, !!imageData)

  // 포인터 이벤트 핸들러
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    trackerRef.current.onDown(e.nativeEvent)
    hasActivePhysicsRef.current = true
  }, [])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (e.buttons === 0) return
    trackerRef.current.onMove(e.nativeEvent)
    hasActivePhysicsRef.current = true
  }, [])

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    trackerRef.current.onUp(e.nativeEvent)
  }, [])

  // 리셋: 모든 스팽글 뒷면으로 웨이브
  useEffect(() => {
    // onReset prop이 호출되면 외부에서 이 ref를 통해 트리거
  }, [])

  // 외부에서 호출 가능하도록 이벤트 기반 처리
  const handleReset = useCallback(() => {
    const { width } = canvasSizeRef.current
    triggerWave(sequinsRef.current, width, 0)
    hasActivePhysicsRef.current = true
    onReset()
  }, [onReset])

  const handleRevealAll = useCallback(() => {
    const { width } = canvasSizeRef.current
    triggerWave(sequinsRef.current, width, Math.PI)
    hasActivePhysicsRef.current = true
    onRevealAll()
  }, [onRevealAll])

  const handleSave = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'sequin-reveal.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
    onSave()
  }, [onSave])

  // 외부 Toolbar에 함수를 전달하기 위한 useEffect
  useEffect(() => {
    (window as any).__sequinCanvas = { handleReset, handleRevealAll, handleSave }
  }, [handleReset, handleRevealAll, handleSave])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: 'none', cursor: imageData ? 'crosshair' : 'default' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    />
  )
}
