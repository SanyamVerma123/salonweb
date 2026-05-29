import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ArrowLeft, Sparkles, Shield, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSettings } from '../../data/settings';
import { cn } from '../../utils/cn';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'admin' | 'member'>('admin');
  const [siteName, setSiteName] = useState(getSettings().siteName);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => setSiteName(getSettings().siteName);
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    const success = login(username, password, mode);

    if (success) {
      navigate(mode === 'admin' ? '/admin' : '/member');
    } else {
      setError(mode === 'admin' ? 'Invalid admin credentials' : 'Invalid member name or password');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-gold/8 rounded-full blur-3xl animate-float-delayed" />

      <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-text-muted hover:text-accent transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back to website</span>
      </Link>

      <div className="relative w-full max-w-md animate-fade-in-up opacity-0">
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl shadow-champagne-dark/10 border border-champagne-dark/10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/15 mb-4">
              <Sparkles className="w-8 h-8 text-accent" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-text-heading">{siteName}</h1>
            <p className="text-text-muted text-sm mt-1">Staff Portal</p>
          </div>

          {/* Admin / Member Toggle */}
          <div className="flex bg-cream-dark rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => { setMode('admin'); setError(''); setUsername(''); setPassword(''); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all',
                mode === 'admin' ? 'bg-white text-text-heading shadow-sm' : 'text-text-muted hover:text-text-body'
              )}
            >
              <Shield className="w-4 h-4" /> Admin
            </button>
            <button
              type="button"
              onClick={() => { setMode('member'); setError(''); setUsername(''); setPassword(''); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all',
                mode === 'member' ? 'bg-white text-text-heading shadow-sm' : 'text-text-muted hover:text-text-body'
              )}
            >
              <Users className="w-4 h-4" /> Team Member
            </button>
          </div>

          <p className="text-text-muted text-sm mb-5 text-center">
            {mode === 'admin'
              ? 'Sign in as administrator to manage the salon'
              : 'Sign in with your name to access your dashboard'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">{error}</div>}

            <div>
              <label className="block text-sm font-medium text-text-heading mb-2">
                {mode === 'admin' ? 'Username' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light" />
                <input
                  type="text" value={username} onChange={e => setUsername(e.target.value)} required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  placeholder={mode === 'admin' ? 'Enter username' : 'e.g. Priya Sharma'}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-heading mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light" />
                <input
                  type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  placeholder="Enter password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-text-heading transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={isLoading}
              className={cn('w-full py-4 rounded-xl font-semibold transition-all',
                isLoading ? 'bg-accent/50 text-white/50 cursor-not-allowed' : 'bg-accent text-white hover:bg-accent-dark hover:shadow-lg hover:shadow-accent/25'
              )}
            >
              {isLoading ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin w-5 h-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>Signing in...</span> : `Sign In as ${mode === 'admin' ? 'Admin' : 'Member'}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
