import { useRef, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { loadImagePixels } from '../core/ImageProcessor'

/** 파일 선택 / 드래그앤드롭 / 모바일 카메라 촬영 업로드 UI */
export function ImageUploader() {
  const setImage = useAppStore((s) => s.setImage)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const processFile = async (file: File) => {
    setError(null)
    if (file.size > 20 * 1024 * 1024) {
      setError('파일이 너무 큽니다 (최대 20MB)')
      return
    }
    if (!file.type.match(/image\/(jpeg|png|webp|heic)/i)) {
      setError('JPEG, PNG, WebP, HEIC 파일만 지원합니다')
      return
    }
    try {
      const src = URL.createObjectURL(file)
      const { imageData, width, height } = await loadImagePixels(file)
      setImage(file, src, imageData, width, height)
    } catch {
      setError('이미지를 불러올 수 없습니다')
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
      {/* 드롭존 */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`
          flex flex-col items-center gap-6 p-12 rounded-3xl border-2 border-dashed transition-all duration-200
          ${isDragging
            ? 'border-white/60 bg-white/10 scale-105'
            : 'border-white/20 bg-white/5'
          }
        `}
        style={{ backdropFilter: 'blur(12px)' }}
      >
        {/* 아이콘 */}
        <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-white text-xl font-medium mb-1">사진을 업로드하세요</p>
          <p className="text-white/50 text-sm">드래그 앤 드롭 또는 클릭</p>
        </div>

        {/* 버튼 그룹 */}
        <div className="flex gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors"
          >
            파일 선택
          </button>
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors"
          >
            카메라
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        className="hidden"
        onChange={onFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onFileChange}
      />
    </div>
  )
}
