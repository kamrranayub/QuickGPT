import React, { useState, useEffect, useRef } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets';
import moment from 'moment';
import { Image, Sun, Pencil } from 'lucide-react'

const Sidebar = ({ isMenuOpen, setIsMenuOpen }) => {
  const { chats, selectedChat, setSelectedChat, theme, setTheme, user, navigate, createChat, deleteChat, renameChat, logout } = useAppContext();
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [editingChatId, setEditingChatId] = useState(null)
  const [editName, setEditName] = useState('')
  const editInputRef = useRef(null)

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  // Focus edit input
  useEffect(() => {
    if (editingChatId && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [editingChatId])

  const handleNewChat = async () => {
    const newChat = await createChat()
    if (newChat) {
      setSelectedChat(newChat)
      navigate('/')
    }
  }

  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this chat?')) {
      await deleteChat(chatId)
    }
  }

  const handleStartRename = (e, chat) => {
    e.stopPropagation()
    setEditingChatId(chat._id)
    setEditName(chat.chatName || (chat.messages.length > 0 ? chat.messages[0].content.slice(0, 32) : 'New Chat'))
  }

  const handleRename = async (e) => {
    e.preventDefault()
    if (editName.trim() && editingChatId) {
      await renameChat(editingChatId, editName.trim())
    }
    setEditingChatId(null)
  }

  const getChatDisplayName = (chat) => {
    if (chat.chatName && chat.chatName !== 'New Chat') return chat.chatName
    if (chat.messages?.length > 0) return chat.messages[0].content.slice(0, 32)
    return 'New Chat'
  }

  const filteredChats = chats.filter((chat) => {
    if (!debouncedSearch) return true
    const name = getChatDisplayName(chat).toLowerCase()
    return name.includes(debouncedSearch.toLowerCase())
  })

  return (
    <div className={`flex flex-col h-screen min-w-72 p-5 bg-white/50 dark:bg-gradient-to-b
    from-[#242124]/30 to-[#000000]/30 border-r border-gray-200 dark:border-[#80609F]/30 backdrop-blur-xl
    transition-all duration-300 max-md:absolute left-0 z-10 ${!isMenuOpen && 'max-md:-translate-x-full'}`}>

      {/* Logo */}
      <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt="" className='w-full max-w-48' />

      {/* New Chat Button */}
      <button onClick={handleNewChat} className='flex justify-center items-center w-full py-2.5 mt-8 text-white bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-sm rounded-xl cursor-pointer hover:opacity-90 hover:shadow-lg hover:shadow-purple-500/20 transition-all active:scale-[0.98]'>
        <span className='mr-1 text-lg'>+</span> New Chat
      </button>

      {/* Search */}
      <div className='flex items-center gap-2 p-3 mt-4 border border-gray-200 dark:border-white/15 rounded-xl bg-white/50 dark:bg-white/5 focus-within:border-purple-400 dark:focus-within:border-purple-500/50 transition-colors'>
        <img src={assets.search_icon} className='w-3.5 opacity-40 not-dark:invert' alt="" />
        <input
          onChange={(e) => setSearch(e.target.value)}
          value={search}
          type="text"
          placeholder='Search chats...'
          className='text-xs placeholder:text-gray-400 outline-none bg-transparent w-full'
        />
      </div>

      {/* Recent Chats */}
      <div className='flex-1 overflow-y-auto mt-4 space-y-1'>
        {filteredChats.length > 0 && <p className='text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 px-1'>Recent</p>}
        {filteredChats.map((chat) => {
          const isActive = selectedChat?._id === chat._id
          return (
            <div
              onClick={() => { navigate('/'); setSelectedChat(chat); setIsMenuOpen(false) }}
              key={chat._id}
              className={`p-2.5 px-3 rounded-xl cursor-pointer flex items-center justify-between group transition-all duration-200
                ${isActive
                  ? 'bg-purple-100/80 dark:bg-[#57317C]/30 border border-purple-300/50 dark:border-purple-500/30 shadow-sm'
                  : 'hover:bg-gray-100/80 dark:hover:bg-[#57317C]/15 border border-transparent'
                }`}
            >
              <div className='truncate flex-1 min-w-0'>
                {editingChatId === chat._id ? (
                  <form onSubmit={handleRename} className='flex'>
                    <input
                      ref={editInputRef}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={handleRename}
                      className='text-sm bg-transparent outline-none border-b border-purple-400 w-full'
                      onClick={(e) => e.stopPropagation()}
                    />
                  </form>
                ) : (
                  <>
                    <p className={`text-sm truncate ${isActive ? 'font-medium text-purple-700 dark:text-purple-200' : 'text-gray-700 dark:text-gray-300'}`}>
                      {getChatDisplayName(chat)}
                    </p>
                    <p className='text-[10px] text-gray-400 dark:text-[#B1A6C0] mt-0.5'>{moment(chat.updatedAt).fromNow()}</p>
                  </>
                )}
              </div>
              {editingChatId !== chat._id && (
                <div className='flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity'>
                  <button onClick={(e) => handleStartRename(e, chat)} className='p-1 rounded-md hover:bg-white/20'>
                    <Pencil size={12} className='text-gray-400 hover:text-purple-400' />
                  </button>
                  <button onClick={(e) => handleDeleteChat(e, chat._id)} className='p-1 rounded-md hover:bg-white/20'>
                    <img src={assets.bin_icon} alt="" className='w-3 h-3 opacity-50 hover:opacity-100' />
                  </button>
                </div>
              )}
            </div>
          )
        })}
        {filteredChats.length === 0 && debouncedSearch && (
          <p className='text-xs text-gray-400 text-center mt-4'>No chats found</p>
        )}
      </div>

      {/* Bottom Section */}
      <div className='space-y-2 mt-3'>
        {/* Credits */}
        <div onClick={() => { navigate('/credits'); setIsMenuOpen(false) }} className='flex items-center gap-3 p-3 border border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-all'>
          <img src={assets.diamond_icon} className='w-5 dark:invert' alt="" />
          <div className='flex flex-col'>
            <p className='text-sm font-medium'>Credits: <span className='text-purple-500'>{user?.credits}</span></p>
            <p className='text-[10px] text-gray-400'>Purchase more credits</p>
          </div>
        </div>

        {/* Community */}
        <div onClick={() => { navigate('/community'); setIsMenuOpen(false) }} className='flex items-center gap-3 p-3 border border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-all'>
          <Image size={18} className='text-gray-600 dark:text-gray-300' />
          <p className='text-sm'>Community Gallery</p>
        </div>

        {/* Dark Mode */}
        <div className='flex items-center justify-between gap-2 p-3 border border-gray-200 dark:border-white/10 rounded-xl'>
          <div className='flex items-center gap-2 text-sm'>
            <Sun size={18} className='text-gray-600 dark:text-gray-300' />
            <p>Dark Mode</p>
          </div>
          <label className='relative inline-flex cursor-pointer'>
            <input onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} type="checkbox" className='sr-only peer' checked={theme === 'dark'} />
            <div className='w-9 h-5 bg-gray-300 dark:bg-gray-600 rounded-full peer-checked:bg-purple-600 transition-all'></div>
            <span className='absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform peer-checked:translate-x-4'></span>
          </label>
        </div>

        {/* User Account */}
        <div onClick={user ? logout : () => navigate('/login')} className='group flex items-center gap-3 p-3 border border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-all'>
          <div className='w-8 h-8 rounded-full bg-gradient-to-br from-[#A456F7] to-[#3D81F6] flex items-center justify-center text-white text-sm font-medium'>
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <p className='flex-1 text-sm truncate text-gray-700 dark:text-gray-300'>{user ? user.name : 'Login'}</p>
          {user && <img src={assets.logout_icon} className='h-4 cursor-pointer opacity-0 group-hover:opacity-100 transition invert dark:invert-0' />}
        </div>
      </div>

      {/* Mobile close */}
      <button onClick={() => setIsMenuOpen(false)} className='absolute top-3 right-3 md:hidden'>
        <img src={assets.close_icon} className='w-5 h-5 not-dark:invert' alt="" />
      </button>
    </div>
  )
}

export default Sidebar
