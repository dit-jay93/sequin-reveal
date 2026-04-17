import type { Sequin } from './Sequin'

const STIFFNESS = 0.22   // 스프링 강성 (높을수록 빠르게 목표 도달)
const DAMPING = 0.62     // 감쇠 (낮을수록 더 많이 출렁거림)
const SLEEP_THRESHOLD = 0.001  // 이 이하면 정지 처리

/**
 * 스프링 물리 업데이트 (매 프레임 호출).
 *
 * 공식: a = (target - current) * stiffness - velocity * damping
 * → 목표 각도를 향해 가속하되, 속도에 비례해 제동
 * → 약간의 오버슈팅 후 자연스럽게 정착 (쿠션 찰랑거림)
 *
 * @returns 이 프레임에서 실제로 움직인 스팽글 수 (성능 모니터링용)
 */
export function updatePhysics(sequins: Sequin[], deltaTime: number): number {
  // deltaTime을 60fps 기준으로 정규화 (프레임레이트 독립)
  const dt = Math.min(deltaTime / 16.67, 3)
  let activeCount = 0

  for (const s of sequins) {
    if (s.rotation === s.targetRotation && s.angularVelocity === 0) continue

    const delta = s.targetRotation - s.rotation
    const acc = delta * STIFFNESS - s.angularVelocity * DAMPING

    s.angularVelocity += acc * dt
    s.rotation += s.angularVelocity * dt

    // 목표 근처에서 스냅 (떨림 방지)
    if (Math.abs(delta) < SLEEP_THRESHOLD && Math.abs(s.angularVelocity) < SLEEP_THRESHOLD) {
      s.rotation = s.targetRotation
      s.angularVelocity = 0
    } else {
      s.isDirty = true
      activeCount++
    }
  }

  return activeCount
}

/**
 * 포인터 속도에 비례한 추가 각속도 부여.
 * 힘차게 쓸면 스팽글이 더 강하게 펄럭이는 효과.
 */
export function applyPointerImpulse(
  sequins: Sequin[],
  indices: number[],
  pointerSpeed: number,  // px/frame
  targetRotation: number
): void {
  // 속도를 0.01~0.3 범위의 충격으로 변환
  const impulse = Math.min(pointerSpeed * 0.008, 0.3)

  for (const i of indices) {
    const s = sequins[i]
    s.targetRotation = targetRotation
    // 목표 방향으로 초기 각속도 부여 (더 자연스러운 뒤집힘)
    const dir = targetRotation > s.rotation ? 1 : -1
    s.angularVelocity += dir * impulse
    s.isDirty = true
  }
}
