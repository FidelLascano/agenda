
import { PropsWithChildren, useEffect } from 'react'
import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import stylisRTLPlugin from 'stylis-rtl'

export default function RtlProvider({ children }: PropsWithChildren){
  const lang = localStorage.getItem('i18nextLng') || 'es'
  const isRtl = lang.startsWith('ar')
  useEffect(()=>{
    document.documentElement.lang = lang
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
  }, [lang, isRtl])
  if (!isRtl) return children as any
  const cacheRtl = createCache({ key: 'mui-rtl', stylisPlugins: [stylisRTLPlugin] as any })
  return <CacheProvider value={cacheRtl}>{children}</CacheProvider>
}
