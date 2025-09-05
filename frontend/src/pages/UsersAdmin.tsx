
import React from 'react'
import { Skeleton, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography, Snackbar, Alert, MenuItem } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'

type User = { id:string, name:string, email:string, role:'ADMIN'|'DOCENTE'|'ESTUDIANTE' }
export default function \1(){
  const { t } = useTranslation()
  const [loading, setLoading] = React.useState(false)
  const [rows, setRows] = React.useState<User[]>([])
  const [toast, setToast] = React.useState<{type:'success'|'error', msg:string}|null>(null)
  const [open, setOpen] = React.useState(false)
  const [editId, setEditId] = React.useState<string|null>(null)
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [role, setRole] = React.useState<'ADMIN'|'DOCENTE'|'ESTUDIANTE'>('ESTUDIANTE')
  const [password, setPassword] = React.useState('')

  const load = async ()=>{
    const { data } = await api.get('/users', { params: { } })
    setRows(data)
  }
  React.useEffect(()=>{ load() }, [])

  const columns: GridColDef[] = [
    { field:'name', headerName:'Nombre', flex:1 },
    { field:'email', headerName:'Email', width:240 },
    { field:'role', headerName:'Rol', width:130 },
    { field:'actions', headerName:'Acciones', width:260, renderCell: (p)=>(
      <Stack direction="row" spacing={1}>
        <Button size="small" variant="outlined" onClick={()=>openEdit(p.row)}>Editar</Button>
        <Button size="small" color="error" onClick={()=>remove(p.row.id)}>Eliminar</Button>
        <Button size="small" onClick={()=>manageStudents(p.row)}>Alumnos</Button>
      </Stack>
    )}
  ]

  const openCreate = ()=>{ setEditId(null); setName(''); setEmail(''); setRole('ESTUDIANTE'); setPassword(''); setOpen(true) }
  const openEdit = (u:User)=>{ setEditId(u.id); setName(u.name); setEmail(u.email); setRole(u.role); setPassword(''); setOpen(true) }
  const save = async ()=>{
    try{
      if (editId) await api.patch(`/users/${editId}`, { name, email, role, password: password || undefined })
      else await api.post('/users', { name, email, role, password: password || 'Cambio123!' })
      setOpen(false); await load(); setToast({type:'success', msg:'Guardado'})
    }catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'Error al guardar'}) }
  }
  const remove = async (id:string)=>{
    if (!confirm('¿Eliminar usuario?')) return
    try{ await api.delete(`/users/${id}`); await load(); setToast({type:'success', msg:'Eliminado'}) }
    catch(e:any){ setToast({type:'error', msg: e?.response?.data?.message || 'Error al eliminar'}) }
  }

  // Import CSV
  const onImport = async (e: React.ChangeEvent<HTMLInputElement>)=>{
    const file = e.target.files?.[0]; if(!file) return
    const fd = new FormData(); fd.append('file', file)
    try{ const { data } = await api.post('/users/import', fd, { headers: { 'Content-Type':'multipart/form-data' } }); setToast({type:'success', msg:`Importado: +${data.created}/upd ${data.updated}/skip ${data.skipped}`}); await load() }
    catch(ex:any){ setToast({type:'error', msg: ex?.response?.data?.message || 'Error importando CSV'}) }
    e.target.value = ''
  }

  // Manage students relation
  const [studentsOpen, setStudentsOpen] = React.useState(false)
  const [teacherId, setTeacherId] = React.useState<string|null>(null)
  const [teacherName, setTeacherName] = React.useState('')
  const [students, setStudents] = React.useState<any[]>([])
  const [q, setQ] = React.useState('')
  const [opts, setOpts] = React.useState<any[]>([])

  const manageStudents = async (u:User)=>{
    if (u.role !== 'DOCENTE'){ setToast({type:'error', msg:'Solo docentes tienen alumnos'}); return }
    setTeacherId(u.id); setTeacherName(u.name); setStudentsOpen(true); await loadStudents(u.id)
  }
  const loadStudents = async (id:string)=>{ const { data } = await api.get(`/teachers/${id}/students`); setStudents(data) }
  const search = async (qq:string)=>{ setQ(qq); if(qq.length<2){ setOpts([]); return } const { data } = await api.get('/users', { params: { role:'ESTUDIANTE', q: qq } }); setOpts(data) }
  const addStudent = async (sid:string)=>{ if(!teacherId) return; await api.post(`/teachers/${teacherId}/students/${sid}`); await loadStudents(teacherId) }
  const removeStudent = async (sid:string)=>{ if(!teacherId) return; await api.delete(`/teachers/${teacherId}/students/${sid}`); await loadStudents(teacherId) }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{mb:2}}>
        <Typography variant="h6">Usuarios</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" component="label">Importar CSV<input hidden type="file" accept=".csv,text/csv" onChange={onImport}/></Button>
          <Button variant="contained" onClick={openCreate}>Nuevo</Button>
        </Stack>
      </Stack>

      <div style={{height:520}}>
        <DataGrid rows={rows} columns={columns} getRowId={(r)=>r.id} />
      {loading && <Skeleton variant="rectangular" height={160} />} 
</div>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editId? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1}}>
            <TextField label="Nombre" value={name} onChange={e=>setName(e.target.value)} />
            <TextField label="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <TextField select label="Rol" value={role} onChange={e=>setRole(e.target.value as any)}>
              <MenuItem value="ADMIN">ADMIN</MenuItem>
              <MenuItem value="DOCENTE">DOCENTE</MenuItem>
              <MenuItem value="ESTUDIANTE">ESTUDIANTE</MenuItem>
            </TextField>
            <TextField label="Contraseña" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder={editId? 'Deja vacío para no cambiar' : ''} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={save}>Guardar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={studentsOpen} onClose={()=>setStudentsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Alumnos de {teacherName}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{mt:1}}>
            <TextField label="Buscar estudiante" value={q} onChange={e=>search(e.target.value)} />
            <Stack spacing={1}>
              {opts.map((o:any)=>(<Button key={o.id} onClick={()=>addStudent(o.id)}>{o.name} &lt;{o.email}&gt;</Button>))}
            </Stack>
            <Typography variant="subtitle2">Vinculados</Typography>
            <Stack spacing={1}>
              {students.map((s:any)=>(
                <Stack key={s.id} direction="row" spacing={1} alignItems="center">
                  <Typography>{s.name} &lt;{s.email}&gt;</Typography>
                  <Button size="small" color="error" onClick={()=>removeStudent(s.id)}>Quitar</Button>
                </Stack>
              ))}
              {!students.length && <Typography color="text.secondary">Sin alumnos</Typography>}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setStudentsOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!toast} autoHideDuration={4000} onClose={()=>setToast(null)}>
        <Alert severity={toast?.type || 'info'} onClose={()=>setToast(null)}>{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  )
}
