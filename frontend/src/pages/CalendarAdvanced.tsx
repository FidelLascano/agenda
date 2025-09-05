
import React from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import rrulePlugin from '@fullcalendar/rrule'
import { Box, Paper, Stack, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { decode } from '../lib/auth'

type Ev = { id:string, title:string, start_at:string, end_at:string, location?:string, description?:string, rrule?:string }

export default function CalendarAdvanced(){
  const { t } = useTranslation()
  const role = decode('')?.role as string
  const [events, setEvents] = React.useState<Ev[]>([])
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<Partial<Ev>>({})

  const fetchEvents = async ()=>{
    const { data } = await api.get('/events')
    const list = (data.data || data).map((e:any)=>({ ...e }))
    setEvents(list)
  }
  React.useEffect(()=>{ fetchEvents() }, [])

  const fcEvents = events.map(e => ({
    id: e.id,
    title: e.title,
    start: e.start_at,
    end: e.end_at,
    ...(e.rrule ? { rrule: e.rrule } : {})
  }))

  const onDateSelect = (info:any)=>{
    setDraft({ title: t('events.newTitle'), start_at: info.startStr, end_at: info.endStr })
    setOpen(true)
  }
  const onEventDrop = async (change:any)=>{
    const id = change.event.id
    const start = change.event.start?.toISOString()
    const end = change.event.end?.toISOString()
    await api.patch(`/events/${id}`, { start_at: start, end_at: end })
    fetchEvents()
  }
  const onEventResize = onEventDrop

  const saveEvent = async ()=>{
    if (draft.id) {
      await api.patch(`/events/${draft.id}`, draft)
    } else {
      await api.post('/events', { title: draft.title, start_at: draft.start_at, end_at: draft.end_at, location: draft.location, description: draft.description, rrule: draft.rrule, capacity: 20, type_id: undefined })
    }
    setOpen(false); setDraft({}); fetchEvents()
  }

  const downloadICS = async (ev: Ev)=>{
    const base = import.meta.env.VITE_API_BASE || 'http://localhost:3000'
    window.open(`${base}/events/${ev.id}/export.ics`, '_blank')
  }

  return (
    <Box>
      <Paper sx={{p:2, mb:2}}>
        <Stack spacing={2} direction="row">
          <Button variant="outlined" onClick={()=>setOpen(true)}>Crear</Button>
          <Button variant="outlined" onClick={()=>{ const base = import.meta.env.VITE_API_BASE || 'http://localhost:3000'; window.open(`${base}/events/feed.ics`, '_blank') }}>Descargar feed ICS</Button>
        </Stack>
      </Paper>

      <Paper sx={{p:1}}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, rrulePlugin]}
          initialView="dayGridMonth"
          selectable
          events={fcEvents}
          editable={role !== 'ESTUDIANTE'}
          eventDrop={onEventDrop}
          eventResize={onEventResize}
          dateClick={(arg:any)=> onDateSelect({ startStr: arg.dateStr, endStr: arg.dateStr })}
          select={onDateSelect}
          height="80vh"
        />
      </Paper>

      <Dialog open={open} onClose={()=>setOpen(false)}>
        <DialogTitle>{draft.id ? t('events.editTitle') : t('events.newTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1, minWidth: 420}}>
            <TextField label="Título" value={draft.title||''} onChange={e=>setDraft(d=>({...d, title:e.target.value}))} />
            <TextField label="Inicio ISO" value={draft.start_at||''} onChange={e=>setDraft(d=>({...d, start_at:e.target.value}))} />
            <TextField label="Fin ISO" value={draft.end_at||''} onChange={e=>setDraft(d=>({...d, end_at:e.target.value}))} />
            <TextField label="RRULE (opcional)" placeholder="FREQ=WEEKLY;BYDAY=MO,WE" value={draft.rrule||''} onChange={e=>setDraft(d=>({...d, rrule:e.target.value}))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={saveEvent}>Guardar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
