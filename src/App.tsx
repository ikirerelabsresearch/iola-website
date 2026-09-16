import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Hardware from './pages/Hardware'
import { ssgRoutes } from './routes'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {ssgRoutes.map(r => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
          <Route path="/hardware" element={<Hardware />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
