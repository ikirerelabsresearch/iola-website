import { Outlet, useLocation } from 'react-router'
import { useEffect } from 'react'
import Nav from './Nav'
import Footer from './Footer'

export default function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  const bare = pathname === '/hardware'
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1" style={bare ? { paddingTop: 92, ['--ikirere-header-height' as string]: '92px', background: '#f3f6f8' } : undefined}>
        <Outlet />
      </main>
      {!bare && <Footer />}
    </div>
  )
}
