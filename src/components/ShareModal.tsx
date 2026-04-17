import { useState } from 'react'
import { createShare } from '../lib/shareService'
import { isSupabaseConfigured } from '../lib/supabase'
import { useAppStore } from '../store/appStore'

interface Props {
  onClose: () => void
}

type Step = 'idle' | 'uploading' | 'done' | 'error'

export function ShareModal({ onClose }: Props) {
  const { imageFile } = useAppStore()
  const [step, setStep] = useState<Step>('idle')
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleShare = async () => {
    if (!imageFile) return
    setStep('uploading')
    try {
      const url = await createShare(imageFile)
      setShareUrl(url)
      setStep('done')
    } catch (e: any) {
      setErrorMsg(e.message ?? '업로드 실패')
      setStep('error')
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({ title: 'Sequin Reveal', text: '쓸어서 확인해봐!', url: shareUrl })
    }
  }

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="flex flex-col gap-5 p-7 rounded-3xl w-full max-w-sm mx-4"
        style={{ background: 'rgba(18,18,22,0.97)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg">공유하기</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">✕</button>
        </div>

        {!isSupabaseConfigured ? (
          /* Supabase 미설정 안내 */
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/30 p-4">
              <p className="text-yellow-400 text-sm font-medium mb-1">Supabase 설정 필요</p>
              <p className="text-yellow-400/70 text-xs leading-relaxed">
                공유 기능을 사용하려면 <code className="bg-yellow-500/20 px-1 rounded">.env</code> 파일에
                Supabase 키를 설정해야 합니다.
              </p>
            </div>
            <SetupGuide />
          </div>
        ) : step === 'idle' ? (
          /* 공유 시작 */
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <p className="text-3xl mb-2">✦</p>
              <p className="text-white text-sm font-medium">스팽글 공유 링크 만들기</p>
              <p className="text-white/50 text-xs mt-1">
                상대방이 링크를 열면 은색 스팽글 상태로 시작해요.<br/>
                손가락으로 쓸면 이미지가 나타납니다!
              </p>
            </div>
            <button
              onClick={handleShare}
              className="w-full py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-white/90 transition-colors"
            >
              링크 생성
            </button>
          </div>
        ) : step === 'uploading' ? (
          /* 업로드 중 */
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-10 h-10 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            <p className="text-white/60 text-sm">이미지 업로드 중...</p>
          </div>
        ) : step === 'done' ? (
          /* 완료 */
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-green-500/10 border border-green-500/30 p-3 text-center">
              <p className="text-green-400 text-sm font-medium">링크 생성 완료! 🎉</p>
            </div>

            {/* URL 표시 */}
            <div className="flex gap-2">
              <div className="flex-1 rounded-xl bg-white/8 border border-white/10 px-3 py-2.5 overflow-hidden">
                <p className="text-white/70 text-xs truncate">{shareUrl}</p>
              </div>
              <button
                onClick={handleCopy}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  copied
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {copied ? '✓' : '복사'}
              </button>
            </div>

            {/* 네이티브 공유 (모바일) */}
            {!!navigator.share && (
              <button
                onClick={handleNativeShare}
                className="w-full py-3 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors"
              >
                카카오톡 · 메시지로 보내기
              </button>
            )}

            <p className="text-white/30 text-xs text-center">
              링크를 받은 사람이 쓸어서 이미지를 확인해요
            </p>
          </div>
        ) : (
          /* 에러 */
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4">
              <p className="text-red-400 text-sm font-medium">오류 발생</p>
              <p className="text-red-400/70 text-xs mt-1">{errorMsg}</p>
            </div>
            <button
              onClick={() => setStep('idle')}
              className="w-full py-2.5 rounded-xl bg-white/10 text-white text-sm hover:bg-white/15 transition-colors"
            >
              다시 시도
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function SetupGuide() {
  return (
    <div className="flex flex-col gap-2 text-xs text-white/50">
      <p className="text-white/70 font-medium text-sm">설정 방법:</p>
      <ol className="flex flex-col gap-1.5 list-decimal list-inside">
        <li><a href="https://supabase.com" target="_blank" className="text-blue-400 underline">supabase.com</a>에서 무료 프로젝트 생성</li>
        <li>Storage → Buckets → <code className="bg-white/10 px-1 rounded">sequin-images</code> 버킷 생성 (public)</li>
        <li>SQL Editor에서 shares 테이블 생성 (아래 SQL)</li>
        <li><code className="bg-white/10 px-1 rounded">.env</code> 파일에 URL과 anon key 입력</li>
      </ol>
      <div className="rounded-lg bg-white/5 p-3 font-mono text-[10px] text-white/40 mt-1 leading-relaxed">
        {`create table shares (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  created_at timestamptz default now()
);
alter table shares enable row level security;
create policy "public read" on shares for select using (true);
create policy "public insert" on shares for insert with check (true);`}
      </div>
    </div>
  )
}
