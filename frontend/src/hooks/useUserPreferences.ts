
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export type UserPrefs = { locale: string, timezone: string }

export function useUserPreferences(){
  const qc = useQueryClient()
  const query = useQuery<UserPrefs>({
    queryKey: ['me','preferences'],
    queryFn: async ()=> (await api.get('/me/preferences')).data,
  })

  const save = useMutation({
    mutationFn: async (prefs: Partial<UserPrefs>)=> (await api.put('/me/preferences', prefs)).data,
    onSuccess: ()=> qc.invalidateQueries({ queryKey: ['me','preferences'] })
  })

  return { ...query, save }
}
