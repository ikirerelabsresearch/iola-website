import { lazy, Suspense, type ComponentProps } from 'react'

const H = lazy(() => import('./Horizon3D'))
const G = lazy(() => import('./OrbitGlobe'))

export function Horizon(p: ComponentProps<typeof H>) {
  return <Suspense fallback={<div className="w-full h-full" />}><H {...p} /></Suspense>
}
export function Globe(p: ComponentProps<typeof G>) {
  return <Suspense fallback={<div className="w-full h-full bg-[#05070c]" />}><G {...p} /></Suspense>
}
