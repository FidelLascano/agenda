
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material'
import LanguageSwitcher from './LanguageSwitcher'
import { useUserPreferences } from '../hooks/useUserPreferences'
import { useEffect, useState } from 'react'
import i18n from '../i18n'
import { useTranslation } from 'react-i18next'

const tzOptions = ['America/Guayaquil','UTC','America/Mexico_City','America/Bogota','Europe/Madrid']

export default function PreferencesDialog({ open, onClose }:{ open:boolean, onClose: ()=>void }){
  const { data, save } = useUserPreferences()
  const [tz, setTz] = useState('UTC')
  const { t } = useTranslation()

  useEffect(()=>{ if (data?.timezone) setTz(data.timezone) }, [data?.timezone])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="prefs-title">
      <DialogTitle id="prefs-title">{t('settings.title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <FormControl>
            <InputLabel id="lang-label">{t('settings.language')}</InputLabel>
            <LanguageSwitcher />
          </FormControl>
          <FormControl>
            <InputLabel id="tz-label">{t('settings.timezone')}</InputLabel>
            <Select labelId="tz-label" value={tz} label={t('settings.timezone')} onChange={(e)=> setTz(String(e.target.value))}>
              {tzOptions.map(z=> <MenuItem key={z} value={z}>{z}</MenuItem>)}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('action.close')}</Button>
        <Button variant="contained" onClick={async ()=>{
          await save.mutateAsync({ timezone: tz, locale: i18n.language })
          onClose()
        }}>{t('action.savePreferences')}</Button>
      </DialogActions>
    </Dialog>
  )
}
