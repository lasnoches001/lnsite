import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';

export default function Atualizacoes() {
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpdates() {
      try {
        // Puxa os ultimos 20 capitulos lançados e junta com a tabela obras para pegar a capa, titulo e tipo
        const { data } = await supabase
          .from('capitulos')
          .select('*, obras(titulo, capa_url, tipo)')
          .order('created_at', { ascending: false })
          .limit(20);

        if (data) setUpdates(data);
      } finally {
        setLoading(false);
      }
    }
    fetchUpdates();
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Cabeçalho */}
      <div className="border-b border-lasnoches-border pb-6 sm:pb-8 mb-8 sm:mb-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-4 h-[1px] bg-lasnoches-accent" />
          <span className="text-[10px] font-bold tracking-[0.45em] uppercase text-lasnoches-accent">
            Registro de Lançamentos
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.06em] uppercase text-white leading-none">
          Atualizações Recentes
        </h1>
      </div>

      {loading ? (
        <p className="text-lasnoches-textDim text-xs tracking-[0.25em] uppercase py-8">
          Carregando atualizações...
        </p>
      ) : updates.length === 0 ? (
        <p className="text-lasnoches-textDim text-xs tracking-[0.25em] uppercase py-8">
          Nenhum capítulo lançado ainda.
        </p>
      ) : (
        <section
          aria-label="Linha do tempo de lançamentos"
          className="relative pl-6 sm:pl-10 border-l border-lasnoches-border flex flex-col gap-5 sm:gap-6 ml-1.5 sm:ml-2"
        >
          {updates.map((cap, index) => {
            const isLatest = index === 0;
            const pubDate = new Date(cap.created_at).toLocaleDateString('pt-BR');

            return (
              <article key={cap.id} className="relative">
                {/* Marcador losango na linha do tempo */}
                <span
                  className={`absolute -left-[29px] sm:-left-[45px] top-6 w-2.5 h-2.5 rotate-45 ${
                    isLatest
                      ? 'bg-lasnoches-accent border border-[#050505]'
                      : 'bg-lasnoches-bg border border-lasnoches-border'
                  }`}
                />

                <Link
                  to={`/leitura/${cap.id}`}
                  className="group relative border border-lasnoches-border bg-lasnoches-surface p-4 sm:p-5 flex items-center justify-between gap-4 sm:gap-6 hover:border-lasnoches-accent transition-colors"
                >
                  {isLatest && (
                    <>
                      <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
                      <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
                      <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
                      <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
                    </>
                  )}

                  <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                    <div className="w-12 sm:w-16 aspect-[2/3] shrink-0 bg-[#050505] border border-lasnoches-border overflow-hidden">
                      <img
                        src={cap.obras?.capa_url || 'https://via.placeholder.com/80x120?text=Capa'}
                        alt={cap.obras?.titulo || 'Capa'}
                        className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                        {isLatest && (
                          <span className="border border-lasnoches-accent bg-[#050505] px-2 py-0.5 text-[9px] font-bold tracking-[0.2em] uppercase text-lasnoches-accent">
                            Novo
                          </span>
                        )}
                        <span className="text-[10px] font-semibold tracking-[0.2em] sm:tracking-[0.25em] uppercase text-lasnoches-textDim truncate">
                          {cap.obras?.titulo}
                          {cap.obras?.tipo ? ` · ${cap.obras.tipo}` : ''}
                        </span>
                      </div>

                      <h2 className="font-display text-xl sm:text-2xl tracking-[0.04em] uppercase text-white group-hover:text-lasnoches-accent transition-colors line-clamp-1">
                        Capítulo {cap.numero}
                        {cap.titulo ? ` — ${cap.titulo}` : ''}
                      </h2>

                      <div className="flex items-center gap-3 text-[10px] font-medium tracking-[0.18em] uppercase text-lasnoches-textDim mt-1.5 sm:mt-2">
                        <span>{pubDate}</span>
                        <span>&middot;</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {cap.visualizacoes || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 flex-shrink-0 transition-all group-hover:translate-x-1 ${
                      isLatest
                        ? 'text-lasnoches-accent'
                        : 'text-lasnoches-textDim group-hover:text-lasnoches-accent'
                    }`}
                  />
                </Link>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
