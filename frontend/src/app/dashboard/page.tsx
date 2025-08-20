'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  Upload, 
  Video, 
  Download, 
  Play, 
  Pause,
  Settings,
  Zap,
  Sparkles,
  Crown,
  LogOut,
  User,
  ChevronDown,
  Clock,
  FileVideo,
  PlusCircle
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useDropzone } from 'react-dropzone'

interface VideoProject {
  id: string
  name: string
  thumbnail: string
  duration: string
  createdAt: string
  status: 'processing' | 'completed' | 'failed'
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [prompt, setPrompt] = useState('')

  // Sample projects data
  const [projects] = useState<VideoProject[]>([
    {
      id: '1',
      name: 'Marketing Video.mp4',
      thumbnail: '/placeholder-video.jpg',
      duration: '02:34',
      createdAt: '2 hours ago',
      status: 'completed'
    },
    {
      id: '2',
      name: 'Product Demo.mp4',
      thumbnail: '/placeholder-video.jpg',
      duration: '01:45',
      createdAt: '1 day ago',
      status: 'processing'
    }
  ])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file && file.type.startsWith('video/')) {
      setSelectedVideo(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm']
    },
    maxFiles: 1
  })

  const handleProcessVideo = async () => {
    if (!selectedVideo || !prompt) return

    setIsProcessing(true)
    
    // Here you would upload the video and prompt to your backend
    try {
      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 3000))
      // Reset form
      setSelectedVideo(null)
      setPrompt('')
    } catch (error) {
      console.error('Video processing failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-800">
      {/* Header */}
      <header className="glass-morphism border-b border-glass-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">Comet</span>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="glass-button flex items-center space-x-3"
              >
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{user?.subscription || 'Free'}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute right-0 mt-2 w-48 glass-card"
                >
                  <div className="py-2">
                    <button className="w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-glass-100 transition-colors flex items-center space-x-2">
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </button>
                    <button className="w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-glass-100 transition-colors flex items-center space-x-2">
                      <Crown className="w-4 h-4" />
                      <span>Upgrade Plan</span>
                    </button>
                    <hr className="my-2 border-glass-200" />
                    <button 
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-red-400 hover:text-red-300 hover:bg-glass-100 transition-colors flex items-center space-x-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2">
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
                <Zap className="w-6 h-6 text-primary-400" />
                <span>Create New Project</span>
              </h2>

              {/* Video Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Upload Video
                </label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
                    isDragActive 
                      ? 'border-primary-400 bg-primary-400/10' 
                      : 'border-glass-300 hover:border-primary-400 hover:bg-glass-50'
                  }`}
                >
                  <input {...getInputProps()} />
                  {selectedVideo ? (
                    <div className="flex items-center justify-center space-x-3">
                      <FileVideo className="w-8 h-8 text-primary-400" />
                      <div>
                        <p className="text-white font-medium">{selectedVideo.name}</p>
                        <p className="text-gray-400 text-sm">
                          {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-white font-medium mb-2">
                        {isDragActive ? 'Drop video here' : 'Drag & drop your video'}
                      </p>
                      <p className="text-gray-400 text-sm">
                        Supports MP4, MOV, AVI, MKV, WebM (Max 500MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Prompt */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Editing Instructions (AI Prompt)
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="glass-input w-full h-32 resize-none"
                  placeholder="Describe how you want your video edited... 
Examples:
• Add cinematic color grading and smooth transitions
• Create a fast-paced montage with upbeat music
• Apply vintage film effects with grain and sepia tones
• Stabilize footage and enhance brightness/contrast"
                />
              </div>

              {/* Process Button */}
              <button
                onClick={handleProcessVideo}
                disabled={!selectedVideo || !prompt || isProcessing}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 glow-effect flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing Video...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Process with AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Usage Stats */}
            <div className="glass-card">
              <h3 className="text-lg font-semibold text-white mb-4">Usage This Month</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Videos Processed</span>
                  <span className="text-white font-semibold">12 / 50</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div className="bg-primary-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Storage Used</span>
                  <span className="text-white font-semibold">2.4 GB / 10 GB</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                </div>
              </div>
              <button className="w-full mt-4 glass-button text-primary-400 font-medium flex items-center justify-center space-x-2">
                <Crown className="w-4 h-4" />
                <span>Upgrade Plan</span>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="glass-card">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full glass-button text-white justify-start flex items-center space-x-3">
                  <PlusCircle className="w-4 h-4" />
                  <span>New Project</span>
                </button>
                <button className="w-full glass-button text-white justify-start flex items-center space-x-3">
                  <Video className="w-4 h-4" />
                  <span>Browse Templates</span>
                </button>
                <button className="w-full glass-button text-white justify-start flex items-center space-x-3">
                  <Download className="w-4 h-4" />
                  <span>Download Center</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="mt-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Recent Projects</h2>
            <button className="glass-button text-white">View All</button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {projects.map((project) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card group hover:scale-105 transition-transform duration-300 cursor-pointer"
              >
                <div className="aspect-video bg-gradient-to-br from-primary-900/30 to-purple-900/30 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
                  <Play className="w-8 h-8 text-primary-400 opacity-80" />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === 'completed' 
                        ? 'bg-green-500/20 text-green-400' 
                        : project.status === 'processing'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                </div>
                <h3 className="text-white font-semibold mb-2 truncate">{project.name}</h3>
                <div className="flex justify-between items-center text-sm text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{project.duration}</span>
                  </div>
                  <span>{project.createdAt}</span>
                </div>
              </motion.div>
            ))}

            {/* Add New Project Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card group hover:scale-105 transition-transform duration-300 cursor-pointer border-dashed border-2 border-glass-300 hover:border-primary-400"
            >
              <div className="aspect-video flex items-center justify-center">
                <div className="text-center">
                  <PlusCircle className="w-12 h-12 text-gray-400 group-hover:text-primary-400 mx-auto mb-2 transition-colors" />
                  <p className="text-gray-400 group-hover:text-white transition-colors">New Project</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
