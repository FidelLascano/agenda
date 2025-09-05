
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import tz from 'dayjs/plugin/timezone'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import 'dayjs/locale/es'
import 'dayjs/locale/en'
import 'dayjs/locale/ar'

dayjs.extend(utc)
dayjs.extend(tz)
dayjs.extend(localizedFormat)

export function setLocale(lang: string){
  const l = (lang || 'es').split('-')[0]
  dayjs.locale(l)
}

export function setDefaultTimezone(tzName?: string){
  try{
    if (tzName) dayjs.tz.setDefault(tzName)
  }catch{ /* ignore invalid tz */ }
}

export function formatDateTime(iso: string, opts?: { tz?: string, format?: string }){
  if (!iso) return ''
  const d = opts?.tz ? dayjs.tz(iso, opts.tz) : dayjs.tz(iso)
  return d.format(opts?.format || 'LLL') // e.g., 1 de ene de 2025 13:45
}

export function formatDate(iso: string, opts?: { tz?: string, format?: string }){
  if (!iso) return ''
  const d = opts?.tz ? dayjs.tz(iso, opts.tz) : dayjs.tz(iso)
  return d.format(opts?.format || 'LL') // e.g., 1 de ene de 2025
}

export function nowInTz(tzName?: string){
  return tzName ? dayjs().tz(tzName) : dayjs()
}

export default dayjs
