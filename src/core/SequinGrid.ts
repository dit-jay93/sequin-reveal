import type { Sequin } from './Sequin'
import { sampleColor, coverFitTransform } from './ImageProcessor'

/**
 * Staggered(벽돌) 배치 격자 생성.
 *
 * 홀수 행은 짝수 행 대비 x를 S/2 만큼 오른쪽으로 어긋나게 배치하여
 * 실제 리버서블 스팽글 쿠션의 벽돌 패턴을 재현한다.
 *
 * 각 스팽글은 자신의 중심에 해당하는 이미지 픽셀의 색상을 frontColor로 저장.
 */
export function buildGrid(
  canvasW: number,
  canvasH: number,
  sequinSize: number,
  imageData: ImageData,
  imgW: number,
  imgH: number
): Sequin[] {
  const S = sequinSize
  const S2 = S / 2

  // 이미지를 캔버스에 cover fit 시키는 변환 파라미터
  const { scale, offsetX, offsetY } = coverFitTransform(imgW, imgH, canvasW, canvasH)

  const sequins: Sequin[] = []

  // 행/열 수: 화면 밖까지 조금 더 채워 경계 스팽글이 잘리지 않게
  const rows = Math.ceil(canvasH / S) + 2
  const cols = Math.ceil(canvasW / S) + 2

  for (let row = 0; row < rows; row++) {
    // 홀수 행은 S/2 오프셋 → 벽돌 패턴
    const xOffset = (row % 2 === 1) ? S2 : 0
    const y = row * S - S // 위쪽 여백 한 줄

    for (let col = 0; col < cols; col++) {
      const x = col * S + xOffset - S // 왼쪽 여백 한 줄

      // 스팽글 중심의 이미지 좌표 계산 (contain fit 역변환)
      const cx = (x + S2 - offsetX) / scale
      const cy = (y + S2 - offsetY) / scale

      // contain fit 여백: 이미지 바깥 영역의 스팽글은 앞면 공개 불가
      const isOutOfBounds = cx < 0 || cx >= imgW || cy < 0 || cy >= imgH

      const frontColor = isOutOfBounds
        ? [20, 20, 20] as [number, number, number]   // 여백 = 거의 검정
        : sampleColor(imageData, cx, cy)

      sequins.push({
        x,
        y,
        size: S,
        frontColor,
        rotation: 0,
        targetRotation: 0,
        angularVelocity: 0,
        highlightSeed: Math.random(),
        isDirty: true,
        isOutOfBounds,
      })
    }
  }

  return sequins
}

/** 스팽글 인덱스 → 해당 스팽글 포함 여부 (x,y 범위 체크) */
export function getSequinsInRadius(
  sequins: Sequin[],
  px: number,
  py: number,
  radius: number
): number[] {
  const result: number[] = []
  const r2 = radius * radius
  for (let i = 0; i < sequins.length; i++) {
    const s = sequins[i]
    const cx = s.x + s.size / 2
    const cy = s.y + s.size / 2
    const dx = cx - px
    const dy = cy - py
    if (dx * dx + dy * dy <= r2) result.push(i)
  }
  return result
}
