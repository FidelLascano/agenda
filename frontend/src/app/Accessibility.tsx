
import { useEffect, useRef } from 'react'

export function SkipLink(){
  return (
    <a href="#main" style={{ position:'absolute', left:'-10000px', top:'auto', width:1, height:1, overflow:'hidden' }}
       onFocus={(e)=>{ e.currentTarget.style.left='8px'; e.currentTarget.style.top='8px'; e.currentTarget.style.width='auto'; e.currentTarget.style.height='auto'; e.currentTarget.style.padding='8px'; e.currentTarget.style.background='#fff' }}>
      Saltar al contenido principal
    </a>
  )
}

export function LiveRegion(){
  const ref = useRef<HTMLDivElement>(null)
  useEffect(()=>{},[])
  return <div ref={ref} aria-live="polite" aria-atomic="true" style={{ position:'absolute', width:1, height:1, overflow:'hidden', clip:'rect(1px, 1px, 1px, 1px)' }} />
}
