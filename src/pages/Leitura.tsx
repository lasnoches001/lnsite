import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabase';

const ImagePage = ({
  src,
  alt,
  isZoomed,
  isVertical,
}: {
  src: string;
  alt: string;
  isZoomed: boolean;
  isVertical: boolean;
}) => {
  const [isWide, setIsWide] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // Consideramos "página dupla" se a largura for pelo menos 10% maior que a altura
    if (img.naturalWidth > img.naturalHeight * 1.1) {
      setIsWide(true);
    }
    setLoaded(true);
  };

  const baseImageClass = `object-contain transition-opacity duration-300 ${!loaded ? 'opacity-0' : 'opacity-100'}`;
  const spacingClass = isVertical ? (isZoomed ? 'mb-4' : 'mb-1') : '';

  if (isWide) {
    return (
      <div className={`w-full overflow-x-auto snap-x snap-mandatory hide-scrollbar ${spacingClass}`}>
        <img
          src={src}
          alt={alt}
          onLoad={handleLoad}
          loading="lazy"
          className={`${baseImageClass} h-[70vh] sm:h-[85vh] md:h-auto md:w-full max-w-none md:max-w-full snap-start md:snap-none`}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onLoad={handleLoad}
      loading="lazy"
      className={`${baseImageClass} w-full ${spacingClass}`}
    />
  );
};

