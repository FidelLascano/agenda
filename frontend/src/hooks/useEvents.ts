
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { api } from '../lib/api'

export type EventsFilters = { page?: number; pageSize?: number; type_id?: string; q?: string }
export function useEvents(filters: EventsFilters = {}){
  const params = { page: filters.page||1, pageSize: filters.pageSize||20, ...(filters.type_id?{type_id:filters.type_id}:{}) , ...(filters.q?{q:filters.q}:{}) }
  return useQuery({
    queryKey: ['events', params],
    queryFn: async ()=> (await api.get('/events', { params })).data,
    placeholderData: keepPreviousData,
  })
}
