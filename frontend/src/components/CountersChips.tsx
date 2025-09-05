
import { Chip, Stack } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '../lib/format'

type Counters = { HOLD:number; REGISTERED:number; WAITLIST:number; CANCELLED:number; EXPIRED:number }
export default function CountersChips({ counters, lang }:{ counters: Counters|null|undefined, lang?: string }){
  const { t, i18n } = useTranslation()
  const L = lang || i18n.language
  const c = counters || { HOLD:0, REGISTERED:0, WAITLIST:0, CANCELLED:0, EXPIRED:0 }
  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
      <Chip label={`${t('counters.hold')}: ${formatNumber(c.HOLD, L)}`} />
      <Chip label={`${t('counters.registered')}: ${formatNumber(c.REGISTERED, L)}`} color="success" />
      <Chip label={`${t('counters.waitlist')}: ${formatNumber(c.WAITLIST, L)}`} color="warning" />
      <Chip label={`${t('counters.cancelled')}: ${formatNumber(c.CANCELLED, L)}`} variant="outlined" />
      <Chip label={`${t('counters.expired')}: ${formatNumber(c.EXPIRED, L)}`} variant="outlined" />
    </Stack>
  )
}
