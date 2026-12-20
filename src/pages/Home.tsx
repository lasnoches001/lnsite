import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="fixed inset-0 bg-[#050505] text-lasnoches-text font-sans antialiased selection:bg-lasnoches-accent/30 flex flex-col justify-between p-5 sm:p-8 lg:p-12 overflow-hidden">
      {/* Moldura arquitetônica externa */}
      <div className="pointer-events-none absolute inset-3 sm:inset-6 lg:inset-8 border border-lasnoches-border/60">
        <span className="absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="absolute -top-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="absolute -top-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="absolute -bottom-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="absolute -bottom-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
      </div>

      {/* Eixo vertical central sutil */}
      <div className="pointer-events-none absolute inset-y-4 sm:inset-y-8 left-1/2 -translate-x-1/2 w-[1px] bg-lasnoches-border/25" />

      {/* Cabeçalho de perímetro */}
      <header className="relative z-20 flex items-center justify-between px-2 sm:px-4 lg:px-6 pt-1 sm:pt-2">
        <Link
          to="/obras"
          className="text-[9px] sm:text-[10px] font-semibold tracking-[0.25em] sm:tracking-[0.4em] uppercase text-lasnoches-textDim hover:text-lasnoches-accent transition-colors duration-200"
        >
          MANGÁS &amp; NOVELS
        </Link>
        <Link
          to="/atualizacoes"
          className="text-[9px] sm:text-[10px] font-semibold tracking-[0.25em] sm:tracking-[0.4em] uppercase text-lasnoches-textDim hover:text-lasnoches-accent transition-colors duration-200"
        >
          ATUALIZAÇÕES
        </Link>
      </header>

      {/* Composição central */}
      <main className="relative z-10 flex flex-col items-center justify-center my-auto px-2 sm:px-4">
        {/* Subtítulo superior */}
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-10 bg-[#050505] px-3 sm:px-4">
          <span className="w-1.5 h-1.5 border border-lasnoches-accent rotate-45" />
          <p className="font-sans font-bold text-[10px] sm:text-xs tracking-[0.45em] sm:tracking-[0.6em] text-lasnoches-accent uppercase">
            Projeto de Fãs
          </p>
          <span className="w-1.5 h-1.5 border border-lasnoches-accent rotate-45" />
        </div>

        {/* Título + marca d'água */}
        <div className="relative w-full flex items-center justify-center py-2 sm:py-4">
          <span
            aria-hidden="true"
            className="absolute font-display text-[5.25rem] sm:text-[9rem] md:text-[12rem] xl:text-[15rem] leading-[0.8] text-[#0A2E12] opacity-65 tracking-[0.12em] uppercase text-center select-none whitespace-nowrap z-0"
          >
            LAS NOCHES
          </span>
          <h1 className="relative z-10 font-display text-[4.5rem] sm:text-[6.5rem] md:text-[8.5rem] xl:text-[9.5rem] leading-[0.94] text-white tracking-[0.08em] uppercase text-center flex flex-col drop-shadow-2xl">
            <span>LAS</span>
            <span>NOCHES</span>
          </h1>
        </div>

        {/* Divisor geométrico com losango */}
        <div className="w-full max-w-[220px] sm:max-w-xs flex items-center justify-center my-8 sm:my-12">
          <div className="h-[1px] flex-grow bg-lasnoches-border" />
          <div className="w-2 h-2 border border-lasnoches-accent bg-[#050505] rotate-45 mx-3" />
          <div className="h-[1px] flex-grow bg-lasnoches-border" />
        </div>

        {/* Botão de Entrar */}
        <Link
          to="/obras"
          className="group relative z-20 border border-lasnoches-border bg-lasnoches-bg px-8 sm:px-10 py-4 flex items-center gap-6 sm:gap-8 min-w-[180px] sm:min-w-[200px] justify-between hover:border-lasnoches-accent transition-colors duration-200"
        >
          <span className="font-sans font-semibold text-xs tracking-[0.35em] uppercase text-lasnoches-text group-hover:text-lasnoches-accent transition-colors duration-200">
            Entrar
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-lasnoches-textDim group-hover:text-lasnoches-accent group-hover:translate-x-1 transition-all duration-200" />
        </Link>
      </main>

      {/* Marcador inferior */}
      <footer className="relative z-20 flex items-center justify-between px-2 sm:px-4 lg:px-6 pb-1 sm:pb-2">
        <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.25em] sm:tracking-[0.35em] uppercase text-lasnoches-textDim">
          Hueco Mundo
        </span>
        <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.25em] sm:tracking-[0.35em] uppercase text-lasnoches-textDim">
          Arquivo Digital
        </span>
      </footer>
    </div>
  );
}
