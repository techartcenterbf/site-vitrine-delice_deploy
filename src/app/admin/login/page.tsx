'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Eye, EyeOff, ArrowLeft, ChefHat } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push('/admin/dashboard');
      } else {
        setError(data.error || 'Mot de passe incorrect');
      }
    } catch {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#5C3D2E] via-[#7A5240] to-[#5C3D2E] p-4">
      <div className="w-full max-w-md">
        <Card className="border-[#E8D5C0] shadow-2xl bg-[#FFF8F0]">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8751A]/10">
              <ChefHat className="h-10 w-10 text-[#E8751A]" />
            </div>
            <CardTitle className="text-2xl font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
              Le Délice du Faso
            </CardTitle>
            <CardDescription className="text-[#8B6F5E] text-sm">
              Administration — Connectez-vous pour gérer votre site
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#5C3D2E] font-medium">
                  Mot de passe
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B6F5E]" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Entrez le mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 border-[#E8D5C0] focus:border-[#E8751A] focus:ring-[#E8751A]/20"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B6F5E] hover:text-[#5C3D2E] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-[#E8751A] hover:bg-[#D06815] text-white font-semibold h-11"
                disabled={loading || !password}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Connexion...
                  </span>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-sm text-[#8B6F5E] hover:text-[#E8751A] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Retour au site
              </a>
            </div>
          </CardContent>
        </Card>

        <p className="mt-4 text-center text-xs text-[#C4A882]">
          Panel d&apos;administration réservé au personnel autorisé
        </p>
      </div>
    </div>
  );
}
