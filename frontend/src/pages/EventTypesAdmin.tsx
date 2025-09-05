
import React from 'react'
import { Skeleton, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography, Snackbar, Alert } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'

type ET = { id:string, name:string }
export default function \1(){
  const { t } = useTranslation()
  const [loading, setLoading] = React.useState(false)
  const [rows, setRows] = React.useState<ET[]>([])
  const [toast, setToast] = React.useState<{type:'success'|'error', msg:string}|null>(null)
  const [open, setOpen] = React.useState(false)
  const [editId, setEditId] = React.useState<string|null>(null)
  const [name, setName] = React.useState('')

  const load = async ()=>{ const { data } = await api.get('/admin/event-types'); setRows(data) }
  React.useEffect(()=>{ load() }, [])

  const columns: GridColDef[] = [
    { field:'name', headerName:'Nombre', flex:1 },
    { field:'actions', headerName:'Acciones', width:220, renderCell: (p)=>(
      <Stack direction="row" spacing={1}>
        <Button size="small" variant="outlined" onClick={()=>openEdit(p.row)}>Editar</Button>
        <Button size="small" color="error" onClick={()=>remove(p.row.id)}>Eliminar</Button>
      </Stack>
    ) }
  ]

  const openCreate = ()=>{ setEditId(null); setName(''); setOpen(true) }
  const openEdit = (t:ET)=>{ setEditId(t.id); setName(t.name); setOpen(true) }
  const save = async ()=>{
    try{
      if (editId) await api.patch(`/admin/event-types/${editId}`, { name })
      else await api.post(`/admin/event-types`, { name })
      setOpen(false); await load(); setToast({type:'success', msg:'Guardado'})
    }catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'Error al guardar'}) }
  }
  const remove = async (id:string)=>{
    if (!confirm('¿Eliminar tipo?')) return
    try{ await api.delete(`/admin/event-types/${id}`); await load(); setToast({type:'success', msg:'Eliminado'}) }
    catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'Error al eliminar'}) }
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{mb:2}}>
        <Typography variant="h6">Tipos de Evento</Typography>
        <Button variant="contained" onClick={openCreate}>Nuevo</Button>
      </Stack>

      <div style={{height:520}}>
        <DataGrid rows={rows} columns={columns} getRowId={(r)=>r.id} />
      {loading && <Skeleton variant="rectangular" height={160} />} 
</div>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editId? 'Editar tipo' : 'Nuevo tipo'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1}}>
            <TextField label="Nombre" value={name} onChange={e=>setName(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={save}>Guardar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!toast} autoHideDuration={4000} onClose={()=>setToast(null)}>
        <Alert severity={toast?.type || 'info'} onClose={()=>setToast(null)}>{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  )
}
