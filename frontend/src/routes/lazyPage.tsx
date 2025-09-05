
import { lazy, Suspense } from 'react'

export function lazyPage<T extends { default: React.ComponentType<any> }>(loader:()=>Promise<T>){
  const Cmp = lazy(loader)
  return (props:any)=> <Suspense fallback={null}><Cmp {...props} /></Suspense>
}
