import { supabase } from './supabase'

const BUCKET = 'sequin-images'
const TABLE = 'shares'

export interface ShareRecord {
  id: string
  image_url: string
  created_at: string
}

/**
 * 이미지 파일을 Supabase Storage에 업로드하고 공유 레코드를 생성.
 * @returns 공유 URL (현재 페이지 origin + ?share=id)
 */
export async function createShare(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase가 설정되지 않았습니다')

  // 1. 고유 파일명으로 Storage에 업로드
  const ext = file.name.split('.').pop() ?? 'jpg'
  const fileName = `${crypto.randomUUID()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, { contentType: file.type, upsert: false })

  if (uploadError) throw uploadError

  // 2. public URL 획득
  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(fileName)
  const imageUrl = urlData.publicUrl

  // 3. shares 테이블에 레코드 삽입
  const { data, error: insertError } = await supabase
    .from(TABLE)
    .insert({ image_url: imageUrl })
    .select('id')
    .single()

  if (insertError) throw insertError

  // 4. 공유 링크 생성
  const shareUrl = `${window.location.origin}${window.location.pathname}?share=${data.id}`
  return shareUrl
}

/**
 * 공유 ID로 레코드를 조회하여 이미지 URL 반환.
 */
export async function getShare(shareId: string): Promise<ShareRecord | null> {
  if (!supabase) return null

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('id', shareId)
    .single()

  if (error || !data) return null
  return data as ShareRecord
}

/**
 * 공유 URL의 이미지를 File 객체로 다운로드.
 * CORS 허용된 Supabase Storage를 직접 fetch.
 */
export async function downloadSharedImage(imageUrl: string): Promise<File> {
  const res = await fetch(imageUrl)
  if (!res.ok) throw new Error('이미지를 불러올 수 없습니다')
  const blob = await res.blob()
  const ext = imageUrl.split('.').pop()?.split('?')[0] ?? 'jpg'
  return new File([blob], `shared.${ext}`, { type: blob.type || 'image/jpeg' })
}
