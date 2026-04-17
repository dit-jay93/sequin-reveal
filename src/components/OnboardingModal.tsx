import { useState } from 'react'
import { useAppStore } from '../store/appStore'

const STEPS = [
  {
    icon: '📷',
    title: '사진 선택',
    desc: '갤러리에서 사진을 선택하거나 카메라로 직접 촬영하세요.',
  },
  {
    icon: '✨',
    title: '스팽글로 변신',
    desc: '사진이 수천 개의 반짝이는 메탈릭 스팽글로 덮입니다.',
  },
  {
    icon: '👆',
    title: '손가락으로 쓸어보세요',
    desc: '화면을 쓸면 스팽글이 뒤집히며 숨겨진 이미지가 나타납니다.',
  },
]

export function OnboardingModal() {
  const { isOnboardingDone, dismissOnboarding } = useAppStore()
  const [step, setStep] = useState(0)

  if (isOnboardingDone) return null

  const isLast = step === STEPS.length - 1

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="flex flex-col items-center gap-6 p-8 rounded-3xl max-w-xs w-full mx-4"
        style={{ background: 'rgba(20,20,25,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* 단계 인디케이터 */}
        <div className="flex gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-6 bg-white' : 'w-1.5 bg-white/30'
              }`}
            />
          ))}
        </div>

        <div className="text-5xl">{STEPS[step].icon}</div>

        <div className="text-center">
          <h3 className="text-white font-semibold text-xl mb-2">{STEPS[step].title}</h3>
          <p className="text-white/60 text-sm leading-relaxed">{STEPS[step].desc}</p>
        </div>

        <div className="flex gap-3 w-full">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-3 rounded-xl bg-white/10 text-white/70 text-sm hover:bg-white/15 transition-colors"
            >
              이전
            </button>
          )}
          <button
            onClick={() => isLast ? dismissOnboarding() : setStep(step + 1)}
            className="flex-1 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-white/90 transition-colors"
          >
            {isLast ? '시작하기' : '다음'}
          </button>
        </div>
      </div>
    </div>
  )
}
