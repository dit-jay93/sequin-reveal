import type { Sequin } from './Sequin'
import { FACE_THRESHOLD } from './Sequin'
import { rgbToString, hslToRgb, BACK_THEMES } from '../utils/color'
import type { BackTheme } from '../utils/color'

const GAP = 1          // 스팽글 간 미세 간격 (그리드 패턴이 보이게)
const RADIUS_RATIO = 0.15  // 모서리 라운드 반경 = size * 이 값

/**
 * 단일 스팽글을 Canvas 2D Context에 그린다.
 *
 * 핵심 원리: 실제 스팽글이 가로축 기준으로 뒤집힐 때,
 * 관찰자에게 보이는 너비는 cos(rotation)에 비례하여 줄어든다.
 * → scaleX = |cos(rotation)| 로 타원형 투영 표현
 * → rotation이 π/2 미만이면 뒷면, 이상이면 앞면
 */
export function drawSequin(
  ctx: CanvasRenderingContext2D,
  s: Sequin,
  theme: BackTheme,
  time: number
): void {
  const { x, y, size, frontColor, rotation, highlightSeed } = s
  const half = size / 2
  const cx = x + half
  const cy = y + half

  // 가로축 투영 스케일 (뒤집히는 중간 상태 표현)
  const scaleX = Math.abs(Math.cos(rotation))
  const renderW = (size - GAP) * scaleX
  const renderH = size - GAP

  // 너비가 0 이하면 스킵 (π/2 근처에서 보이지 않는 순간)
  if (renderW < 0.5) return

  const isFront = rotation >= FACE_THRESHOLD

  ctx.save()
  ctx.translate(cx, cy)

  // 중간 회전 상태에서 미세 그림자 (입체감)
  if (scaleX < 0.7 && scaleX > 0.1) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = size * 0.1
    ctx.shadowOffsetY = size * 0.05
  }

  // 둥근 모서리 사각형 경로 그리기
  const hw = renderW / 2
  const hh = renderH / 2
  // border-radius는 스케일 변환 전 원래 크기 기준으로 계산
  const borderR = (size - GAP) * RADIUS_RATIO

  ctx.beginPath()
  if (ctx.roundRect) {
    ctx.roundRect(-hw, -hh, renderW, renderH, borderR * scaleX)
  } else {
    roundRectFallback(ctx, -hw, -hh, renderW, renderH, borderR * scaleX)
  }
  ctx.closePath()
  ctx.shadowColor = 'transparent'

  if (isFront) {
    drawFront(ctx, frontColor, renderW, renderH)
  } else {
    drawBack(ctx, theme, renderW, renderH, highlightSeed, rotation, time, cx, cy)
  }

  ctx.restore()
}

/** 앞면: 이미지 색상 + 약한 하이라이트 */
function drawFront(
  ctx: CanvasRenderingContext2D,
  frontColor: [number, number, number],
  _w: number,
  h: number
): void {
  const [r, g, b] = frontColor
  ctx.fillStyle = rgbToString(r, g, b)
  ctx.fill()

  // 약한 스페큘러 (앞면은 이미지 색이 주인공)
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2)
  grad.addColorStop(0, 'rgba(255,255,255,0.12)')
  grad.addColorStop(0.3, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fill()
}

/**
 * 뒷면: 메탈릭 실버 렌더링.
 *
 * 구현 원리:
 * 1. highlightSeed로 스팽글별 밝기를 미세하게 다르게 → 실제 쿠션의 들쭉날쭉한 반사
 * 2. 상단 20% 영역에 강한 스페큘러 → 광원에서 오는 빛의 하이라이트
 * 3. 회전 중(scaleX 0.3~0.8)일 때 더 밝게 → 빛이 튀는 느낌
 * 4. 홀로그래픽 테마: 위치 기반 HSL 색조 변주
 */
function drawBack(
  ctx: CanvasRenderingContext2D,
  theme: BackTheme,
  _w: number,
  h: number,
  seed: number,
  rotation: number,
  time: number,
  cx: number,
  cy: number
): void {
  const themeColors = BACK_THEMES[theme]
  const [br, bg, bb] = themeColors.base
  const [hr, hg, hb] = themeColors.highlight

  // scaleX 기반 추가 밝기 (뒤집히는 중 더 반짝임)
  const scaleX = Math.abs(Math.cos(rotation))
  const rotateBright = scaleX < 0.7 ? 1 + (1 - scaleX) * 0.4 : 1

  // 개별 스팽글 랜덤 밝기 (-15 ~ +15)
  const seedBright = (seed - 0.5) * 30

  const base = rgbToString(
    Math.min(255, br * rotateBright + seedBright),
    Math.min(255, bg * rotateBright + seedBright),
    Math.min(255, bb * rotateBright + seedBright)
  )

  if (theme === 'holo') {
    // 홀로그래픽: 위치 + 시간으로 무지개 색조 변주
    const hue = ((cx + cy) * 0.5 + time * 0.02) % 360
    const [hr2, hg2, hb2] = hslToRgb(hue, 0.6, 0.7)
    ctx.fillStyle = rgbToString(
      Math.min(255, hr2 * rotateBright),
      Math.min(255, hg2 * rotateBright),
      Math.min(255, hb2 * rotateBright)
    )
  } else {
    ctx.fillStyle = base
  }
  ctx.fill()

  // 상단 20% 스페큘러 하이라이트 (광원 느낌)
  const grad = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + h * 0.35)
  grad.addColorStop(0, `rgba(${hr},${hg},${hb},${0.55 + seed * 0.3})`)
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fill()

  // 얇은 테두리로 스팽글 경계 강조
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'
  ctx.lineWidth = 0.5
  ctx.stroke()
}

/** roundRect 폴리필 (Safari 구버전 대응) */
function roundRectFallback(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number,
  r: number
): void {
  const minR = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + minR, y)
  ctx.lineTo(x + w - minR, y)
  ctx.arcTo(x + w, y, x + w, y + minR, minR)
  ctx.lineTo(x + w, y + h - minR)
  ctx.arcTo(x + w, y + h, x + w - minR, y + h, minR)
  ctx.lineTo(x + minR, y + h)
  ctx.arcTo(x, y + h, x, y + h - minR, minR)
  ctx.lineTo(x, y + minR)
  ctx.arcTo(x, y, x + minR, y, minR)
}

/** 전체 캔버스 렌더 (더티 플래그 기반 선택적 렌더링) */
export function renderFrame(
  ctx: CanvasRenderingContext2D,
  sequins: Sequin[],
  theme: BackTheme,
  time: number,
  fullRedraw = false
): void {
  if (fullRedraw) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  }

  for (const s of sequins) {
    if (!fullRedraw && !s.isDirty) continue

    // 해당 스팽글 영역만 클리어 (부분 렌더링 최적화)
    if (!fullRedraw) {
      ctx.clearRect(s.x - 1, s.y - 1, s.size + 2, s.size + 2)
    }

    drawSequin(ctx, s, theme, time)
    s.isDirty = false
  }
}
