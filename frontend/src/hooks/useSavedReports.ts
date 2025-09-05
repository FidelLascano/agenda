
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useSavedReports(){
  return useQuery({
    queryKey: ['savedReports'],
    queryFn: async ()=> (await api.get('/reports/saved')).data,
  })
}
