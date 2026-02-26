import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { insforge } from '../lib/insforge.js'
import { Eye, EyeOff, CheckSquare, Mail, Lock, User, ArrowRight, Loader2, Check } from 'lucide-react'

export default function AuthPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('signin') // 'signin' | 'signup' | 'verify'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignIn = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error } = await insforge.auth.signInWithPassword({ email, password })
      if (error) { setError(error.message || 'Invalid credentials'); return }
      if (data) navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error } = await insforge.auth.signUp({ email, password, name })
      if (error) { setError(error.message || 'Sign up failed'); return }
      if (data) setTab('verify')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error } = await insforge.auth.verifyEmail({ email, otp })
      if (error) { setError(error.message || 'Invalid verification code'); return }
      if (data) navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const resendCode = async () => {
    setError('')
    await insforge.auth.resendVerificationEmail({ email })
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent-teal/5 rounded-full blur-[100px]" />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(37,42,56,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(37,42,56,0.3)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 justify-center mb-8">
          <div className="w-10 h-10 bg-accent-cyan rounded-xl flex items-center justify-center shadow-glow-cyan">
            <CheckSquare className="w-6 h-6 text-bg-primary" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-2xl text-text-primary tracking-tight">TaskFlow</span>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          {tab === 'verify' ? (
            /* Verification step */
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-accent-cyan/20 rounded-full flex items-center justify-center">
                  <Mail className="w-4 h-4 text-accent-cyan" />
                </div>
                <h1 className="font-display font-bold text-xl text-text-primary">Verify your email</h1>
              </div>
              <p className="text-text-secondary text-sm mb-6 ml-11">
                We sent a 6-digit code to <span className="text-text-primary font-medium">{email}</span>
              </p>
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2.5 mb-4">
                  {error}
                </div>
              )}
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="label">Verification Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="input-field text-center text-2xl tracking-[0.5em] font-display font-bold"
                    autoFocus
                    required
                  />
                </div>
                <button type="submit" disabled={loading || otp.length !== 6} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {loading ? 'Verifying...' : 'Verify Email'}
                </button>
              </form>
              <p className="text-text-muted text-sm text-center mt-4">
                Didn't receive it?{' '}
                <button onClick={resendCode} className="text-accent-cyan hover:underline font-medium">Resend code</button>
              </p>
            </div>
          ) : (
            /* Sign In / Sign Up tabs */
            <div>
              {/* Tab switcher */}
              <div className="flex bg-bg-secondary rounded-lg p-1 mb-6">
                {['signin', 'signup'].map(t => (
                  <button
                    key={t}
                    onClick={() => { setTab(t); setError('') }}
                    className={`flex-1 py-2 text-sm font-display font-semibold rounded-md transition-all duration-200 ${
                      tab === t
                        ? 'bg-accent-cyan text-bg-primary shadow-glow-sm'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {t === 'signin' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>

              <div className="mb-6">
                <h1 className="font-display font-bold text-xl text-text-primary">
                  {tab === 'signin' ? 'Welcome back' : 'Create account'}
                </h1>
                <p className="text-text-secondary text-sm mt-1">
                  {tab === 'signin'
                    ? 'Enter your credentials to access your workspace.'
                    : 'Start managing tasks with clarity and focus.'}
                </p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2.5 mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={tab === 'signin' ? handleSignIn : handleSignUp} className="space-y-4">
                {tab === 'signup' && (
                  <div>
                    <label className="label">Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                      <input
                        type="text"
                        placeholder="Your full name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="input-field pl-9"
                        required
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="input-field pl-9"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="Min. 6 characters"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="input-field pl-9 pr-10"
                      required
                      minLength={6}
                      autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  {loading ? 'Please wait...' : tab === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              </form>
            </div>
          )}
        </div>

        <p className="text-text-muted text-xs text-center mt-6">
          Secure task management powered by{' '}
          <span className="text-accent-cyan font-medium">Insforge</span>
        </p>
      </div>
    </div>
  )
}
