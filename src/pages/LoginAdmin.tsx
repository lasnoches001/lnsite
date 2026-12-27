import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Lock } from 'lucide-react';

export default function LoginAdmin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError('Credenciais inválidas ou você não tem acesso a esta área.');
      setLoading(false);
    } else if (data.session) {
      navigate('/painel');
    }
  };

  return (
    <div className="fixed inset-0 bg-[#050505] text-lasnoches-text font-sans flex flex-col items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-lasnoches-surface border border-lasnoches-border p-6 sm:p-8 relative">
        {/* Marcações de canto arquitetônicas */}
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />

        <div className="flex flex-col items-center mb-8">
          <div className="w-11 h-11 border border-lasnoches-border bg-[#050505] flex items-center justify-center mb-4">
            <Lock className="w-4 h-4 text-lasnoches-accent" />
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-[1px] bg-lasnoches-accent" />
            <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-lasnoches-accent">
              Hueco Mundo · Admin
            </span>
            <span className="w-3 h-[1px] bg-lasnoches-accent" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-[0.06em] text-white uppercase text-center leading-none">
            Acesso Restrito
          </h1>
        </div>

        {error && (
          <div className="bg-lasnoches-blood/10 border border-lasnoches-blood text-lasnoches-blood text-xs p-3 mb-6 text-center tracking-wider uppercase font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block font-sans font-bold uppercase tracking-[0.25em] text-[10px] text-lasnoches-textDim mb-2">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent transition-colors"
              placeholder="seu@email.com"
            />
          </div>
          <div>
            <label className="block font-sans font-bold uppercase tracking-[0.25em] text-[10px] text-lasnoches-textDim mb-2">
              Senha Secreta
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-lasnoches-accent text-black font-sans font-bold text-xs uppercase tracking-[0.3em] py-3.5 hover:bg-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Validando Reiatsu...' : 'Destrancar'}
          </button>
        </form>
      </div>
    </div>
  );
}
