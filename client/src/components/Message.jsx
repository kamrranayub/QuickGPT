import React, { useEffect, useState, useCallback } from 'react'
import { assets } from '../assets/assets'
import moment from 'moment'
import Prism from 'prismjs'
import ReactMarkdown from 'react-markdown'
import { Copy, Check, Bot, User } from 'lucide-react'

const CodeBlock = ({ children, className }) => {
  const [copied, setCopied] = useState(false)
  const language = className?.replace('language-', '') || 'text'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(children).replace(/\n$/, ''))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  useEffect(() => {
    Prism.highlightAll()
  }, [children])

  return (
    <div className='relative group my-3 rounded-lg overflow-hidden border border-white/10'>
      <div className='flex items-center justify-between px-4 py-2 bg-gray-800 text-gray-400 text-xs'>
        <span>{language}</span>
        <button
          onClick={handleCopy}
          className='flex items-center gap-1 hover:text-white transition'
        >
          {copied ? <Check size={12} className='text-green-400' /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className={`language-${language} !m-0 !rounded-none`}>
        <code className={`language-${language}`}>
          {String(children).replace(/\n$/, '')}
        </code>
      </pre>
    </div>
  )
}

const Message = ({ message }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }, [message.content])

  return (
    <div className={`flex gap-3 my-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      {/* AI Avatar */}
      {message.role !== 'user' && (
        <div className='flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-[#A456F7] to-[#3D81F6] flex items-center justify-center mt-1'>
          <Bot size={16} className='text-white' />
        </div>
      )}

      <div className={`max-w-2xl ${message.role === 'user' ? 'order-first' : ''}`}>
        {message.role === "user" ? (
          <div className='flex flex-col gap-1.5 p-3 px-4 bg-white/80 dark:bg-[#57317C]/30 border border-gray-200 dark:border-[#80609F]/30 rounded-2xl rounded-tr-sm'>
            <p className='text-sm text-gray-800 dark:text-primary'>{message.content}</p>
            <span className='text-[10px] text-gray-400 dark:text-[#B1A6C0] text-right'>
              {moment(message.timestamp).fromNow()}
            </span>
          </div>
        ) : (
          <div className='flex flex-col gap-1.5 p-3 px-4 bg-gray-50/80 dark:bg-[#57317C]/20 border border-gray-100 dark:border-[#80609F]/20 rounded-2xl rounded-tl-sm'>
            {message.isImage ? (
              <>
                <img src={message.content} className='w-full max-w-md mt-1 rounded-lg shadow-md' loading="lazy" />
                <span className='text-[10px] text-gray-400 dark:text-[#B1A6C0]'>{moment(message.timestamp).fromNow()}</span>
              </>
            ) : (
              <>
                {/* Copy button for text responses */}
                {!message.isStreaming && (
                  <div className='flex items-center justify-end -mb-1'>
                    <button
                      onClick={handleCopy}
                      className='flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-white transition opacity-0 group-hover:opacity-100'
                      style={{ opacity: 1 }}
                      title='Copy response'
                    >
                      {copied ? <Check size={12} className='text-green-400' /> : <Copy size={12} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                )}

                {/* Markdown rendered content */}
                <div className='text-sm text-gray-800 dark:text-gray-200 prose prose-sm dark:prose-invert max-w-none
                  prose-headings:font-semibold prose-headings:text-gray-800 dark:prose-headings:text-white
                  prose-p:leading-relaxed prose-li:leading-relaxed
                  prose-code:bg-gray-100 dark:prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-xs
                  prose-pre:p-0 prose-pre:bg-transparent
                  prose-a:text-purple-500 prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-gray-800 dark:prose-strong:text-white
                  prose-blockquote:border-purple-400'>
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }) {
                        if (inline) {
                          return <code className={className} {...props}>{children}</code>
                        }
                        return <CodeBlock className={className}>{children}</CodeBlock>
                      }
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>

                {/* Streaming cursor */}
                {message.isStreaming && (
                  <span className='inline-block w-2 h-4 bg-purple-400 animate-pulse rounded-sm ml-1'></span>
                )}

                {!message.isStreaming && (
                  <span className='text-[10px] text-gray-400 dark:text-[#B1A6C0]'>
                    {moment(message.timestamp).fromNow()}
                  </span>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {message.role === 'user' && (
        <div className='flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 dark:bg-[#57317C]/50 flex items-center justify-center mt-1'>
          <User size={16} className='text-gray-600 dark:text-purple-200' />
        </div>
      )}
    </div>
  )
}

export default React.memo(Message)
