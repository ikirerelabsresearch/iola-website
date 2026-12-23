import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import { notFound, routes } from './routes'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
        <Route path="*" element={<notFound.Page />} />
      </Route>
    </Routes>
  )
}
