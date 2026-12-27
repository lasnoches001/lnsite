import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trash2, ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { supabase } from '../supabase';

export default function ObraDetalhes() {
  const { id } = useParams();
  const [obra, setObra] = useState<any>(null);
  const [capitulos, setCapitulos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [filterType, setFilterType] = useState<'volume' | 'data'>('volume');
  const [collapsedVolumes, setCollapsedVolumes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    supabase.auth.onAuthStateChange((_e, s) => setSession(s));

    async function fetchDados() {
      if (!id) return;

      const { data: obraData } = await supabase.from('obras').select('*').eq('id', id).maybeSingle();
      if (obraData) setObra(obraData);

      const { data: capData } = await supabase
        .from('capitulos')
        .select('*')
        .eq('obra_id', id)
        .order('numero', { ascending: false });
      if (capData) setCapitulos(capData);

      setLoading(false);
    }
    fetchDados();
  }, [id]);

  if (loading) {
    return (
      <div className="text-lasnoches-textDim py-12 font-sans text-xs uppercase tracking-[0.25em]">
        Carregando obra...
      </div>
    );
  }
  if (!obra) {
    return (
      <div className="text-lasnoches-textDim py-12 font-sans text-xs uppercase tracking-[0.25em]">
        Obra não encontrada.
      </div>
    );
  }

  // Organizar capítulos
  const chaptersToDisplay = [...capitulos];
  if (filterType === 'data') {
    chaptersToDisplay.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } else {
    chaptersToDisplay.sort((a, b) => a.numero - b.numero);
  }

  // Agrupar pelo volume real salvo no banco (com fallback para blocos de 10 se vazio)
  const groupedByVolume = chaptersToDisplay.reduce((acc, cap) => {
    const vol =
      cap.volume !== null && cap.volume !== undefined && cap.volume !== ''
        ? Number(cap.volume)
        : Math.max(1, Math.ceil(cap.numero / 10));
    if (!acc[vol]) acc[vol] = [];
    acc[vol].push(cap);
    return acc;
  }, {} as Record<number, any[]>);

  const lastUpdate =
    capitulos.length > 0
      ? new Date(capitulos[0].created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      : 'Nenhuma';

  return (
    <div className="w-full">
      {/* Voltar */}
      <div className="mb-6 sm:mb-8">
        <Link
          to="/obras"
          className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.3em] uppercase text-lasnoches-textDim hover:text-lasnoches-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para Obras</span>
        </Link>
      </div>

      {/* Hero Editorial Compacto */}
      <section className="bg-lasnoches-surface/40 p-5 sm:p-8 mb-10 sm:mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10 border-l-2 border-lasnoches-accent">
        <div className="w-36 sm:w-44 shrink-0 aspect-[2/3] bg-[#050505] border border-lasnoches-border overflow-hidden">
          <img
            src={obra.capa_url || 'https://via.placeholder.com/300x450?text=Sem+Capa'}
            alt={obra.titulo}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-grow min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3">
            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-lasnoches-accent">
              {obra.tipo || 'MANGÁ'}
            </span>
            <span className="text-lasnoches-border">&middot;</span>
            <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-lasnoches-text">
              {capitulos.length} {capitulos.length === 1 ? 'CAPÍTULO' : 'CAPÍTULOS'}
            </span>
            {obra.status && (
              <>
                <span className="text-lasnoches-border">&middot;</span>
                <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-lasnoches-text">
                  {obra.status}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-5xl sm:text-7xl tracking-[0.04em] uppercase text-white leading-none mb-4">
            {obra.titulo}
          </h1>

          <p className="text-xs sm:text-sm leading-relaxed text-lasnoches-textDim max-w-2xl mb-5 text-justify">
            {obra.sinopse || 'Nenhuma sinopse disponível.'}
          </p>

          <p className="text-[10px] font-semibold tracking-[0.25em] uppercase text-lasnoches-textDim">
            Última atualização: <span className="text-white">{lastUpdate}</span>
          </p>
        </div>
      </section>

      {/* Controles de Capítulos */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-lasnoches-border pb-4 mb-8 gap-4">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white leading-none">
          Capítulos
        </h2>

        <div role="group" aria-label="Ordenação de capítulos" className="flex items-center gap-6 sm:gap-8">
          <button
            type="button"
            aria-pressed={filterType === 'volume'}
            onClick={() => setFilterType('volume')}
            className={`pb-1 text-[11px] tracking-[0.25em] uppercase transition-colors border-b-2 ${
              filterType === 'volume'
                ? 'font-bold text-white border-lasnoches-accent'
                : 'font-semibold text-lasnoches-textDim border-transparent hover:text-white'
            }`}
          >
            Por volume
          </button>
          <button
            type="button"
            aria-pressed={filterType === 'data'}
            onClick={() => setFilterType('data')}
            className={`pb-1 text-[11px] tracking-[0.25em] uppercase transition-colors border-b-2 ${
              filterType === 'data'
                ? 'font-bold text-white border-lasnoches-accent'
                : 'font-semibold text-lasnoches-textDim border-transparent hover:text-white'
            }`}
          >
            Data de postagem
          </button>
        </div>
      </div>

      {/* Lista de Volumes / Capítulos */}
      <div className="flex flex-col gap-6">
        {capitulos.length === 0 ? (
          <p className="text-lasnoches-textDim text-xs tracking-[0.2em] uppercase">
            Nenhum capítulo lançado ainda.
          </p>
        ) : filterType === 'volume' ? (
          Object.entries(groupedByVolume)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([vol, caps]) => {
              const isCollapsed = collapsedVolumes[vol] || false;
              const volCaps = caps as any[];
              return (
                <section key={vol} className="mb-2">
                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    onClick={() => setCollapsedVolumes((prev) => ({ ...prev, [vol]: !isCollapsed }))}
                    className={`w-full py-3 border-b flex items-center justify-between text-left mb-2 transition-colors ${
                      isCollapsed
                        ? 'border-lasnoches-border hover:border-lasnoches-textDim'
                        : 'border-lasnoches-accent/60'
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-display text-2xl tracking-[0.06em] uppercase text-white">
                        Volume {vol}
                      </span>
                      <span
                        className={`text-[10px] font-semibold tracking-[0.25em] uppercase ${
                          isCollapsed ? 'text-lasnoches-textDim' : 'text-lasnoches-accent'
                        }`}
                      >
                        {volCaps.length} {volCaps.length === 1 ? 'capítulo' : 'capítulos'}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-mono ${
                        isCollapsed ? 'text-lasnoches-textDim' : 'text-lasnoches-accent'
                      }`}
                    >
                      {isCollapsed ? '+' : '−'}
                    </span>
                  </button>

                  <div
                    className={`divide-y divide-lasnoches-border/40 transition-all duration-300 overflow-hidden ${
                      isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[5000px] opacity-100'
                    }`}
                  >
                    {[...volCaps].reverse().map(renderChapterItem)}
                  </div>
                </section>
              );
            })
        ) : (
          <div className="divide-y divide-lasnoches-border/40">{chaptersToDisplay.map(renderChapterItem)}</div>
        )}
      </div>
    </div>
  );

  function renderChapterItem(cap: any) {
    const thumbUrl =
      cap.paginas && cap.paginas.length > 1
        ? cap.paginas[1]
        : cap.paginas?.[0] || 'https://via.placeholder.com/80x110?text=Sem+Pagina';
    const pubDate = new Date(cap.created_at).toLocaleDateString('pt-BR');

    return (
      <Link
        key={cap.id}
        to={`/leitura/${cap.id}`}
        className="group flex items-center justify-between gap-3 sm:gap-4 py-3.5 px-2 sm:px-3 hover:bg-lasnoches-surface/70 transition-colors"
      >
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="w-10 h-14 sm:w-12 sm:h-16 flex-shrink-0 bg-lasnoches-surface overflow-hidden border border-lasnoches-border">
            <img
              src={thumbUrl}
              alt={`Capítulo ${cap.numero}`}
              className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-lasnoches-accent">
                Cap. {cap.numero}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-lasnoches-accent transition-colors truncate">
                {cap.titulo || `Capítulo ${cap.numero}`}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[10px] tracking-[0.15em] uppercase text-lasnoches-textDim mt-1">
              <span>{pubDate}</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" /> {cap.visualizacoes || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {session && (
            <button
              onClick={async (e) => {
                e.preventDefault();
                if (confirm(`Excluir Capítulo ${cap.numero}?`)) {
                  await supabase.from('capitulos').delete().eq('id', cap.id);
                  setCapitulos(capitulos.filter((c) => c.id !== cap.id));
                }
              }}
              className="text-lasnoches-blood hover:text-red-400 p-2 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              title="Excluir capítulo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <ArrowRight className="w-3.5 h-3.5 text-lasnoches-textDim group-hover:text-lasnoches-accent group-hover:translate-x-0.5 transition-all" />
        </div>
      </Link>
    );
  }
}
