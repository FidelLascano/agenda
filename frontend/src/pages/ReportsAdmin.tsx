
import React from 'react'
import { Box, Paper, Stack, TextField, Button, Chip, Typography, Divider } from '@mui/material'
import { api } from '../lib/api'

type Saved = { id:string, name:string, channels:string[], filters:any, next_run_at?:string }
export default function ReportsAdmin(){
  const [name, setName] = React.useState('Reporte diario')
  const [channels, setChannels] = React.useState<string[]>(['EMAIL'])
  const [emails, setEmails] = React.useState('admin@test.local')
  const [filters, setFilters] = React.useState<any>({})
  const [list, setList] = React.useState<Saved[]>([])

  const load = async ()=>{
    const { data } = await api.get('/admin/reports')
    setList(data)
  }
  React.useEffect(()=>{ load() }, [])

  const create = async ()=>{
    const body = { name, channels, recipients: { email: emails.split(',').map(s=>s.trim()).filter(Boolean) }, filters, frequency: 'DAILY' }
    await api.post('/admin/reports', body)
    await load()
  }

  const runNow = async (id:string)=>{
    const { data } = await api.get('/admin/reports/run', { params: { id } })
    alert('Total: '+data?.data?.total)
  }

  const exportCsv = async ()=>{
    const base = import.meta.env.VITE_API_BASE || 'http://localhost:3000'
    const p = new URLSearchParams(filters).toString()
    window.open(`${base}/admin/reports/export.csv?${p}`, '_blank')
  }

  return (
    <Box>
      <Typography variant="h4" sx={{mb:2}}>Reportes</Typography>
      <Paper sx={{p:2, mb:2}}>
        <Stack spacing={2} direction="row" alignItems="center">
          <TextField label="Nombre" value={name} onChange={e=>setName(e.target.value)} />
          <TextField label="Canales (coma)" value={channels.join(',')} onChange={e=>setChannels(e.target.value.split(',').map(s=>s.trim().toUpperCase()))} />
          <TextField label="Emails (coma)" value={emails} onChange={e=>setEmails(e.target.value)} />
          <TextField label="Filtro type_id" value={filters.type_id||''} onChange={e=>setFilters((f:any)=>({...f, type_id: e.target.value||undefined}))} />
          <TextField label="Filtro owner_id" value={filters.owner_id||''} onChange={e=>setFilters((f:any)=>({...f, owner_id: e.target.value||undefined}))} />
          <TextField label="Desde (ISO)" value={filters.from||''} onChange={e=>setFilters((f:any)=>({...f, from: e.target.value||undefined}))} />
          <TextField label="Hasta (ISO)" value={filters.to||''} onChange={e=>setFilters((f:any)=>({...f, to: e.target.value||undefined}))} />
          <Button variant="contained" onClick={create}>Guardar</Button>
          <Button variant="outlined" onClick={exportCsv}>Export CSV</Button>
        </Stack>
      </Paper>

      <Paper sx={{p:2}}>
        <Typography variant="h6">Guardados</Typography>
        <Divider sx={{my:1}} />
        <Stack spacing={1}>
          {list.map(it => (
            <Stack key={it.id} direction="row" spacing={2} alignItems="center">
              <Box sx={{minWidth: 220}}>{it.name}</Box>
              <Box sx={{minWidth: 200}}>{it.next_run_at || ''}</Box>
              <Stack direction="row" spacing={1}>{it.channels.map(c => <Chip key={c} label={c} />)}</Stack>
              <Button size="small" onClick={()=>runNow(it.id)}>Run now</Button>
            </Stack>
          ))}
        </Stack>
      </Paper>
    </Box>
  )
}
