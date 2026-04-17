/** RGB 튜플 타입 */
export type RGB = [number, number, number]

/** RGB를 CSS 색상 문자열로 */
export function rgbToString(r: number, g: number, b: number, a = 1): string {
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`
}

/** 두 RGB 색상 보간 */
export function lerpRGB(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]
}

/** HSL → RGB 변환 (홀로그래픽 효과용) */
export function hslToRgb(h: number, s: number, l: number): RGB {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0) * 255, f(8) * 255, f(4) * 255]
}

/** 뒷면 테마별 기본 색상 */
export const BACK_THEMES = {
  silver: { base: [184, 184, 184] as RGB, highlight: [240, 240, 245] as RGB },
  gold:   { base: [180, 150, 60]  as RGB, highlight: [240, 210, 120] as RGB },
  rose:   { base: [192, 140, 140] as RGB, highlight: [240, 180, 180] as RGB },
  black:  { base: [40,  40,  45]  as RGB, highlight: [80,  80,  90]  as RGB },
  holo:   { base: [160, 160, 180] as RGB, highlight: [220, 220, 255] as RGB },
} as const

export type BackTheme = keyof typeof BACK_THEMES
