import { renderToString } from 'react-dom/server'
import { StaticRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout'
import { ssgRoutes } from './routes'

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route element={<Layout />}>
          {ssgRoutes.map(r => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
        </Route>
      </Routes>
    </StaticRouter>
  )
}
