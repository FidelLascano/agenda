
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useRegs(eventId: string){
  return useQuery({
    queryKey: ['regs', eventId],
    queryFn: async ()=> (await api.get(`/events/${eventId}/registrations`)).data,
    enabled: !!eventId
  })
}
