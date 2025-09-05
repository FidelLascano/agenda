
import { useEffect, useRef, useState } from 'react'

type Counters = { HOLD:number; REGISTERED:number; WAITLIST:number; CANCELLED:number; EXPIRED:number }
export function useEventCountersSSE(eventId: string){
  const [counters, setCounters] = useState<Counters|null>(null)
  const esRef = useRef<EventSource|null>(null)

  useEffect(()=>{
    if (!eventId) return
    const es = new EventSource(`/api/v1/events/${eventId}/stream`)
    esRef.current = es
    es.onmessage = (ev)=>{
      try{ const data = JSON.parse(ev.data); if (data?.type === 'counters') setCounters(data.payload) }catch{}
    }
    es.onerror = ()=>{ es.close(); esRef.current = null }
    return ()=>{ es.close(); esRef.current = null }
  }, [eventId])

  return counters
}
