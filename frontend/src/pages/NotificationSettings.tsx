
import React from 'react'
import { Skeleton, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Box, Paper, Stack, TextField, Switch, FormControlLabel, Typography, Button, Snackbar, Alert, Chip } from '@mui/material'

type Prefs = {
  email?: string
  telegram_id?: string
  whatsapp_number?: string
  discord_webhook_url?: string
  allow_email: boolean
  allow_telegram: boolean
  allow_whatsapp: boolean
  allow_discord: boolean
}
type Log = { id:string, channel:string, template:string, subject?:string, text:string, status:string, created_at:string }

export default function \1(){
  const { t } = useTranslation()
  const [loading, setLoading] = React.useState(false)
  const [prefs, setPrefs] = React.useState<Prefs>({ allow_email: true, allow_telegram: false, allow_whatsapp: false, allow_discord: false })
  const [logs, setLogs] = React.useState<Log[]>([])
  const [toast, setToast] = React.useState<{type:'success'|'error', msg:string}|null>(null)

  const load = async ()=>{
    const { data } = await api.get('/me/notifications')
    setPrefs(data)
    const res = await api.get('/notifications', { params: { mine: 1, limit: 50 } })
    setLogs(res.data)
  }
  React.useEffect(()=>{ load() }, [])

  const save = async ()=>{
    try{
      await api.patch('/me/notifications', prefs)
      setToast({type:'success', msg:'Preferencias guardadas'})
    }catch(e:any){
      setToast({type:'error', msg: e?.response?.data?.message || 'Error al guardar'})
    }
  }

  const on = (k: keyof Prefs) => (e: any) => setPrefs(p => ({ ...p, [k]: e.target.checked }))
  const set = (k: keyof Prefs) => (e: any) => setPrefs(p => ({ ...p, [k]: e.target.value }))

  const statusColor = (s:string)=> s==='SENT' ? 'success' : s==='FAILED' ? 'error' : 'warning'

  return (
    <Box sx={{maxWidth: 820}}>
      <Typography variant="h6" sx={{mb:2}}>Notificaciones</Typography>
      <Paper sx={{p:2, mb:3}}>
        <Stack spacing={2}>
          <FormControlLabel control={<Switch checked={!!prefs.allow_email} onChange={on('allow_email')} />} label="Email" />
          <TextField label="Email" value={prefs.email || ''} onChange={set('email')} />

          <FormControlLabel control={<Switch checked={!!prefs.allow_telegram} onChange={on('allow_telegram')} />} label="Telegram" />
          <TextField label="Telegram chat ID" value={prefs.telegram_id || ''} onChange={set('telegram_id')} />

          <FormControlLabel control={<Switch checked={!!prefs.allow_whatsapp} onChange={on('allow_whatsapp')} />} label="WhatsApp" />
          <TextField label="WhatsApp número (E.164)" value={prefs.whatsapp_number || ''} onChange={set('whatsapp_number')} />

          <FormControlLabel control={<Switch checked={!!prefs.allow_discord} onChange={on('allow_discord')} />} label="Discord" />
          <TextField label="Discord webhook URL" value={prefs.discord_webhook_url || ''} onChange={set('discord_webhook_url')} />

          <Stack direction="row" justifyContent="flex-end">
            <Button onClick={save} variant="contained">Guardar</Button>
          </Stack>
        </Stack>
      </Paper>

      <Typography variant="subtitle1" sx={{mb:1}}>Mis notificaciones recientes</Typography>
      <Paper sx={{p:2}}>
        <Stack spacing={1} sx={{maxHeight: 360, overflow:'auto'}}>
          {logs.map(l => (
            <Stack key={l.id} direction="row" spacing={1} alignItems="center">
              <Chip size="small" label={l.channel} />
              <Chip size="small" label={l.status} color={statusColor(l.status) as any} />
              <Typography sx={{fontWeight:600}}>{new Date(l.created_at).toLocaleString()}</Typography>
              <Typography sx={{color:'text.secondary'}}>{l.template}{l.subject ? ` — ${l.subject}` : ''}</Typography>
            </Stack>
          ))}
          {!logs.length && <Typography color="text.secondary">No hay notificaciones aún</Typography>}
        </Stack>
      </Paper>

      <Snackbar open={!!toast} autoHideDuration={4000} onClose={()=>setToast(null)}>
        <Alert severity={toast?.type || 'info'} onClose={()=>setToast(null)}>{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  )
}