export default function Leitura() {
  const { id } = useParams();
  const [capitulo, setCapitulo] = useState<any>(null);
  const [obra, setObra] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [proximoCapitulo, setProximoCapitulo] = useState<any>(null);

  const [viewMode, setViewMode] = useState<'vertical' | 'ltr' | 'rtl'>('vertical');
  const [currentPage, setCurrentPage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    async function fetchLeitura() {
      if (!id) return;

      const { data: capData } = await supabase
        .from('capitulos')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (capData) {
        setCapitulo(capData);
        // Incrementar a visualizacao chamando a funcao (RPC) no banco
        supabase.rpc('incrementar_visualizacao', { cap_id: id }).then();

        // Buscar a obra para colocar no titulo e botao voltar
        const { data: obraData } = await supabase
          .from('obras')
          .select('*')
          .eq('id', capData.obra_id)
          .maybeSingle();
        if (obraData) setObra(obraData);

        // Buscar proximo capitulo
        const { data: proxCapData } = await supabase
          .from('capitulos')
          .select('id, numero')
          .eq('obra_id', capData.obra_id)
          .gt('numero', capData.numero)
          .order('numero', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (proxCapData) setProximoCapitulo(proxCapData);
      }
      setLoading(false);
    }
    fetchLeitura();
  }, [id]);

  const paginas = capitulo?.paginas || [];

  const handleNextPage = useCallback(() => {
    if (currentPage < paginas.length - 1) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [currentPage, paginas.length]);

  const handlePrevPage = useCallback(() => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  }, [currentPage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode === 'vertical') return;

      if (e.key === 'ArrowRight') {
        if (viewMode === 'ltr') handleNextPage();
        else handlePrevPage();
      } else if (e.key === 'ArrowLeft') {
        if (viewMode === 'ltr') handlePrevPage();
        else handleNextPage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, handleNextPage, handlePrevPage]);

  const handleDoubleClick = () => {
    setIsZoomed(!isZoomed);
  };

  if (loading) {
    return (
      <div className="text-lasnoches-textDim p-8 font-sans text-xs uppercase tracking-[0.25em] text-center mt-20">
        Carregando capítulo...
      </div>
    );
  }
  if (!capitulo) {
    return (
      <div className="text-lasnoches-textDim p-8 font-sans text-xs uppercase tracking-[0.25em] text-center mt-20">
        Capítulo não encontrado.
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center bg-[#000000] -my-8 py-5 px-2 sm:px-6">
      {/* Barra Flutuante Minimalista Superior */}
      <header className="w-full flex justify-center mb-3">
        <div className="w-full max-w-[960px] border border-lasnoches-border bg-lasnoches-bg px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">
          {/* Esquerda: Voltar + Info do Capítulo */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              to={obra ? `/obras/${obra.id}` : '/obras'}
              className="text-[10px] font-bold tracking-[0.25em] uppercase text-lasnoches-textDim hover:text-lasnoches-accent transition-colors whitespace-nowrap"
            >
              &larr; {obra?.titulo || 'Voltar'}
            </Link>
            <span className="w-[1px] h-4 bg-lasnoches-border shrink-0" />
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-lasnoches-accent whitespace-nowrap">
                Cap. {capitulo.numero}
              </span>
              <h1 className="font-display text-base sm:text-lg tracking-[0.06em] uppercase text-white truncate">
                {capitulo.titulo || `Capítulo ${capitulo.numero}`}
              </h1>
            </div>
          </div>

          {/* Direita: Seletor de Modo com Underline */}
          <div
            role="group"
            aria-label="Modo de leitura"
            className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 border-t border-lasnoches-border/60 md:border-t-0 pt-2 md:pt-0"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'vertical'}
              onClick={() => setViewMode('vertical')}
              className={`py-1 text-[10px] tracking-[0.2em] uppercase whitespace-nowrap transition-colors border-b-2 ${
                viewMode === 'vertical'
                  ? 'font-bold text-white border-lasnoches-accent'
                  : 'font-semibold text-lasnoches-textDim border-transparent hover:text-white'
              }`}
            >
              Vertical
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'ltr'}
              onClick={() => setViewMode('ltr')}
              className={`py-1 text-[10px] tracking-[0.2em] uppercase whitespace-nowrap transition-colors border-b-2 ${
                viewMode === 'ltr'
                  ? 'font-bold text-white border-lasnoches-accent'
                  : 'font-semibold text-lasnoches-textDim border-transparent hover:text-white'
              }`}
            >
              Esq &rarr; Dir
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'rtl'}
              onClick={() => setViewMode('rtl')}
              className={`py-1 text-[10px] tracking-[0.2em] uppercase whitespace-nowrap transition-colors border-b-2 ${
                viewMode === 'rtl'
                  ? 'font-bold text-white border-lasnoches-accent'
                  : 'font-semibold text-lasnoches-textDim border-transparent hover:text-white'
              }`}
            >
              Dir &larr; Esq
            </button>
          </div>
        </div>
      </header>

      {/* Dica discreta */}
      <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-lasnoches-textDim text-center mb-5 px-2">
        Dê 2 cliques na tela para expandir a imagem.
      </p>

      {/* Área de Leitura */}
      <div
        className={`w-full flex flex-col items-center bg-[#000000] transition-all duration-300 ${
          isZoomed ? 'max-w-full' : 'max-w-4xl'
        }`}
        onDoubleClick={handleDoubleClick}
      >
        {paginas.length === 0 ? (
          <p className="text-lasnoches-textDim text-center p-10 text-xs uppercase tracking-[0.25em]">
            Nenhuma imagem inserida neste capítulo.
          </p>
        ) : (
          <>
            {viewMode === 'vertical' && (
              <div className="w-full flex flex-col items-center">
                {paginas.map((url: string, index: number) => (
                  <ImagePage
                    key={index}
                    src={url}
                    alt={`Página ${index + 1}`}
                    isZoomed={isZoomed}
                    isVertical={true}
                  />
                ))}
              </div>
            )}

            {(viewMode === 'ltr' || viewMode === 'rtl') && (
              <div className="w-full flex flex-col items-center">
                <div className="flex justify-between items-center w-full max-w-[700px] mb-4 px-2 sm:px-4 gap-2">
                  <button
                    onClick={viewMode === 'ltr' ? handlePrevPage : handleNextPage}
                    disabled={viewMode === 'ltr' ? currentPage === 0 : currentPage === paginas.length - 1}
                    className="text-white disabled:text-lasnoches-border disabled:opacity-50 text-[11px] font-semibold uppercase tracking-[0.22em] hover:text-lasnoches-accent transition-colors px-2 sm:px-3 py-2 whitespace-nowrap"
                  >
                    Anterior
                  </button>
                  <span className="text-lasnoches-textDim text-[11px] font-semibold tracking-[0.2em] uppercase whitespace-nowrap">
                    Página {currentPage + 1} de {paginas.length}
                  </span>
                  <button
                    onClick={viewMode === 'ltr' ? handleNextPage : handlePrevPage}
                    disabled={viewMode === 'ltr' ? currentPage === paginas.length - 1 : currentPage === 0}
                    className="text-white disabled:text-lasnoches-border disabled:opacity-50 text-[11px] font-semibold uppercase tracking-[0.22em] hover:text-lasnoches-accent transition-colors px-2 sm:px-3 py-2 whitespace-nowrap"
                  >
                    Próxima
                  </button>
                </div>

                <ImagePage
                  src={paginas[currentPage]}
                  alt={`Página ${currentPage + 1}`}
                  isZoomed={isZoomed}
                  isVertical={false}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Pílula Flutuante Minimalista Inferior */}
      <footer className="w-full flex justify-center mt-8 mb-6">
        <div className="w-full max-w-[700px] border border-lasnoches-border bg-lasnoches-bg px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <Link
            to={obra ? `/obras/${obra.id}` : '/obras'}
            className="text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-lasnoches-textDim hover:text-white transition-colors whitespace-nowrap"
          >
            &larr; Voltar para obra
          </Link>

          <span className="w-1.5 h-1.5 border border-lasnoches-accent rotate-45 shrink-0" />

          {proximoCapitulo ? (
            <Link
              to={`/leitura/${proximoCapitulo.id}`}
              className="text-[10px] font-bold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-lasnoches-accent hover:text-white transition-colors whitespace-nowrap"
            >
              Cap. {proximoCapitulo.numero} &rarr;
            </Link>
          ) : (
            <Link
              to="/"
              className="text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-lasnoches-textDim hover:text-lasnoches-accent transition-colors whitespace-nowrap"
            >
              Início &rarr;
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
