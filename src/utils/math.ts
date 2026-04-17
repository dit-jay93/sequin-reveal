/** 두 점 사이 선형 보간 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** 2D 벡터 내적 */
export function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by
}

/** 2D 벡터 길이 */
export function magnitude(x: number, y: number): number {
  return Math.sqrt(x * x + y * y)
}

/** 두 점 사이 거리 */
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return magnitude(x2 - x1, y2 - y1)
}

/** 값을 [min, max] 범위로 클램프 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/** 두 선분 사이 보간 경로의 점들을 반환 (빠른 스와이프 보간용) */
export function interpolatePath(
  x1: number, y1: number,
  x2: number, y2: number,
  step: number
): Array<{ x: number; y: number }> {
  const dist = distance(x1, y1, x2, y2)
  if (dist < step) return [{ x: x2, y: y2 }]

  const points: Array<{ x: number; y: number }> = []
  const count = Math.ceil(dist / step)
  for (let i = 1; i <= count; i++) {
    const t = i / count
    points.push({ x: lerp(x1, x2, t), y: lerp(y1, y2, t) })
  }
  return points
}
