/** What the build calls to write each page out as HTML. */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { preload, routes } from './routes'

export { documents } from './documents'
export { headFor } from './head'
export { PAGES } from './site'

/** The addresses the router answers to, which the build holds against PAGES. */
export const ADDRESSES = routes.map(r => r.path)

export async function render(url: string) {
  await preload(url)
  return renderToString(<StrictMode><StaticRouter location={url}><App /></StaticRouter></StrictMode>)
}
