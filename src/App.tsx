import { useCallback, useEffect, useState } from 'react'
import { useAppStore } from './store/appStore'
import { SequinCanvas } from './components/SequinCanvas'
import { ImageUploader } from './components/ImageUploader'
import { Toolbar } from './components/Toolbar'
import { SettingsPanel } from './components/SettingsPanel'
import { OnboardingModal } from './components/OnboardingModal'
import { ShareModal } from './components/ShareModal'
import { getShare, downloadSharedImage } from './lib/shareService'
import { loadImagePixels } from './core/ImageProcessor'

export default function App() {
  const { imageSrc, isSequinized, setImage } = useAppStore()
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [sharedBanner, setSharedBanner] = useState(false) // 공유 링크로 열렸을 때 안내

  const callCanvas = (method: string) => {
    const api = (window as any).__sequinCanvas
    api?.[method]?.()
  }

  const handleReset    = useCallback(() => callCanvas('handleReset'), [])
  const handleRevealAll = useCallback(() => callCanvas('handleRevealAll'), [])
  const handleSave     = useCallback(() => callCanvas('handleSave'), [])
  const handleShare    = useCallback(() => setIsShareModalOpen(true), [])

  const handleNewPhoto = () => {
    useAppStore.setState({
      imageFile: null, imageSrc: null, imageData: null, isSequinized: false,
    })
    // URL 파라미터도 제거
    window.history.replaceState({}, '', window.location.pathname)
  }

  // 앱 로드 시 ?share=id 파라미터 처리
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shareId = params.get('share')
    if (!shareId) return

    ;(async () => {
      try {
        const record = await getShare(shareId)
        if (!record) return

        const file = await downloadSharedImage(record.image_url)
        const { imageData, width, height } = await loadImagePixels(file)
        const src = URL.createObjectURL(file)
        setImage(file, src, imageData, width, height)
        setSharedBanner(true)

        // 3초 후 배너 숨김
        setTimeout(() => setSharedBanner(false), 4000)
      } catch (e) {
        console.error('공유 이미지 로드 실패:', e)
      }
    })()
  }, [setImage])

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#0A0A0A' }}>
      {/* 배경 블러 */}
      {imageSrc && (
        <img
          src={imageSrc}
          className="absolute inset-0 w-full h-full object-cover opacity-15"
          style={{ filter: 'blur(24px)', transform: 'scale(1.1)' }}
          alt=""
        />
      )}

      {/* 스팽글 캔버스 */}
      <SequinCanvas onReset={() => {}} onRevealAll={() => {}} onSave={() => {}} />

      {/* 이미지 미업로드 시 업로더 */}
      {!imageSrc && <ImageUploader />}

      {/* 상단 헤더 */}
      <header
        className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-4"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)' }}
      >
        <span className="text-white font-semibold text-base" style={{ letterSpacing: '0.12em' }}>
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

      {/* 공유 링크로 열렸을 때 안내 배너 */}
      {sharedBanner && (
        <div
          className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-5 py-3 rounded-2xl text-sm text-white font-medium"
          style={{
            background: 'rgba(255,255,255,0.12)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.2)',
            animation: 'fadeInDown 0.4s ease',
          }}
        >
          👆 손가락으로 쓸어서 이미지를 확인해보세요!
        </div>
      )}

      {/* 하단 툴바 */}
      {isSequinized && (
        <Toolbar
          onReset={handleReset}
          onRevealAll={handleRevealAll}
          onSave={handleSave}
          onShare={handleShare}
        />
      )}

      {/* 설정 드로어 */}
      <SettingsPanel />

      {/* 온보딩 모달 */}
      <OnboardingModal />

      {/* 공유 모달 */}
      {isShareModalOpen && <ShareModal onClose={() => setIsShareModalOpen(false)} />}

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translate(-50%, -8px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>
  )
}
