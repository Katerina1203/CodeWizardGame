import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { login, signup } from '@/lib/auth';
import {
  Gamepad2,
  Sparkles,
  Sword,
  Shield,
  Crown,
  Trophy,
  KeyRound,
  User
} from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login({ email, password });
      } else {
        await signup({ email, password, name: name || undefined });
      }
      navigate('/game');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating decorative icons */}
      <Sword className="absolute top-20 left-12 w-10 h-10 text-primary/30 rotate-[-30deg]" />
      <Shield className="absolute top-48 right-16 w-12 h-12 text-amber-500/20" />
      <Crown className="absolute top-80 right-20 w-10 h-10 text-amber-500/20" />
      <Sparkles className="absolute bottom-1/3 left-16 w-8 h-8 text-primary/30 animate-pixel-pulse" />
      <Gamepad2 className="absolute bottom-32 left-1/4 w-8 h-8 text-primary/20 rotate-12" />

      {/* Main login card */}
      <div className="w-full max-w-md">
        <div className="pixel-border bg-card/90 backdrop-blur-sm p-8 relative">
          {/* Inner border effect */}
          <div className="absolute inset-2 border border-primary/30 pointer-events-none" />

          {/* Header */}
          <div className="text-center mb-8 relative z-10">
            {/* Gamepad icon */}
            <div className="inline-flex items-center justify-center mb-4 relative">
              <Gamepad2 className="w-12 h-12 text-primary" />
              <Sparkles className="w-4 h-4 text-amber-400 absolute -top-1 -right-1" />
            </div>

            {/* Title */}
            <h1 className="font-pixel text-4xl md:text-5xl text-primary pixel-glow mb-3">
              CODE WIZARD
            </h1>

            {/* Subtitle */}
            <p className="text-muted-foreground text-sm">
              {isLogin ? 'Resume Your Adventure' : 'Begin Your Adventure'}
            </p>

            {/* Stats badges - only show on login */}
            {isLogin && (
              <div className="flex justify-center gap-4 mt-4">
                <div className="pixel-border px-4 py-2 bg-background/50">
                  <span className="text-muted-foreground text-xs">LVL </span>
                  <span className="text-primary font-pixel">1</span>
                </div>
                <div className="pixel-border px-4 py-2 bg-background/50">
                  <span className="text-muted-foreground text-xs">XP </span>
                  <span className="text-amber-400 font-pixel">0</span>
                </div>
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            {/* Name field - only for signup */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-pixel text-foreground">
                  <User className="w-4 h-4 text-primary" />
                  WIZARD NAME
                </label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-background/80 border-2 border-primary/50 text-foreground placeholder:text-muted-foreground focus:border-primary h-12 font-pixel text-sm"
                />
              </div>
            )}

            {/* Email field */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-pixel text-foreground">
                <Sparkles className="w-4 h-4 text-primary" />
                EMAIL
              </label>
              <Input
                type="email"
                placeholder="wizard@pixelquest.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background/80 border-2 border-primary/50 text-foreground placeholder:text-muted-foreground focus:border-primary h-12 font-pixel text-sm"
              />
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-pixel text-foreground">
                <KeyRound className="w-4 h-4 text-primary" />
                PASSWORD
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-background/80 border-2 border-primary/50 text-foreground placeholder:text-muted-foreground focus:border-primary h-12 font-pixel text-sm"
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="text-destructive text-sm p-3 bg-destructive/10 border border-destructive/50 font-pixel">
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/80 text-primary-foreground h-12 font-pixel text-sm pixel-border"
            >
              <Trophy className="w-5 h-5 mr-2" />
              {loading ? 'LOADING...' : isLogin ? 'ENTER QUEST' : 'CREATE WIZARD'}
            </Button>

            {/* Toggle login/signup */}
            <div className="text-center text-sm text-muted-foreground pt-2">
              {isLogin ? "Need to create a wizard? " : 'Already have a wizard? '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-primary hover:text-primary/80 font-pixel"
              >
                {isLogin ? 'SIGN UP' : 'SIGN IN'}
              </button>
            </div>
          </form>

          {/* Bottom decorative icons */}
          <div className="flex justify-center gap-6 mt-8 pt-6 border-t border-primary/20">
            <Sword className="w-5 h-5 text-primary/40" />
            <Shield className="w-5 h-5 text-primary/40" />
            <Crown className="w-5 h-5 text-primary/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
