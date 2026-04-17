import { useCallback } from 'react'
import { useAppStore } from './store/appStore'
import { SequinCanvas } from './components/SequinCanvas'
import { ImageUploader } from './components/ImageUploader'
import { Toolbar } from './components/Toolbar'
import { SettingsPanel } from './components/SettingsPanel'
import { OnboardingModal } from './components/OnboardingModal'

export default function App() {
  const { imageSrc, isSequinized } = useAppStore()

  const callCanvas = (method: string) => {
    const api = (window as any).__sequinCanvas
    api?.[method]?.()
  }

  const handleReset = useCallback(() => callCanvas('handleReset'), [])
  const handleRevealAll = useCallback(() => callCanvas('handleRevealAll'), [])
  const handleSave = useCallback(() => callCanvas('handleSave'), [])

  const handleNewPhoto = () => {
    useAppStore.setState({
      imageFile: null,
      imageSrc: null,
      imageData: null,
      isSequinized: false,
    })
  }

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#0A0A0A' }}>
      {/* 배경: 원본 이미지 블러 (스팽글 캔버스 뒤 분위기용) */}
      {imageSrc && (
        <img
          src={imageSrc}
          className="absolute inset-0 w-full h-full object-cover opacity-15"
          style={{ filter: 'blur(24px)', transform: 'scale(1.1)' }}
          alt=""
        />
      )}

      {/* 스팽글 캔버스 */}
      <SequinCanvas
        onReset={() => {}}
        onRevealAll={() => {}}
        onSave={() => {}}
      />

      {/* 이미지 미업로드 시 업로더 UI */}
      {!imageSrc && <ImageUploader />}

      {/* 상단 헤더 */}
      <header
        className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-4"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)' }}
      >
        <span className="text-white font-semibold text-base tracking-widest" style={{ letterSpacing: '0.12em' }}>
          ✦ SEQUIN REVEAL
        </span>
        {imageSrc && (
          <button
            onClick={handleNewPhoto}
            className="text-white/50 hover:text-white text-sm transition-colors px-3 py-1 rounded-lg hover:bg-white/10"
          >
            새 사진
          </button>
        )}
      </header>

      {/* 하단 툴바 */}
      {isSequinized && (
        <Toolbar
          onReset={handleReset}
          onRevealAll={handleRevealAll}
          onSave={handleSave}
        />
      )}

      {/* 설정 드로어 */}
      <SettingsPanel />

      {/* 온보딩 모달 */}
      <OnboardingModal />
    </div>
  )
}
