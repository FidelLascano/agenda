
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useEvent(id: string){
  return useQuery({
    queryKey: ['event', id],
    queryFn: async ()=> (await api.get(`/events/${id}`)).data,
    enabled: !!id
  })
}
