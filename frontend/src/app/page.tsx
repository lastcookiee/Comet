'use client'

import { motion } from 'framer-motion'
import { 
  Play, 
  Zap, 
  Sparkles, 
  Video, 
  Upload, 
  Crown,
  ArrowRight,
  CheckCircle,
  Star,
  Users,
  Award
} from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function HomePage() {
  const { user } = useAuth()

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "AI-Powered Editing",
      description: "Transform your videos with intelligent AI that understands your creative vision"
    },
    {
      icon: <Video className="w-8 h-8" />,
      title: "Professional Effects",
      description: "Access Hollywood-grade effects and transitions with just a few clicks"
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Auto Enhancement",
      description: "Automatically improve video quality, stabilization, and color grading"
    },
    {
      icon: <Upload className="w-8 h-8" />,
      title: "Cloud Processing",
      description: "Upload once, edit anywhere with our powerful cloud infrastructure"
    }
  ]

  const plans = [
    {
      name: "Starter",
      price: "$19",
      period: "/month",
      features: [
        "5 video exports per month",
        "720p quality",
        "Basic AI effects",
        "Email support"
      ],
      popular: false
    },
    {
      name: "Professional",
      price: "$49",
      period: "/month",
      features: [
        "Unlimited video exports",
        "4K quality",
        "Advanced AI effects",
        "Priority support",
        "Custom branding"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "$99",
      period: "/month",
      features: [
        "Everything in Professional",
        "8K quality",
        "API access",
        "Dedicated support",
        "Custom integrations"
      ],
      popular: false
    }
  ]

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/20 via-purple-900/20 to-dark-900"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      {/* Navigation */}
      <nav className="relative z-50 glass-morphism border-b border-glass-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">Comet</span>
            </Link>
            
            <div className="flex items-center space-x-6">
              {user ? (
                <Link 
                  href="/dashboard"
                  className="glass-button text-white flex items-center space-x-2"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link href="/login" className="text-gray-300 hover:text-white transition-colors">
                    Login
                  </Link>
                  <Link 
                    href="/signup"
                    className="glass-button text-white flex items-center space-x-2"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Transform Videos</span>
              <br />
              <span className="text-white">with AI Magic</span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
              Create professional video content in minutes. Our AI-powered platform 
              makes complex video editing simple, fast, and incredibly powerful.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                href="/signup"
                className="glass-button bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 text-lg font-semibold flex items-center space-x-2 glow-effect"
              >
                <Play className="w-5 h-5" />
                <span>Start Creating</span>
              </Link>
              
              <button className="glass-button text-white px-8 py-4 text-lg font-semibold flex items-center space-x-2">
                <Video className="w-5 h-5" />
                <span>Watch Demo</span>
              </button>
            </div>
          </motion.div>

          {/* Hero Video Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mt-20"
          >
            <div className="glass-card max-w-4xl mx-auto">
              <div className="aspect-video bg-gradient-to-br from-primary-900/30 to-purple-900/30 rounded-xl overflow-hidden relative">
                <video 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full h-full object-cover"
                  onError={(e) => console.error('Video failed to load:', e)}
                  onLoadStart={() => console.log('Video loading started')}
                  onCanPlay={() => console.log('Video can play')}
                >
                  <source src="/home.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Powerful Features for <span className="gradient-text">Every Creator</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              From beginners to professionals, Comet provides the tools you need to create stunning videos
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="glass-card text-center group hover:scale-105 transition-transform duration-300"
              >
                <div className="text-primary-400 mb-4 flex justify-center group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Choose Your <span className="gradient-text">Creative Plan</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Start free, scale as you grow. All plans include our core AI features.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`glass-card relative ${plan.popular ? 'ring-2 ring-primary-500 scale-105' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center space-x-1">
                      <Crown className="w-4 h-4" />
                      <span>Most Popular</span>
                    </div>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold gradient-text">{plan.price}</span>
                    <span className="text-gray-400 ml-1">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-primary-400 flex-shrink-0" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  plan.popular 
                    ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                    : 'glass-button text-white hover:bg-glass-200'
                }`}>
                  Get Started
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Users, value: "10K+", label: "Active Creators" },
              { icon: Video, value: "100K+", label: "Videos Processed" },
              { icon: Star, value: "4.9", label: "User Rating" },
              { icon: Award, value: "99.9%", label: "Uptime" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="glass-card"
              >
                <stat.icon className="w-8 h-8 text-primary-400 mx-auto mb-4" />
                <div className="text-3xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-gray-300">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-glass-200 glass-morphism-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">Comet</span>
            </Link>
            
            <p className="text-gray-400 mb-8">
              Transforming the future of video creation with AI-powered tools.
            </p>
            
            <div className="flex justify-center space-x-8 text-gray-400 mb-6">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/support" className="hover:text-white transition-colors">Support</Link>
              <Link href="/about" className="hover:text-white transition-colors">About</Link>
            </div>
            
            <div className="text-sm text-gray-500">
              <p className="mb-2">© 2025 Comet Video Editor. All rights reserved.</p>
              <p className="flex items-center justify-center space-x-1">
                <span>Made with</span>
                <span className="text-red-400">❤️</span>
                <span>by</span>
                <span className="font-semibold text-primary-400">Kunal Singh</span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
