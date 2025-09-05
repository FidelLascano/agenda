
import createCache from '@emotion/cache'

export function createEmotionCache(){
  const meta = document.querySelector('meta[name="csp-nonce"]') as HTMLMetaElement | null
  const nonce = meta?.content || (import.meta as any).env?.VITE_CSP_NONCE || undefined
  return createCache({ key: 'mui', nonce })
}
