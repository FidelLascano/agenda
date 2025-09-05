
import { AppBar, Toolbar, Typography, Box, IconButton, Container } from '@mui/material'
import SettingsIcon from '@mui/icons-material/Settings'
import LanguageSwitcher from './LanguageSwitcher'
import PreferencesDialog from './PreferencesDialog'
import { PropsWithChildren, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUserPreferences } from '../hooks/useUserPreferences'
import i18n from '../i18n'

export default function AppBarShell({ children }: PropsWithChildren){
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { data } = useUserPreferences()

  useEffect(()=>{
    if (data?.locale && i18n.language !== data.locale){
      i18n.changeLanguage(data.locale)
    }
  }, [data?.locale])

  useEffect(()=>{ document.title = t('app.title') }, [t])

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>{t('app.title')}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LanguageSwitcher />
            <IconButton aria-label={t('settings.open')} color="inherit" onClick={()=> setOpen(true)}>
              <SettingsIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Container id="main" maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
        {children}
      </Container>
      <PreferencesDialog open={open} onClose={()=> setOpen(false)} />
    </>
  )
}
