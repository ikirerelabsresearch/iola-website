import Home from './pages/Home'
import About from './pages/About'
import Research from './pages/Research'
import Careers from './pages/Careers'
import Updates from './pages/Updates'
import Contact from './pages/Contact'
import Systems from './pages/Systems'

export const ssgRoutes = [
  { path: '/',         element: <Home /> },
  { path: '/systems',  element: <Systems /> },
  { path: '/about',    element: <About /> },
  { path: '/research', element: <Research /> },
  { path: '/careers',  element: <Careers /> },
  { path: '/updates',  element: <Updates /> },
  { path: '/contact',  element: <Contact /> },
]

export const ssgPaths = ssgRoutes.map(r => r.path)
