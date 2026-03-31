import React, { useEffect, useRef, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import Message from './Message'
import { Eraser, Download } from 'lucide-react'

const API_URL = "http://localhost:5000/api"

const promptSuggestions = [
  { text: "Explain quantum computing", icon: "🔬", desc: "in simple terms" },
  { text: "Write a Python script", icon: "💻", desc: "to automate a task" },
  { text: "Generate a creative story", icon: "📝", desc: "about time travel" },
  { text: "Design a workout plan", icon: "💪", desc: "for beginners" },
]

const ChatBox = () => {
  const containerRef = useRef(null)
  const { selectedChat, setSelectedChat, chats, user, createChat, fetchUser, fetchUserChats, clearChatMessages, theme, showToast } = useAppContext()

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('text')
  const [isPublished, setIsPublished] = useState(false)
  const [error, setError] = useState('')
  const [streamingContent, setStreamingContent] = useState('')

  const onSubmit = async (e) => {
    e?.preventDefault()
    if (!prompt.trim() || loading) return

    let chatId = selectedChat?._id

    // Create new chat if none selected
    if (!chatId) {
      const newChat = await createChat()
      if (newChat) {
        chatId = newChat._id
        setSelectedChat(newChat)
      } else {
        setError("Failed to create chat")
        return
      }
    }

    setLoading(true)
    setError('')
    setStreamingContent('')

    // Add user message to UI immediately
    const userMessage = {
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
      isImage: false
    }
    setMessages(prev => [...prev, userMessage])
    const currentPrompt = prompt
    setPrompt('')

    try {
      const token = localStorage.getItem('token')

      if (mode === 'image') {
        // Image generation (non-streaming)
        const response = await fetch(`${API_URL}/message/image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chatId,
            prompt: currentPrompt,
            isPublished
          })
        })

        if (!response.ok) {
          let errorMsg = "Failed to generate image"
          try {
            const errData = await response.json()
            errorMsg = errData.message || errorMsg
          } catch {
            if (response.status === 429) errorMsg = "Too many requests. Please wait a moment."
          }
          setError(errorMsg)
          setMessages(prev => prev.slice(0, -1))
        } else {
          const data = await response.json()
          if (data.success && data.reply) {
            setMessages(prev => [...prev, data.reply])
          } else {
            setError(data.message || "Failed to generate image")
            setMessages(prev => prev.slice(0, -1))
          }
        }
      } else {
        // Text streaming via SSE
        const response = await fetch(`${API_URL}/message/text`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chatId,
            prompt: currentPrompt
          })
        })

        if (!response.ok) {
          let errorMsg = "Failed to get response"
          try {
            const errData = await response.json()
            errorMsg = errData.message || errorMsg
          } catch {
            // Response may have no body (e.g. 429 rate limit)
            if (response.status === 429) {
              errorMsg = "Too many requests. Please wait a moment and try again."
            }
          }
          setError(errorMsg)
          setMessages(prev => prev.slice(0, -1))
          setLoading(false)
          return
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let fullContent = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const text = decoder.decode(value, { stream: true })
          const lines = text.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const parsed = JSON.parse(line.slice(6))

                if (parsed.error) {
                  setError(parsed.error)
                  break
                }

                if (parsed.content) {
                  fullContent += parsed.content
                  setStreamingContent(fullContent)
                }

                if (parsed.done && parsed.reply) {
                  setStreamingContent('')
                  setMessages(prev => [...prev, parsed.reply])
                }
              } catch (e) {
                // Skip malformed JSON chunks
              }
            }
          }
        }
      }

      // Refresh chats list and user credits
      await Promise.all([fetchUserChats(), fetchUser()])

    } catch (err) {
      setError("Network error. Please try again.")
      setMessages(prev => prev.slice(0, -1))
    }

    setStreamingContent('')
    setLoading(false)
  }

  const handleSuggestionClick = (text) => {
    setPrompt(text)
  }

  const handleClearChat = async () => {
    if (!selectedChat?._id) return
    if (confirm('Clear all messages in this chat?')) {
      const success = await clearChatMessages(selectedChat._id)
      if (success) {
        setMessages([])
      }
    }
  }

  const handleExportChat = () => {
    if (messages.length === 0) return
    const exported = messages
      .filter(m => !m.isImage)
      .map(m => `${m.role === 'user' ? 'You' : 'AI'}: ${m.content}`)
      .join('\n\n---\n\n')
    navigator.clipboard.writeText(exported)
    showToast('Chat copied to clipboard', 'success')
  }

  useEffect(() => {
    if (selectedChat) {
      setMessages(selectedChat.messages || [])
    } else {
      setMessages([])
    }
    setError('')
    setStreamingContent('')
  }, [selectedChat])

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages, streamingContent])

  return (
    <div className='flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40'>
      {/* Chat toolbar */}
      {selectedChat && messages.length > 0 && (
        <div className='flex items-center justify-end gap-2 mb-2'>
          <button
            onClick={handleExportChat}
            className='flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 dark:hover:text-white px-2 py-1 rounded-md hover:bg-white/10 transition'
            title='Export chat'
          >
            <Download size={14} />
            Export
          </button>
          <button
            onClick={handleClearChat}
            className='flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 px-2 py-1 rounded-md hover:bg-white/10 transition'
            title='Clear chat'
          >
            <Eraser size={14} />
            Clear
          </button>
        </div>
      )}

      {/* Chat Messages */}
      <div ref={containerRef} className='flex-1 mb-5 overflow-y-scroll'>
        {messages.length === 0 && !selectedChat && (
          <div className='h-full flex flex-col items-center justify-center gap-4'>
            <img
              src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark}
              alt="QuickGPT"
              className='w-full max-w-56 sm:max-w-68'
            />
            <p className='mt-2 text-3xl sm:text-5xl font-light text-center text-gray-600 dark:text-gray-300'>
              Hello, <span className='bg-gradient-to-r from-[#A456F7] to-[#3D81F6] bg-clip-text text-transparent font-medium'>{user?.name || 'there'}</span>
            </p>
            <p className='text-gray-400 dark:text-gray-500 text-sm'>How can I help you today?</p>

            {/* Prompt Suggestions */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 w-full max-w-xl'>
              {promptSuggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  className='flex items-start gap-3 p-4 rounded-xl border border-gray-200 dark:border-[#80609F]/30
                    bg-white/50 dark:bg-[#57317C]/10 hover:bg-white/80 dark:hover:bg-[#57317C]/25
                    hover:border-purple-300 dark:hover:border-purple-500/50 hover:scale-[1.02]
                    transition-all duration-200 text-left group cursor-pointer'
                >
                  <span className='text-2xl mt-0.5'>{suggestion.icon}</span>
                  <div>
                    <p className='text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition'>
                      {suggestion.text}
                    </p>
                    <p className='text-xs text-gray-400 dark:text-gray-500 mt-0.5'>{suggestion.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length === 0 && selectedChat && (
          <div className='h-full flex flex-col items-center justify-center gap-2 text-gray-400'>
            <p className='text-lg'>No messages yet</p>
            <p className='text-sm'>Start typing to begin the conversation</p>
          </div>
        )}

        {error && (
          <div className='mx-4 mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm text-center'>
            {error}
          </div>
        )}

        {messages.map((message, index) => <Message key={index} message={message} />)}

        {/* Streaming response */}
        {streamingContent && (
          <Message message={{
            role: 'assistant',
            content: streamingContent,
            timestamp: Date.now(),
            isImage: false,
            isStreaming: true
          }} />
        )}

        {/* Loading Animation */}
        {loading && !streamingContent && (
          <div className='loader flex items-center gap-2 ml-4 py-4'>
            <div className='w-2 h-2 rounded-full bg-purple-400 dark:bg-purple-300 animate-bounce'></div>
            <div className='w-2 h-2 rounded-full bg-purple-400 dark:bg-purple-300 animate-bounce' style={{ animationDelay: '0.2s' }}></div>
            <div className='w-2 h-2 rounded-full bg-purple-400 dark:bg-purple-300 animate-bounce' style={{ animationDelay: '0.4s' }}></div>
          </div>
        )}
      </div>

      {mode === 'image' && (
        <label className='inline-flex items-center gap-2 mb-3 text-sm mx-auto'>
          <p className='text-xs text-gray-500 dark:text-gray-400'>Publish to Community</p>
          <input
            onChange={(e) => setIsPublished(e.target.checked)}
            type="checkbox"
            className='cursor-pointer appearance-auto accent-purple-600 w-4 h-4'
            checked={isPublished}
          />
        </label>
      )}

      {/* Prompt input box */}
      <form onSubmit={onSubmit} className='bg-white/60 dark:bg-[#583C79]/30 border border-gray-200 dark:border-[#80609F]/30
        rounded-2xl w-full max-w-2xl p-3 pl-4 mx-auto flex gap-3 items-center shadow-lg dark:shadow-purple-900/10
        backdrop-blur-sm transition-all focus-within:border-purple-400 dark:focus-within:border-purple-500/60'>
        <select
          onChange={(e) => setMode(e.target.value)}
          value={mode}
          className='text-sm pl-2 pr-1 outline-none bg-transparent rounded-lg border border-gray-200 dark:border-white/10 py-1 cursor-pointer'
        >
          <option className='dark:bg-purple-900' value="text">Text</option>
          <option className='dark:bg-purple-900' value="image">Image</option>
        </select>
        <input
          onChange={(e) => setPrompt(e.target.value)}
          value={prompt}
          type="text"
          placeholder={mode === 'image' ? 'Describe the image you want to generate...' : 'Type your message here...'}
          className='flex-1 w-full text-sm outline-none bg-transparent'
          required
        />
        <button
          disabled={loading}
          className='p-2 rounded-xl bg-gradient-to-r from-[#A456F7] to-[#3D81F6] hover:opacity-90 transition disabled:opacity-50'
        >
          <img src={loading ? assets.stop_icon : assets.send_icon} className='w-5 h-5 invert' alt="" />
        </button>
      </form>
    </div>
  )
}

export default ChatBox
