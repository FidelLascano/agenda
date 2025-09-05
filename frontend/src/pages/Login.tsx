
import React from 'react'
import { Box, Button, Paper, Stack, TextField, Typography, Alert } from '@mui/material'
import { api } from '../lib/api'
import { saveTokens } from '../lib/auth'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = React.useState('admin@uees.edu.ec')
  const [password, setPassword] = React.useState('Admin123!')
  const [err, setErr] = React.useState<string|null>(null)
  const nav = useNavigate()

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    try{
      const { data } = await api.post('/auth/login', { email, password })
      saveTokens({ access_token: data.access_token, refresh_token: data.refresh_token })
      nav('/app/events')
    }catch(ex:any){
      setErr(ex?.response?.data?.message || 'Error de autenticación')
    }
  }

  return (
    <Box sx={{display:'grid', placeItems:'center', minHeight:'100vh'}}>
      <Paper sx={{p:3, width:380}} component="form" onSubmit={doLogin}>
        <Typography variant="h6" gutterBottom>Iniciar sesión</Typography>
        <Stack spacing={2}>
          {err && <Alert severity="error">{err}</Alert>}
          <TextField size="small" label="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <TextField size="small" label="Contraseña" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <Button type="submit" variant="contained">Entrar</Button>
        </Stack>
      </Paper>
    </Box>
  )
}
