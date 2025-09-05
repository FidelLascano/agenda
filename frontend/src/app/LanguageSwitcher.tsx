
import { MenuItem, Select } from '@mui/material'
import i18n from '../i18n'

export default function LanguageSwitcher(){
  const lang = (i18n.language || 'es').split('-')[0]
  const onChange = (e:any)=> i18n.changeLanguage(e.target.value)
  return (
    <Select size="small" value={lang} onChange={onChange} aria-label="Seleccionar idioma">
      <MenuItem value="es">{i18n.t('lang.es')}</MenuItem>
      <MenuItem value="en">{i18n.t('lang.en')}</MenuItem>
      <MenuItem value="ar">{i18n.t('lang.ar')}</MenuItem>
    </Select>
  )
}
