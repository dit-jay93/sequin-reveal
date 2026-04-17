import { useAppStore } from '../store/appStore'
import type { DensityKey } from '../core/Sequin'
import type { BackTheme } from '../utils/color'

const DENSITY_LABELS: Record<DensityKey, string> = {
  ultra: 'Ultra (8px)',
  high: 'High (12px)',
  medium: 'Medium (18px)',
  low: 'Low (28px)',
}

const THEME_LABELS: Record<BackTheme, string> = {
  silver: '🪙 실버',
  gold: '✨ 골드',
  rose: '🌸 로즈골드',
  black: '🖤 블랙',
  holo: '🌈 홀로그래픽',
}

export function SettingsPanel() {
  const { isSettingsOpen, density, brushRadius, backTheme,
          toggleSettings, setDensity, setBrushRadius, setBackTheme } = useAppStore()

  return (
    <>
      {/* 오버레이 */}
      {isSettingsOpen && (
        <div
          className="absolute inset-0 z-20"
          onClick={toggleSettings}
        />
      )}

      {/* 드로어 패널 */}
      <div
        className={`
          absolute top-0 right-0 h-full w-72 z-30 flex flex-col gap-6 p-6
          transition-transform duration-300 ease-out
          ${isSettingsOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        style={{
          background: 'rgba(15,15,20,0.92)',
          backdropFilter: 'blur(20px)',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg">설정</h2>
          <button
            onClick={toggleSettings}
            className="text-white/50 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* 브러시 크기 */}
        <div>
          <label className="text-white/70 text-sm block mb-2">
            브러시 크기 <span className="text-white font-medium">{brushRadius}px</span>
          </label>
          <input
            type="range" min={20} max={100} value={brushRadius}
            onChange={(e) => setBrushRadius(Number(e.target.value))}
            className="w-full accent-white"
          />
        </div>

        {/* 스팽글 밀도 */}
        <div>
          <label className="text-white/70 text-sm block mb-2">스팽글 밀도</label>
          <div className="flex flex-col gap-1.5">
            {(Object.keys(DENSITY_LABELS) as DensityKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setDensity(key)}
                className={`
                  px-4 py-2 rounded-xl text-sm text-left transition-colors
                  ${density === key
                    ? 'bg-white/20 text-white font-medium'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }
                `}
              >
                {DENSITY_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        {/* 뒷면 테마 */}
        <div>
          <label className="text-white/70 text-sm block mb-2">뒷면 테마</label>
          <div className="flex flex-col gap-1.5">
            {(Object.keys(THEME_LABELS) as BackTheme[]).map((key) => (
              <button
                key={key}
                onClick={() => setBackTheme(key)}
                className={`
                  px-4 py-2 rounded-xl text-sm text-left transition-colors
                  ${backTheme === key
                    ? 'bg-white/20 text-white font-medium'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }
                `}
              >
                {THEME_LABELS[key]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
