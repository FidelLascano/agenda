
import { Navigate, useLocation } from 'react-router-dom'

type Props = { roles?: Array<'ADMIN'|'DOCENTE'|'ESTUDIANTE'>, children: JSX.Element }
function useAuth(){
  const raw = localStorage.getItem('auth:user')
  try{
    const u = raw? JSON.parse(raw): null
    return { token: localStorage.getItem('token'), role: u?.role }
  }catch{ return { token: localStorage.getItem('token'), role: undefined } }
}
export default function ProtectedRoute({ roles, children }: Props){
  const { token, role } = useAuth()
  const loc = useLocation()
  if (!token) return <Navigate to="/login" replace state={{ from: loc }} />
  if (roles && role && !roles.includes(role)) return <Navigate to="/app" replace />
  return children
}
