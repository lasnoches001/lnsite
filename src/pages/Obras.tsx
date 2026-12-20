import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Obras() {
  const [activeTab, setActiveTab] = useState<'Mangás' | 'Novels'>('Mangás');
  const [obras, setObras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchObras() {
      try {
        const { data: obrasData, error } = await supabase.from('obras').select('*');
        if (error) {
          console.error('Erro ao buscar obras:', error);
        } else if (obrasData) {
          // Buscar apenas os IDs das obras nos capítulos para fazer a contagem
          const { data: capsData } = await supabase.from('capitulos').select('obra_id');

          const obrasComContagem = obrasData.map((obra) => {
            const count = capsData ? capsData.filter((cap) => cap.obra_id === obra.id).length : 0;
            return { ...obra, capCount: count };
          });

          setObras(obrasComContagem);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchObras();
  }, []);

  const obrasFiltradas = obras.filter((obra) => {
    if (activeTab === 'Novels') return obra.tipo === 'Novel';
    // Se for Mangás, mostra Mangá, Manhwa, Manhua e One-shot
    return obra.tipo !== 'Novel';
  });

  return (
    <div className="w-full">
      {/* Cabeçalho e Abas Segmentadas */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-lasnoches-border pb-6 sm:pb-8 mb-8 sm:mb-10 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="w-4 h-[1px] bg-lasnoches-accent" />
            <span className="text-[10px] font-bold tracking-[0.45em] uppercase text-lasnoches-accent">
              Acervo Digital
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.06em] uppercase text-white leading-none">
            Mangás &amp; Novels
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Categorias do acervo"
          className="inline-flex border border-lasnoches-border bg-[#050505] p-1"
        >
          <button
            role="tab"
            aria-selected={activeTab === 'Mangás'}
            onClick={() => setActiveTab('Mangás')}
            className={`px-5 sm:px-6 py-2.5 border text-[11px] tracking-[0.3em] uppercase transition-colors ${
              activeTab === 'Mangás'
                ? 'bg-lasnoches-surface border-lasnoches-accent text-lasnoches-accent font-bold'
                : 'border-transparent text-lasnoches-textDim hover:text-white font-semibold'
            }`}
          >
            Mangás
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'Novels'}
            onClick={() => setActiveTab('Novels')}
            className={`px-5 sm:px-6 py-2.5 border text-[11px] tracking-[0.3em] uppercase transition-colors ${
              activeTab === 'Novels'
                ? 'bg-lasnoches-surface border-lasnoches-accent text-lasnoches-accent font-bold'
                : 'border-transparent text-lasnoches-textDim hover:text-white font-semibold'
            }`}
          >
            Novels
          </button>
        </div>
      </div>

      {/* Grade Arquitetônica */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading ? (
          <p className="text-lasnoches-textDim text-xs tracking-[0.25em] uppercase col-span-full py-8">
            Carregando obras...
          </p>
        ) : obrasFiltradas.length === 0 ? (
          <p className="text-lasnoches-textDim text-xs tracking-[0.25em] uppercase col-span-full py-8">
            Nenhuma obra encontrada nesta categoria.
          </p>
        ) : (
          obrasFiltradas.map((obra) => {
            const capCount = obra.capCount || 0;
            return (
              <Link
                to={`/obras/${obra.id}`}
                key={obra.id}
                className="group relative border border-lasnoches-border bg-lasnoches-surface flex flex-col hover:border-lasnoches-accent transition-colors duration-200"
              >
                {/* Marcações de canto no hover */}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-[1px] -right-[1px] w-2.5 h-[1px] bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-[1px] -right-[1px] w-[1px] h-2.5 bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-[1px] -right-[1px] w-2.5 h-[1px] bg-lasnoches-accent z-20" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-[1px] -right-[1px] w-[1px] h-2.5 bg-lasnoches-accent z-20" />

                {/* Capa 2:3 */}
                <div className="relative aspect-[2/3] w-full bg-[#050505] border-b border-lasnoches-border overflow-hidden">
                  <img
                    src={obra.capa_url || 'https://via.placeholder.com/200x300?text=Sem+Capa'}
                    alt={obra.titulo}
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div
                    className={`absolute top-2 right-2 px-2 py-0.5 border text-[9px] font-bold uppercase tracking-[0.2em] ${
                      obra.tipo?.toLowerCase() === 'one-shot'
                        ? 'bg-white text-black border-white'
                        : 'bg-[#050505]/90 text-lasnoches-accent border-lasnoches-border'
                    }`}
                  >
                    {obra.tipo || 'Tipo'}
                  </div>
                </div>

                {/* Faixa de metadados */}
                <div className="p-3 sm:p-4 flex items-center justify-between gap-2 bg-lasnoches-surface">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg sm:text-xl tracking-[0.06em] uppercase text-white group-hover:text-lasnoches-accent transition-colors line-clamp-1">
                      {obra.titulo}
                    </h2>
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-lasnoches-textDim mt-1 truncate">
                      {obra.tipo || 'Obra'} &middot; {capCount} {capCount === 1 ? 'capítulo' : 'capítulos'}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 text-lasnoches-textDim group-hover:text-lasnoches-accent group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
