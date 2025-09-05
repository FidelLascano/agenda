
import React from 'react'
type Props = { message?: string }
export default function LiveRegion({ message }: Props){
  return (
    <div role="status" aria-live="polite" aria-atomic="true" style={{ position:'absolute', left:-9999, height:1, width:1, overflow:'hidden' }}>
      {message || ''}
    </div>
  )
}
