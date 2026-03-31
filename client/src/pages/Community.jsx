import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { X, Download, Image } from 'lucide-react'

const Community = () => {
  const { getPublishedImages } = useAppContext()
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)

  const fetchImages = async () => {
    try {
      const data = await getPublishedImages()
      setImages(data)
    } catch (err) {
      setError('Failed to load images')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (e, imageUrl, index) => {
    e.stopPropagation()
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `quickgpt-image-${index + 1}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      window.open(imageUrl, '_blank')
    }
  }

  useEffect(() => {
    fetchImages()
  }, [])

  // Close modal on escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSelectedImage(null)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [])

  if (loading) return (
    <div className='flex items-center justify-center h-screen w-full'>
      <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin'></div>
    </div>
  )

  return (
    <div className='p-6 pt-10 xl:px-12 2xl:px-20 w-full mx-auto h-full overflow-y-auto'>
      <div className='flex items-center gap-3 mb-8'>
        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-[#A456F7] to-[#3D81F6] flex items-center justify-center'>
          <Image size={20} className='text-white' />
        </div>
        <div>
          <h2 className='text-xl font-semibold text-gray-800 dark:text-white'>Community Gallery</h2>
          <p className='text-xs text-gray-400 dark:text-[#B1A6C0]'>{images.length} images shared by users</p>
        </div>
      </div>

      {error && (
        <div className='mb-6 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-400 text-sm text-center'>
          {error}
        </div>
      )}

      {images.length > 0 ? (
        <div className='columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4'>
          {images.map((item, index) => (
            <div
              key={index}
              onClick={() => setSelectedImage(item)}
              className='relative group break-inside-avoid rounded-xl overflow-hidden cursor-pointer border border-gray-100 dark:border-white/5 bg-white dark:bg-white/5'
            >
              <img
                className='w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out'
                src={item.imageUrl}
                alt={`Created by ${item.userName}`}
                loading="lazy"
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                <div className='absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between'>
                  <p className='text-xs text-white/90 font-medium'>By {item.userName}</p>
                  <button
                    onClick={(e) => handleDownload(e, item.imageUrl, index)}
                    className='p-1.5 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition'
                    title='Download image'
                  >
                    <Download size={14} className='text-white' />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='flex flex-col items-center justify-center h-64 text-gray-400'>
          <Image size={48} className='mb-3 opacity-30' />
          <p className='text-lg'>No images yet</p>
          <p className='text-sm mt-1'>Be the first to publish an AI-generated image!</p>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className='fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn'
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className='relative max-w-4xl max-h-[90vh] w-full'
          >
            <img
              src={selectedImage.imageUrl}
              alt={`Created by ${selectedImage.userName}`}
              className='w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-2xl'
            />
            <div className='flex items-center justify-between mt-3'>
              <p className='text-white/80 text-sm'>Created by <span className='font-medium text-white'>{selectedImage.userName}</span></p>
              <div className='flex gap-2'>
                <button
                  onClick={(e) => handleDownload(e, selectedImage.imageUrl, 0)}
                  className='flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition'
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            </div>
            <button
              onClick={() => setSelectedImage(null)}
              className='absolute -top-2 -right-2 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition'
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Community
