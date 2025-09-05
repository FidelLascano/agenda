
import React from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Menu, MenuItem } from '@mui/material'
import { decode, getAccessToken } from '../lib/auth'
import { getAccessToken, isExpired } from '../lib/auth'
import { setToken } from '../lib/api'

export default function AppLayout() {
  const nav = useNavigate()
  const [err, setErr] = React.useState<string | null>(null)

  const [role, setRole] = React.useState<string|null>(null)
  React.useEffect(() => {
    const t = getAccessToken()
    if (!t || isExpired(t)) {
      nav('/')
      setErr('Sesión expirada. Vuelve a iniciar sesión.')
      return
    }
    setToken(t || undefined)
    try { const d:any = decode(t||''); setRole(d?.role || null) } catch {}
  }, [])

  return (
    <Box>
      <SkipNavLink />
      <LiveRegion />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>{t('appTitle')}</Typography>
          <Button color="inherit" component={Link} to="/app/events">{t('menu.events')}</Button>
          <Button color="inherit" component={Link} to="/app/calendar">{t('menu.calendar')}</Button>
          <Button color="inherit" component={Link} to="/app/settings/notifications">Notificaciones</Button>
          {role === 'ADMIN' && <Button color="inherit" component={Link} to="/app/admin/users">{t('menu.users')}</Button>}
          {role === 'ADMIN' && <Button color="inherit" component={Link} to="/app/admin/event-types">{t('menu.types')}</Button>}
          {role === 'ADMIN' && <Button color="inherit" component={Link} to="/app/admin/metrics">{t('menu.metrics')}</Button>}
        </Toolbar>
      </AppBar>
      <Box p={2}>
        <Outlet />
      </Box>
      <Snackbar open={!!err} autoHideDuration={5000} onClose={() => setErr(null)}>
        <Alert severity="warning" onClose={() => setErr(null)}>{err}</Alert>
      </Snackbar>
    </Box>
  )
}
