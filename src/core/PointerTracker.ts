import { interpolatePath, magnitude, dot } from '../utils/math'
import { getSequinsInRadius } from './SequinGrid'
import { applyPointerImpulse } from './PhysicsEngine'
import type { Sequin } from './Sequin'

interface PointerState {
  x: number
  y: number
  prevX: number
  prevY: number
}

/**
 * 멀티터치 포인터 추적기.
 * pointerId별로 상태를 관리하여 두 손가락 동시 스와이프를 지원.
 */
export class PointerTracker {
  private pointers = new Map<number, PointerState>()
  private sequins: Sequin[] = []
  private brushRadius = 40

  setSequins(s: Sequin[]) { this.sequins = s }
  setBrushRadius(r: number) { this.brushRadius = r }

  onDown(e: PointerEvent): void {
    this.pointers.set(e.pointerId, {
      x: e.offsetX, y: e.offsetY,
      prevX: e.offsetX, prevY: e.offsetY,
    })
    this.processMove(e.pointerId, e.offsetX, e.offsetY)
  }

  onMove(e: PointerEvent): void {
    const prev = this.pointers.get(e.pointerId)
    if (!prev) return
    this.processMove(e.pointerId, e.offsetX, e.offsetY)
    prev.prevX = prev.x
    prev.prevY = prev.y
    prev.x = e.offsetX
    prev.y = e.offsetY
  }

  onUp(e: PointerEvent): void {
    this.pointers.delete(e.pointerId)
  }

  /**
   * 이전 위치 → 현재 위치 경로를 보간하여 빠른 스와이프에서도
   * 스팽글을 빠짐없이 감지한다.
   */
  private processMove(id: number, x: number, y: number): void {
    const prev = this.pointers.get(id)
    if (!prev) return

    // 보간 간격 = brushRadius의 절반 (촘촘히 탐색)
    const step = Math.max(this.brushRadius * 0.5, 4)
    const points = interpolatePath(prev.x, prev.y, x, y, step)

    for (const pt of points) {
      const dx = pt.x - prev.x
      const dy = pt.y - prev.y
      const speed = magnitude(dx, dy)

      const affected = getSequinsInRadius(this.sequins, pt.x, pt.y, this.brushRadius)

      for (const i of affected) {
        const s = this.sequins[i]
        // 여백 스팽글(이미지 밖)은 뒤집기 대상에서 제외
        if (s.isOutOfBounds) continue
        const scx = s.x + s.size / 2
        const scy = s.y + s.size / 2

        /**
         * 방향성 뒤집기 (핵심 알고리즘):
         *
         * 스팽글 중심 → 포인터 방향 벡터 (sx, sy)와
         * 포인터 이동 방향 벡터 (dx, dy)의 내적을 계산.
         *
         * 내적 > 0: 포인터가 스팽글 위를 "지나가는" 방향
         *   → 스팽글이 포인터 이동 방향으로 넘어감 (앞면 보이기)
         * 내적 < 0: 포인터가 스팽글에서 "멀어지는" 방향
         *   → 스팽글이 뒤쪽으로 넘어감 (뒷면 보이기)
         *
         * 이 로직이 실제 쿠션을 손으로 쓸 때의 물리와 일치한다.
         */
        const sx = pt.x - scx
        const sy = pt.y - scy
        const d = dot(sx, sy, dx, dy)
        const targetRot = d >= 0 ? Math.PI : 0

        applyPointerImpulse(this.sequins, [i], speed, targetRot)
      }
    }
  }

  get activeCount(): number { return this.pointers.size }
}
