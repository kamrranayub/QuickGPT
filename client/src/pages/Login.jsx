import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { Eye, EyeOff } from 'lucide-react'

const Login = () => {
  const { login, register, navigate } = useAppContext()

  const [state, setState] = useState("login")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    let result
    if (state === "login") {
      result = await login(formData.email, formData.password)
    } else {
      result = await register(formData.name, formData.email, formData.password)
    }

    if (result.success) {
      navigate('/')
    } else {
      setError(result.message)
    }
    setLoading(false)
  }

  return (
    <div className='flex-1 flex items-center justify-center min-h-screen bg-gradient-to-b from-[#242124] to-[#000000]'>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[380px] text-center bg-white/[0.06] border border-white/10 rounded-2xl px-8 py-10 backdrop-blur-md shadow-2xl">

        {/* Logo */}
        <div className='flex justify-center mb-6'>
          <div className='w-14 h-14 rounded-2xl bg-gradient-to-br from-[#A456F7] to-[#3D81F6] flex items-center justify-center shadow-lg shadow-purple-500/20'>
            <span className='text-white text-2xl font-bold'>Q</span>
          </div>
        </div>

        <h1 className="text-white text-2xl font-semibold">
          {state === "login" ? "Welcome back" : "Create account"}
        </h1>

        <p className="text-gray-400 text-sm mt-1.5">
          {state === "login" ? "Sign in to continue to QuickGPT" : "Get started with QuickGPT"}
        </p>

        {error && (
          <div className="mt-5 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-400 text-sm animate-shake">
            {error}
          </div>
        )}

        {state !== "login" && (
          <div className="flex items-center mt-5 w-full bg-white/5 ring-1 ring-white/10 focus-within:ring-purple-500/60 h-12 rounded-xl overflow-hidden pl-4 gap-2 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/40" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="5" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
            <input type="text" name="name" placeholder="Full Name" className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm" value={formData.name} onChange={handleChange} required />
          </div>
        )}

        <div className="flex items-center w-full mt-3 bg-white/5 ring-1 ring-white/10 focus-within:ring-purple-500/60 h-12 rounded-xl overflow-hidden pl-4 gap-2 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/40" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
            <rect x="2" y="4" width="20" height="16" rx="2" />
          </svg>
          <input type="email" name="email" placeholder="Email address" className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="flex items-center mt-3 w-full bg-white/5 ring-1 ring-white/10 focus-within:ring-purple-500/60 h-12 rounded-xl overflow-hidden pl-4 pr-3 gap-2 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/40" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className='text-white/40 hover:text-white/70 transition'
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {state === "login" && (
          <div className="mt-3 text-right">
            <button type="button" className="text-xs text-purple-400 hover:text-purple-300 transition">
              Forgot password?
            </button>
          </div>
        )}

        <button type="submit" disabled={loading} className="mt-5 w-full h-11 rounded-xl text-white text-sm font-medium bg-gradient-to-r from-[#A456F7] to-[#3D81F6] hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 active:scale-[0.98]">
          {loading ? (
            <span className='flex items-center justify-center gap-2'>
              <div className='w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin'></div>
              Please wait...
            </span>
          ) : (
            state === "login" ? "Sign In" : "Create Account"
          )}
        </button>

        <p onClick={() => { setState(prev => prev === "login" ? "register" : "login"); setError('') }} className="text-gray-400 text-sm mt-5 cursor-pointer">
          {state === "login" ? "Don't have an account?" : "Already have an account?"}
          <span className="text-purple-400 hover:text-purple-300 transition ml-1 font-medium">
            {state === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </form>

      {/* Backdrop */}
      <div className='fixed inset-0 -z-10 pointer-events-none overflow-hidden'>
        <div className='absolute left-1/2 top-20 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-purple-800/25 to-transparent rounded-full blur-3xl' />
        <div className='absolute right-12 bottom-10 w-[350px] h-[200px] bg-gradient-to-bl from-blue-700/20 to-transparent rounded-full blur-3xl' />
      </div>
    </div>
  )
}

export default Login
