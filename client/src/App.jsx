import React, { useState, Suspense, lazy } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import SideBar from './components/Sidebar'
import { assets } from './assets/assets'
import './assets/prism.css'
import Loading from './pages/Loading'
import { useAppContext } from './context/AppContext'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Lazy loaded pages
const ChatBox = lazy(() => import('./components/ChatBox'))
const Credits = lazy(() => import('./pages/Credits'))
const Community = lazy(() => import('./pages/Community'))
const Login = lazy(() => import('./pages/Login'))

// Loading fallback component
const PageLoader = () => (
  <div className='flex items-center justify-center h-screen w-full'>
    <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin'></div>
  </div>
)

const App = () => {
  const { user, theme } = useAppContext()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { pathname } = useLocation()

  if (pathname === '/loading') return <Loading />

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme === 'dark' ? 'dark' : 'light'}
      />
      {!isMenuOpen && assets.menu_icon && (
        <img onClick={() => setIsMenuOpen(true)} src={assets.menu_icon} className='absolute top-3 left-3 w-8 h-8 cursor-pointer md:hidden not-dark:invert z-20' />
      )}

      {user ? (
        <div className='bg-gray-50 dark:bg-gradient-to-b dark:from-[#242124] dark:to-[#000000] text-gray-800 dark:text-white min-h-screen'>
          <div className='flex h-screen w-screen'>
            <SideBar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path='/' element={<ChatBox />} />
                <Route path='/credits' element={<Credits />} />
                <Route path='/community' element={<Community />} />
                <Route path='/login' element={<Login />} />
              </Routes>
            </Suspense>
          </div>
        </div>
      ) : (
        <div className='bg-gradient-to-b from-[#242124] to-[#000000] flex
        items-center justify-center h-screen w-screen'>
          <Suspense fallback={<PageLoader />}>
            <Login />
          </Suspense>
        </div>
      )}
    </>
  )
}

export default App
