import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const isAdmin = !!user; // Admin verdadeiro via Supabase

  const navLinks = [
    { name: 'Obras', path: '/obras' },
    { name: 'Atualizações', path: '/atualizacoes' },
  ];

  if (isAdmin) {
    navLinks.push({ name: 'Painel', path: '/painel' });
  }

  const isHome = location.pathname === '/';
  if (isHome) return null; // Não mostra navbar na landing page

  return (
    <nav className="bg-lasnoches-bg border-b border-lasnoches-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0 flex items-center gap-3">
            <Link to="/" className="flex items-center gap-4 group">
              <div className="w-8 h-8 rounded-full border border-lasnoches-text group-hover:border-lasnoches-accent flex items-center justify-center transition-all duration-300 shadow-[0_0_0px_rgba(0,255,65,0)] group-hover:shadow-[0_0_10px_rgba(0,255,65,0.2)]">
                <span className="font-display text-xs tracking-wider text-lasnoches-text group-hover:text-lasnoches-accent transition-colors">LN</span>
              </div>
              <span className="font-display text-lg tracking-[0.2em] uppercase mt-1 group-hover:text-lasnoches-accent transition-colors duration-300">Las Noches</span>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-10">
              {navLinks.map((link) => {
                const isActive = location.pathname.startsWith(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`font-sans text-xs uppercase tracking-[0.15em] transition-all duration-300 ${
                      isActive 
                        ? 'text-lasnoches-accent' 
                        : 'text-lasnoches-textDim hover:text-lasnoches-accent'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              {isAdmin && (
                <button onClick={signOut} className="text-lasnoches-textDim hover:text-white transition-colors" title="Sair do Painel">
                  <LogOut className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden text-lasnoches-textDim hover:text-white transition-colors p-2"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-lasnoches-border py-3 flex flex-col space-y-3">
            {navLinks.map((link) => {
              const isActive = location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-sans text-xs uppercase tracking-[0.15em] py-1 transition-colors ${
                    isActive
                      ? 'text-lasnoches-accent'
                      : 'text-lasnoches-textDim hover:text-lasnoches-accent'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {isAdmin && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                className="flex items-center gap-2 font-sans text-xs uppercase tracking-[0.15em] text-lasnoches-textDim hover:text-white py-1 text-left"
              >
                <LogOut className="w-4 h-4" /> Sair
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
