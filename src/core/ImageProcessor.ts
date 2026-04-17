import type { RGB } from '../utils/color'

/** 이미지를 Canvas에 그리고 픽셀 데이터 반환 */
export function loadImagePixels(
  file: File | string,
  maxDim = 2048
): Promise<{ imageData: ImageData; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let { naturalWidth: w, naturalHeight: h } = img
      // 긴 변 기준 2048px 이내로 리사이즈
      if (Math.max(w, h) > maxDim) {
        const scale = maxDim / Math.max(w, h)
        w = Math.round(w * scale)
        h = Math.round(h * scale)
      }
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, w, h)
      resolve({ imageData: ctx.getImageData(0, 0, w, h), width: w, height: h })
    }
    img.onerror = reject
    img.src = typeof file === 'string' ? file : URL.createObjectURL(file)
  })
}

/**
 * 이미지 좌표 (cx, cy) 주변 3x3 픽셀 평균 색상 샘플링.
 * 단순 단일 픽셀보다 안티에일리어싱 효과로 더 자연스러운 앞면 색 제공.
 */
export function sampleColor(
  imageData: ImageData,
  cx: number,
  cy: number
): RGB {
  const { data, width, height } = imageData
  let r = 0, g = 0, b = 0, count = 0

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const px = Math.round(cx) + dx
      const py = Math.round(cy) + dy
      if (px < 0 || px >= width || py < 0 || py >= height) continue
      const idx = (py * width + px) * 4
      r += data[idx]
      g += data[idx + 1]
      b += data[idx + 2]
      count++
    }
  }

  if (count === 0) return [128, 128, 128]
  return [r / count, g / count, b / count]
}

/**
 * 이미지 데이터를 화면 크기에 맞게 contain fit 좌표 변환.
 *
 * Math.min 사용 → 이미지 전체가 캔버스 안에 들어오도록 축소.
 * (Math.max 였던 cover 방식은 이미지가 잘려 업로드 시 손실 발생)
 * 나머지 여백 영역의 스팽글은 뒷면 색상을 유지해 자연스러운 테두리를 형성.
 */
export function coverFitTransform(
  imgW: number, imgH: number,
  canvasW: number, canvasH: number
): { scale: number; offsetX: number; offsetY: number } {
  const scale = Math.min(canvasW / imgW, canvasH / imgH)
  const offsetX = (canvasW - imgW * scale) / 2
  const offsetY = (canvasH - imgH * scale) / 2
  return { scale, offsetX, offsetY }
}
