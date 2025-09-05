
import React from 'react'
import { Skeleton, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Box, Paper, Stack, TextField, Button, Typography, Autocomplete } from '@mui/material'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { Dayjs } from 'dayjs'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts'

type TypeOpt = { id: string, name: string }
type ByType = { type_id: string, type_name: string, registered: number, waitlist: number, cancelled: number }
type Series = { day: string, registered: number, waitlist: number, cancelled: number }

export default function \1(){
  const { t } = useTranslation()
  const [loading, setLoading] = React.useState(false)
  const [from, setFrom] = React.useState<Dayjs|null>(dayjs().startOf('month'))
  const [to, setTo] = React.useState<Dayjs|null>(dayjs().endOf('month'))
  const [types, setTypes] = React.useState<TypeOpt[]>([])
  const [typeSel, setTypeSel] = React.useState<TypeOpt|null>(null)

  const [byType, setByType] = React.useState<ByType[]>([])
  const [series, setSeries] = React.useState<Series[]>([])

  const loadTypes = async ()=>{ const { data } = await api.get('/event-types'); setTypes(data) }
  React.useEffect(()=>{ loadTypes() }, [])

  const fetchData = async ()=>{
    const params: any = {}
    if (from) params.from = from.toISOString()
    if (to) params.to = to.toISOString()
    if (typeSel) params.type_id = typeSel.id
    const a = await api.get('/metrics/business/by-type', { params })
    const b = await api.get('/metrics/business/timeseries', { params })
    setByType(a.data)
    setSeries(b.data.map((r:any)=>({ day: new Date(r.day).toLocaleDateString(), registered: r.registered, waitlist: r.waitlist, cancelled: r.cancelled })))
  }

  React.useEffect(()=>{ fetchData() }, [from, to, typeSel])

  const exportCsv = ()=>{
    const base = import.meta.env.VITE_API_BASE || 'http://localhost:3000'
    const qs = new URLSearchParams()
    if (from) qs.set('from', from.toISOString())
    if (to) qs.set('to', to.toISOString())
    if (typeSel) qs.set('type_id', typeSel.id)
    window.open(`${base}/metrics/business/export.csv?${qs.toString()}`, '_blank')
  }

  const total = (k:'registered'|'waitlist'|'cancelled') => byType.reduce((acc, it)=>acc + (it[k]||0), 0)

  return (
    <Box>
      <Typography variant="h6" sx={{mb:2}}>Métricas de negocio</Typography>

      <Paper sx={{p:2, mb:2}}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Stack direction={{xs:'column', md:'row'}} spacing={2}>
            <DatePicker label="Desde" value={from} onChange={setFrom as any} />
            <DatePicker label="Hasta" value={to} onChange={setTo as any} />
            <Autocomplete options={types} value={typeSel} onChange={(_,v)=>setTypeSel(v)} getOptionLabel={(o:any)=>o?.name||''} renderInput={p=><TextField {...p} label="Tipo de evento (opcional)" />} sx={{minWidth:280}} />
            <Button variant="outlined" onClick={exportCsv}>Exportar CSV</Button>
          </Stack>
        </LocalizationProvider>
      </Paper>

      <Stack spacing={2}>
        <Paper sx={{p:2}}>
          <Typography variant="subtitle1" sx={{mb:1}}>Totales por tipo de evento</Typography>
          <Box sx={{width:'100%', height:360}}>
            <ResponsiveContainer>
              <BarChart data={byType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type_name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="registered" name="Registrados" fill="#4caf50" />
                <Bar dataKey="waitlist" name="En espera" fill="#ffb300" />
                <Bar dataKey="cancelled" name="Cancelados" fill="#e53935" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        <Paper sx={{p:2}}>
          <Typography variant="subtitle1" sx={{mb:1}}>Serie temporal (por día)</Typography>
          <Box sx={{width:'100%', height:360}}>
            <ResponsiveContainer>
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="registered" name="Registrados" stroke="#4caf50" dot={false} />
                <Line type="monotone" dataKey="waitlist" name="En espera" stroke="#ffb300" dot={false} />
                <Line type="monotone" dataKey="cancelled" name="Cancelados" stroke="#e53935" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Box>
          <Stack direction="row" spacing={2} sx={{mt:1}}>
            <Typography color="text.secondary">Total registrados: <b>{total('registered')}</b></Typography>
            <Typography color="text.secondary">Total espera: <b>{total('waitlist')}</b></Typography>
            <Typography color="text.secondary">Total cancelados: <b>{total('cancelled')}</b></Typography>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  )
}
