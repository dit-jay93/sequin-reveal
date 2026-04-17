import type { RGB } from '../utils/color'

/**
 * 스팽글 단일 엔티티.
 * rotation: 0 = 뒷면, Math.PI = 앞면 (가로축 기준 회전)
 */
export interface Sequin {
  x: number               // 좌상단 x (staggered 오프셋 포함)
  y: number               // 좌상단 y
  size: number            // 한 변 길이 (px)
  frontColor: RGB         // 이미지에서 샘플된 앞면 색
  rotation: number        // 현재 회전각 (rad)
  targetRotation: number  // 물리 목표 회전각
  angularVelocity: number // 현재 각속도
  highlightSeed: number   // 0~1, 개별 스팽글 반사 패턴 난수
  isDirty: boolean        // 이 프레임에서 재렌더 필요 여부
  isOutOfBounds: boolean  // 이미지 영역 밖 여백 스팽글 (contain fit 시 발생)
}

/** 밀도 프리셋 → 스팽글 한 변 크기 (px) */
export const DENSITY_PRESET = {
  ultra:  8,
  high:   12,
  medium: 18,
  low:    28,
} as const

export type DensityKey = keyof typeof DENSITY_PRESET

/** 뒷면/앞면 판정 임계값 */
export const FACE_THRESHOLD = Math.PI / 2
