
import { PropsWithChildren, useEffect, useMemo } from 'react'
import i18n from '../i18n'
import { useUserPreferences } from '../hooks/useUserPreferences'
import { setDefaultTimezone, setLocale, formatDateTime, formatDate } from '../lib/datetime'

export default function TimeLocaleProvider({ children }: PropsWithChildren){
  const { data } = useUserPreferences()
  const lang = (i18n.language || 'es').split('-')[0]
  const tz = data?.timezone

  useEffect(()=>{ setLocale(lang) }, [lang])
  useEffect(()=>{ setDefaultTimezone(tz) }, [tz])

  useEffect(()=>{
    const handler = (lng: string)=> setLocale(lng)
    i18n.on('languageChanged', handler)
    return ()=> { i18n.off('languageChanged', handler) }
  }, [])

  return children as any
}

// Re-export helpers por conveniencia
export { formatDateTime, formatDate } from '../lib/datetime'
