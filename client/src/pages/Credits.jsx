import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { Sparkles } from 'lucide-react'

const Credits = () => {
  const { purchaseCredits, API_URL, user } = useAppContext()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchPlans = async () => {
    try {
      const response = await fetch(`${API_URL}/credit/plan`)
      const data = await response.json()
      if (data.success) {
        setPlans(data.plans.map((plan, index) => ({
          ...plan,
          popular: index === 1
        })))
      }
    } catch (err) {
      setError('Failed to load plans')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async (planId) => {
    const result = await purchaseCredits(planId)
    if (!result.success) {
      setError(result.message || 'Failed to initiate purchase')
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  if (loading) return (
    <div className='flex items-center justify-center h-screen w-full'>
      <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin'></div>
    </div>
  )

  return (
    <div className='max-w-7xl min-h-screen mx-auto px-4 sm:px-6 lg:px-8 py-12 overflow-y-auto'>
      <div className='text-center mb-12'>
        <div className='inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100/50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 text-purple-600 dark:text-purple-300 text-xs font-medium mb-4'>
          <Sparkles size={14} />
          Current Balance: {user?.credits || 0} credits
        </div>
        <h2 className='text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white'>Choose Your Plan</h2>
        <p className='mt-3 text-gray-500 dark:text-[#B1A6C0] text-sm sm:text-base max-w-md mx-auto'>
          Power up your AI experience with more credits
        </p>
      </div>

      {error && (
        <div className='max-w-md mx-auto mb-6 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-400 text-sm text-center'>
          {error}
        </div>
      )}

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto'>
        {plans.map((plan, index) => (
          <div key={plan._id || index} className={`relative flex flex-col p-7 rounded-2xl border transition-all duration-300 hover:scale-[1.03] cursor-pointer
            ${plan.popular
              ? 'border-purple-400 dark:border-purple-400/50 bg-gradient-to-b from-purple-50 to-white dark:from-[#57317C]/30 dark:to-[#242124]/50 shadow-xl shadow-purple-200/50 dark:shadow-purple-900/30 ring-1 ring-purple-400/30'
              : 'border-gray-200 dark:border-[#80609F]/20 bg-white dark:bg-[#57317C]/10 hover:border-purple-300 dark:hover:border-purple-500/30 hover:shadow-lg'
            }`}>

            {plan.popular && (
              <span className='absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-white text-xs font-semibold px-4 py-1 rounded-full shadow-md'>
                Most Popular
              </span>
            )}

            <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>{plan.name}</h3>
            <p className='text-xs text-gray-500 dark:text-[#B1A6C0] mt-1'>{plan.credits} Credits</p>

            <div className='mt-6 mb-6'>
              <span className='text-4xl font-bold text-gray-800 dark:text-white'>${plan.price}</span>
              <span className='text-gray-400 dark:text-[#B1A6C0] text-sm ml-1'>one-time</span>
            </div>

            <ul className='flex-1 space-y-3 mb-7'>
              {plan.features?.map((feature, i) => (
                <li key={i} className='flex items-center gap-2.5 text-sm text-gray-600 dark:text-[#B1A6C0]'>
                  <span className='w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-500 text-xs'>&#10003;</span>
                  {feature}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handlePurchase(plan._id)}
              className={`w-full py-3 rounded-xl text-sm font-medium transition-all active:scale-[0.98]
              ${plan.popular
                ? 'bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-white hover:opacity-90 shadow-lg shadow-purple-500/20'
                : 'border border-purple-400/50 dark:border-purple-400/30 text-purple-600 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20'
              }`}>
              Get Started
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Credits
