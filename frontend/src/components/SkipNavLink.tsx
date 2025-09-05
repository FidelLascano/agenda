
import React from 'react'

export default function SkipNavLink(){
  return (
    <a href="#main-content" style={{
      position:'absolute', left:-10000, top:'auto', width:1, height:1, overflow:'hidden'
    }} onFocus={(e)=>{ Object.assign(e.currentTarget.style, { left: 8, top: 8, width: 'auto', height:'auto', padding:'6px 10px', background:'#000', color:'#fff', zIndex: 2000 }) }}
       onBlur={(e)=>{ Object.assign(e.currentTarget.style, { position:'absolute', left:-10000, top:'auto', width:1, height:1, overflow:'hidden' }) }}>
      {(document.documentElement.lang==='en'?'Skip to main content':'Saltar al contenido principal')}
    </a>
  )
}
