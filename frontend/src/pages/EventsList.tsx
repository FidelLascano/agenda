
import React from 'react'
import { Skeleton, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Switch, TextField, Typography, Autocomplete, Chip, Snackbar, Alert, FormControlLabel, Checkbox } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import dayjs, { Dayjs } from 'dayjs'

type Event = {
  id: string
  title: string
  description?: string
  start_at: string
  end_at: string
  location?: string
  capacity?: number
}

function useEventsServer() {
  const [rows, setRows] = React.useState<Event[]>([])
  const [page, setPage] = React.useState(0)
  const [pageSize, setPageSize] = React.useState(25)
  const [rowCount, setRowCount] = React.useState(0)
  const load = async (p = page, ps = pageSize) => {
    const { data } = await api.get('/events', { params: { page: p + 1, limit: ps } })
    setRows(data.data)
    setRowCount(data.total >= 0 ? data.total : -1)
  }
  React.useEffect(() => { load() }, [])
  return { rows, page, setPage, pageSize, setPageSize, rowCount, reload: load }
}

export default function EventsList() {
  const { rows, page, setPage, pageSize, setPageSize, rowCount, reload } = useEventsServer()

  const [toast, setToast] = React.useState<{type:'success'|'error', msg:string}|null>(null)
  const [regEventId, setRegEventId] = React.useState<string|null>(null)
  const [studentQ, setStudentQ] = React.useState('')
  const [studentOpt, setStudentOpt] = React.useState<any[]>([])
  const [studentSel, setStudentSel] = React.useState<any|null>(null)

  const openRegDialog = (id:string)=>{ setRegEventId(id); setStudentQ(''); setStudentOpt([]); setStudentSel(null) }
  const closeRegDialog = ()=> setRegEventId(null)

  const registerSelf = async (id:string)=>{
    try{ await api.post(`/events/${id}/register`); setToast({type:'success', msg:'Registrado'}) }
    catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'No se pudo registrar'}) }
  }
  const cancelSelf = async (id:string)=>{
    try{ await api.post(`/events/${id}/cancel`); setToast({type:'success', msg:'Cancelado'}) }
    catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'No se pudo cancelar'}) }
  }
  const searchStudents = async (q:string)=>{
    const { data } = await api.get('/users', { params: { role:'ESTUDIANTE', q } })
    setStudentOpt(data)
  }
  const searchNotify = async (q:string)=>{ const { data } = await api.get('/users', { params: { role:'ESTUDIANTE', q } }); setNotifyOpts(data) }
  const doNotify = async ()=>{
    if (!notifyEventId) return
    try{
      await api.post(`/events/${notifyEventId}/notify`, {
        user_ids: notifySel.map((x:any)=>x.id),
        registrants: notifyRegistrants,
        subject: notifySubject || undefined,
        message: notifyMsg || undefined
      })
      setToast({type:'success', msg:'Notificaciones enviadas'})
      setNotifyOpen(false)
    }catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'No se pudo enviar'}) }
  }

  const registerStudent = async ()=>{
    if (!regEventId || !studentSel) return
    try{ await api.post(`/events/${regEventId}/register/${studentSel.id}`); setToast({type:'success', msg:'Estudiante registrado'}) ; closeRegDialog() }
    catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'No se pudo registrar estudiante'}) }
  }

  const [open, setOpen] = React.useState(false)

  // form
  const [title, setTitle] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [capacity, setCapacity] = React.useState<number|''>('')
  const [start, setStart] = React.useState<Dayjs|null>(dayjs().minute(0))
  const [end, setEnd] = React.useState<Dayjs|null>(dayjs().add(1, 'hour').minute(0))
  const [notifyAll, setNotifyAll] = React.useState(false)
  const [typeId, setTypeId] = React.useState<string>('')

  const columns: GridColDef[] = [
    { field: 'actions', headerName: 'Acciones', width: 300, renderCell: (p) => (
      <Stack direction="row" spacing={1}>
        <Button size="small" variant="outlined" onClick={()=>registerSelf(p.row.id)}>Registrarme</Button>
        <Button size="small" onClick={()=>cancelSelf(p.row.id)}>Cancelar</Button>
        <Button size="small" variant="contained" onClick={()=>openRegDialog(p.row.id)}>Reg. estudiante</Button>
      </Stack>
    ) },
    { field: 'title', headerName: 'Título', flex: 1, editable: true },
    { field: 'start_at', headerName: 'Inicio', width: 190, valueGetter: (p)=>new Date(p.value).toLocaleString() },
    { field: 'end_at', headerName: 'Fin', width: 190, valueGetter: (p)=>new Date(p.value).toLocaleString() },
    { field: 'location', headerName: 'Lugar', width: 160, editable: true },
    { field: 'capacity', headerName: 'Cupo', width: 90 },
  ]

  const saveInline = async (row: any) => {
    await api.patch(`/events/${row.id}`, { title: row.title, location: row.location })
    return row
  }

  const create = async () => {
    await api.post('/events', {
      title,
      start_at: start?.toDate().toISOString(),
      end_at: end?.toDate().toISOString(),
      location: location || undefined,
      capacity: capacity === '' ? undefined : Number(capacity),
      notify_all: notifyAll,
      type_id: typeId || '00000000-0000-0000-0000-000000000000' // reemplaza en tu UI real con selector
    })
    setOpen(false)
    setTitle(''); setLocation(''); setCapacity(''); setNotifyAll(false)
    setStart(dayjs().minute(0)); setEnd(dayjs().add(1,'hour').minute(0))
    await reload(0, pageSize)
  }

  return (
    <div>
  <Typography component="h1" variant="h4" sx={{mb:2}}>{t('events.list')}</Typography>
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{mb:2}}>
        <Typography variant="h6">Eventos</Typography>
        <Button variant="contained" onClick={()=>setOpen(true)}>Nuevo evento</Button>
      </Stack>

      <div style={{ height: 520, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} getRowId={(r) => r.id}
          pagination
          paginationMode="server"
          rowCount={rowCount}
          page={page}
          pageSize={pageSize}
          processRowUpdate={saveInline}
          onProcessRowUpdateError={(e) => console.error(e)}
          onPaginationModelChange={(model) => { setPage(model.page); setPageSize(model.pageSize); reload(model.page, model.pageSize); }}
        />
      
      {/* register student dialog */}
      <Dialog open={!!regEventId} onClose={closeRegDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar estudiante</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1}}>
            <Autocomplete
              options={studentOpt}
              value={studentSel}
              onChange={(_,v)=>setStudentSel(v)}
              inputValue={studentQ}
              onInputChange={(_,v)=>{ setStudentQ(v); if(v.length>=2) searchStudents(v) }}
              getOptionLabel={(o:any)=> o ? `${o.name} <${o.email}>` : ''}
              renderInput={(params)=><TextField {...params} label="Buscar estudiante" />}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeRegDialog}>Cancelar</Button>
          <Button variant="contained" onClick={registerStudent} disabled={!studentSel}>Registrar</Button>
        </DialogActions>
      </Dialog>

      {loading && <Skeleton variant="rectangular" height={160} />} 
</div>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nuevo evento</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1}}>
            <TextField label="Título" value={title} onChange={e=>setTitle(e.target.value)} />
            <TextField label="Lugar (opcional)" value={location} onChange={e=>setLocation(e.target.value)} />
            <TextField label="Cupo (opcional)" type="number" inputProps={{min:1}} value={capacity} onChange={e=>setCapacity(e.target.value===''? '' : Number(e.target.value))} />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker label="Inicio" value={start} onChange={setStart} />
              <DateTimePicker label="Fin" value={end} onChange={setEnd} />
            </LocalizationProvider>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Switch checked={notifyAll} onChange={e=>setNotifyAll(e.target.checked)} /> <Typography>Enviar a todos</Typography>
            </Stack>
            <TextField label="Tipo (UUID temporal)" value={typeId} onChange={e=>setTypeId(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={create}>Crear</Button>
        </DialogActions>
      </Dialog>
    {loading && <Skeleton variant="rectangular" height={160} />} 
</div>
  )
}

      <Snackbar open={!!toast} autoHideDuration={4000} onClose={()=>setToast(null)}>
        <Alert onClose={()=>setToast(null)} severity={toast?.type || 'info'}>{toast?.msg}</Alert>
      </Snackbar>
