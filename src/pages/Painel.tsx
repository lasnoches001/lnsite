import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, BookOpen, Database, Trash2, LogOut, UploadCloud, MessageCircle, Send, Power, Image, Pencil, ListOrdered, Check } from 'lucide-react';
import Publicacao from './Publicacao';
import { loadAllAdminConfigs, saveAdminConfig, type R2Config, type TelegramConfig } from '../lib/adminConfig';

export default function Painel() {
  const [activeTab, setActiveTab] = useState<'obras' | 'publicacao' | 'config'>('obras');
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [obras, setObras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingObraId, setEditingObraId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [chaptersModalObra, setChaptersModalObra] = useState<any>(null);
  const [obraChapters, setObraChapters] = useState<any[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [savingChapterId, setSavingChapterId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    sinopse: '',
    status: 'Em Lançamento',
    tipo: 'Mangá',
    capa_url: ''
  });

  const [r2Config, setR2Config] = useState<R2Config>({
    accountId: '',
    accessKeyId: '',
    secretAccessKey: '',
    publicUrl: '',
    bucketName: ''
  });

  const [telegramConfig, setTelegramConfig] = useState<TelegramConfig>({
    ativo: false,
    token: '',
    chatId: '',
    topicId: '',
    siteUrl: 'https://lnsite-web.vercel.app',
    mensagem: '📚 Novo capítulo disponível!\n\n📖 {work_name} — Cap. {chapter_number}\n\nLeia agora: {chapter_url}'
  });

  const [imgbbKeys, setImgbbKeys] = useState('');

  const carregarConfiguracoes = async () => {
    const configs = await loadAllAdminConfigs();
    if (configs.r2Config) setR2Config(configs.r2Config);
    if (configs.imgbbKeys !== null) setImgbbKeys(configs.imgbbKeys);
    if (configs.telegramConfig) setTelegramConfig(configs.telegramConfig);
  };

  useEffect(() => {
    if (session) {
      carregarConfiguracoes();
    }
  }, [session]);

  const handleSalvarR2 = async () => {
    try {
      await saveAdminConfig('r2Config', r2Config);
      alert('Credenciais do Cloudflare R2 salvas no Supabase para todos os administradores!');
    } catch (e: any) {
      alert('Erro ao salvar R2 no Supabase (verifique se a tabela "configuracoes" foi criada): ' + e.message);
    }
  };

  const handleSalvarImgbb = async () => {
    try {
      await saveAdminConfig('imgbbKeys', imgbbKeys);
      alert('Chaves do ImgBB salvas no Supabase para todos os administradores!');
    } catch (e: any) {
      alert('Erro ao salvar ImgBB no Supabase (verifique se a tabela "configuracoes" foi criada): ' + e.message);
    }
  };

  const handleSalvarTelegram = async () => {
    try {
      await saveAdminConfig('telegramConfig', telegramConfig);
      alert('Configurações do Telegram salvas no Supabase para todos os administradores!');
    } catch (e: any) {
      alert('Erro ao salvar Telegram no Supabase (verifique se a tabela "configuracoes" foi criada): ' + e.message);
    }
  };

  const handleTesteTelegram = async () => {
    if (!telegramConfig.token || !telegramConfig.chatId) {
      alert("Preencha o Token e o Chat ID primeiro.");
      return;
    }
    try {
      const msg = telegramConfig.mensagem
        .replace(/{work_name}/g, 'Obra de Teste')
        .replace(/{chapter_number}/g, '1.0')
        .replace(/{title}/g, 'Capítulo Piloto')
        .replace(/{volume}/g, '1')
        .replace(/{chapter_url}/g, telegramConfig.siteUrl);
      
      const payload: any = {
        chat_id: telegramConfig.chatId,
        text: msg,
      };
      
      if (telegramConfig.topicId) {
        payload.message_thread_id = telegramConfig.topicId;
      }
      
      const res = await fetch(`https://api.telegram.org/bot${telegramConfig.token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok) {
        alert("Mensagem de teste enviada com sucesso pro Telegram!");
      } else {
        alert("Erro no Telegram: " + data.description);
      }
    } catch (e: any) {
      alert("Erro ao enviar teste: " + e.message);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if(session) fetchObras();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if(session) fetchObras();
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchObras = async () => {
    setLoading(true);
    const { data } = await supabase.from('obras').select('*').order('created_at', { ascending: false });
    if (data) setObras(data);
    setLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert("Erro ao logar: " + error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const openNewObraModal = () => {
    setEditingObraId(null);
    setFormData({ titulo: '', sinopse: '', status: 'Em Lançamento', tipo: 'Mangá', capa_url: '' });
    setModalOpen(true);
  };

  const openEditObraModal = (obra: any) => {
    setEditingObraId(obra.id);
    setFormData({
      titulo: obra.titulo || '',
      sinopse: obra.sinopse || '',
      status: obra.status || 'Em Lançamento',
      tipo: obra.tipo || 'Mangá',
      capa_url: obra.capa_url || '',
    });
    setModalOpen(true);
  };

  const openChaptersModal = async (obra: any) => {
    setChaptersModalObra(obra);
    setLoadingChapters(true);
    const { data, error } = await supabase
      .from('capitulos')
      .select('id, obra_id, volume, numero, titulo')
      .eq('obra_id', obra.id)
      .order('numero', { ascending: false });
    if (error) {
      alert('Erro ao carregar capítulos: ' + error.message);
      setObraChapters([]);
    } else {
      setObraChapters(data || []);
    }
    setLoadingChapters(false);
  };

  const handleChapterFieldChange = (capId: number, field: 'volume' | 'numero' | 'titulo', value: string) => {
    setObraChapters((prev) =>
      prev.map((c) => (c.id === capId ? { ...c, [field]: value } : c))
    );
  };

  const handleSaveChapter = async (cap: any) => {
    const volNum = parseFloat(String(cap.volume ?? '').replace(',', '.'));
    const capNum = parseFloat(String(cap.numero ?? '').replace(',', '.'));
    if (Number.isNaN(volNum) || Number.isNaN(capNum)) {
      alert('Preencha um volume e número válidos.');
      return;
    }
    setSavingChapterId(cap.id);
    const { error } = await supabase
      .from('capitulos')
      .update({
        volume: volNum,
        numero: capNum,
        titulo: cap.titulo?.trim() ? cap.titulo.trim() : null,
      })
      .eq('id', cap.id);
    setSavingChapterId(null);
    if (error) {
      alert('Erro ao atualizar capítulo: ' + error.message);
    } else {
      alert(`Capítulo ${capNum} atualizado!`);
    }
  };

  const handleDeleteChapter = async (cap: any) => {
    if (!confirm(`Excluir definitivamente o Capítulo ${cap.numero}?`)) return;
    setSavingChapterId(cap.id);
    const { error } = await supabase.from('capitulos').delete().eq('id', cap.id);
    setSavingChapterId(null);
    if (error) {
      alert('Erro ao excluir capítulo: ' + error.message);
    } else {
      setObraChapters((prev) => prev.filter((c) => c.id !== cap.id));
    }
  };

  const handleSalvarObra = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    const { error } = editingObraId !== null
      ? await supabase.from('obras').update(formData).eq('id', editingObraId)
      : await supabase.from('obras').insert([formData]);
    if (error) {
      alert("Erro ao salvar: " + error.message);
    } else {
      alert(editingObraId !== null ? "Sucesso! Obra atualizada no banco." : "Sucesso! Obra salva no banco.");
      setModalOpen(false);
      setEditingObraId(null);
      setFormData({ titulo: '', sinopse: '', status: 'Em Lançamento', tipo: 'Mangá', capa_url: '' });
      fetchObras();
    }
    setSalvando(false);
  };

  if (!session) {
    return (
      <div className="w-full max-w-md mx-auto mt-16 bg-lasnoches-surface border border-lasnoches-border p-6 sm:p-8 relative">
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-lasnoches-accent text-center mb-2">
          Hueco Mundo · Admin
        </p>
        <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-[0.06em] text-white mb-6 text-center">
          Login Restrito
        </h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email do Admin" className="w-full p-3 bg-[#050505] border border-lasnoches-border text-sm text-white focus:outline-none focus:border-lasnoches-accent" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha" className="w-full p-3 bg-[#050505] border border-lasnoches-border text-sm text-white focus:outline-none focus:border-lasnoches-accent" required />
          <button type="submit" className="w-full bg-lasnoches-accent text-black p-3.5 text-xs font-bold uppercase tracking-[0.3em] hover:bg-white transition-colors">Entrar no Painel</button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Cabeçalho Comando Arquitetônico */}
      <div className="relative border border-lasnoches-border bg-lasnoches-surface p-5 sm:p-8 mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />

        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-4 h-[1px] bg-lasnoches-accent" />
            <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-lasnoches-accent">
              Hueco Mundo · Admin
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl uppercase tracking-[0.06em] text-white leading-none mb-2">
            Painel de Controle
          </h1>
          <p className="text-lasnoches-textDim text-[10px] font-semibold uppercase tracking-[0.25em]">
            Logado como Admin Central
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="border border-lasnoches-border bg-[#050505] px-4 py-2.5 text-lasnoches-blood hover:border-lasnoches-blood hover:text-red-400 transition-colors flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em]"
        >
          <LogOut className="w-3.5 h-3.5" /> Sair
        </button>
      </div>

      {/* Abas Segmentadas */}
      <div className="flex border border-lasnoches-border bg-[#050505] p-1 mb-8 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab('obras')}
          className={`px-4 sm:px-6 py-2.5 border text-[10px] sm:text-[11px] uppercase tracking-[0.25em] transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'obras'
              ? 'bg-lasnoches-surface border-lasnoches-accent text-lasnoches-accent font-bold'
              : 'border-transparent text-lasnoches-textDim hover:text-white font-semibold'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Obras Cadastradas
        </button>
        <button
          onClick={() => setActiveTab('publicacao')}
          className={`px-4 sm:px-6 py-2.5 border text-[10px] sm:text-[11px] uppercase tracking-[0.25em] transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'publicacao'
              ? 'bg-lasnoches-surface border-lasnoches-accent text-lasnoches-accent font-bold'
              : 'border-transparent text-lasnoches-textDim hover:text-white font-semibold'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5" /> Publicar Capítulo
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`px-4 sm:px-6 py-2.5 border text-[10px] sm:text-[11px] uppercase tracking-[0.25em] transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'config'
              ? 'bg-lasnoches-surface border-lasnoches-accent text-lasnoches-accent font-bold'
              : 'border-transparent text-lasnoches-textDim hover:text-white font-semibold'
          }`}
        >
          <Database className="w-3.5 h-3.5" /> Configurações (R2)
        </button>
      </div>

      <div className="w-full min-h-[500px]">
        {activeTab === 'obras' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-lasnoches-surface p-4 sm:p-5 border border-lasnoches-border">
              <h2 className="font-display uppercase tracking-[0.06em] text-white text-xl sm:text-2xl">
                Suas Obras
              </h2>
              <button
                onClick={openNewObraModal}
                className="bg-lasnoches-accent text-black px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.25em] hover:bg-white transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Nova Obra
              </button>
            </div>
            {loading ? (
              <div className="text-center p-12 text-lasnoches-textDim text-xs uppercase tracking-[0.25em]">
                Carregando...
              </div>
            ) : obras.length === 0 ? (
              <div className="text-center p-12 bg-lasnoches-surface border border-lasnoches-border text-lasnoches-textDim text-xs uppercase tracking-[0.25em]">
                Nenhuma obra cadastrada ainda.
              </div>
            ) : (
              <div className="bg-lasnoches-surface border border-lasnoches-border overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#050505] border-b border-lasnoches-border">
                    <tr>
                      <th className="p-4 text-[10px] font-bold uppercase tracking-[0.25em] text-lasnoches-textDim">Obra</th>
                      <th className="p-4 text-[10px] font-bold uppercase tracking-[0.25em] text-lasnoches-textDim">Status</th>
                      <th className="p-4 text-[10px] font-bold uppercase tracking-[0.25em] text-lasnoches-textDim text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lasnoches-border">
                    {obras.map((obra) => (
                      <tr key={obra.id} className="hover:bg-[#050505]/40 transition-colors">
                        <td className="p-4 flex items-center gap-3 min-w-[240px]">
                          <img src={obra.capa_url} alt={obra.titulo} className="w-10 h-14 object-cover border border-lasnoches-border bg-[#050505]" />
                          <div>
                            <p className="font-display text-lg text-white uppercase tracking-[0.04em]">{obra.titulo}</p>
                            <p className="text-xs text-lasnoches-textDim truncate max-w-[220px]">{obra.sinopse}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="border border-lasnoches-accent/60 bg-[#050505] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-lasnoches-accent whitespace-nowrap">
                            {obra.status}
                          </span>
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => openChaptersModal(obra)}
                            className="text-lasnoches-textDim hover:text-lasnoches-accent px-3 py-1.5 border border-transparent hover:border-lasnoches-accent/40 transition-colors inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] mr-1"
                          >
                            <ListOrdered className="w-3.5 h-3.5" /> Capítulos
                          </button>
                          <button
                            onClick={() => openEditObraModal(obra)}
                            className="text-lasnoches-textDim hover:text-lasnoches-accent px-3 py-1.5 border border-transparent hover:border-lasnoches-accent/40 transition-colors inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] mr-1"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Editar
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm(`Excluir a obra "${obra.titulo}"?`)) {
                                await supabase.from('obras').delete().eq('id', obra.id);
                                fetchObras();
                              }
                            }}
                            className="text-lasnoches-blood hover:text-red-400 px-3 py-1.5 border border-transparent hover:border-lasnoches-blood/40 transition-colors inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em]"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'publicacao' && (
          <div className="bg-lasnoches-surface p-4 sm:p-8 border border-lasnoches-border relative">
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
            <Publicacao />
          </div>
        )}

        {activeTab === 'config' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="space-y-6">
              {/* Bloco Cloudflare R2 */}
              <div className="bg-lasnoches-surface p-5 sm:p-6 border border-lasnoches-border space-y-4 relative">
                <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
                <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
                <h2 className="font-display uppercase tracking-[0.06em] text-white text-xl flex items-center gap-2.5 mb-4">
                  <Database className="w-4 h-4 text-lasnoches-accent" /> Cloudflare R2 Config
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Account ID</label>
                    <input type="text" value={r2Config.accountId} onChange={e => setR2Config({...r2Config, accountId: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Access Key ID</label>
                      <input type="password" value={r2Config.accessKeyId} onChange={e => setR2Config({...r2Config, accessKeyId: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Secret Access Key</label>
                      <input type="password" value={r2Config.secretAccessKey} onChange={e => setR2Config({...r2Config, secretAccessKey: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Nome do Bucket</label>
                      <input type="text" value={r2Config.bucketName} onChange={e => setR2Config({...r2Config, bucketName: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">URL Pública</label>
                      <input type="text" value={r2Config.publicUrl} onChange={e => setR2Config({...r2Config, publicUrl: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                    </div>
                  </div>
                  <button onClick={handleSalvarR2} className="w-full bg-lasnoches-accent text-black px-4 py-3 text-xs font-bold uppercase tracking-[0.25em] mt-4 hover:bg-white transition-colors">
                    Salvar Configurações
                  </button>
                </div>
              </div>

              {/* Bloco Automação Telegram */}
              <div className="bg-lasnoches-surface p-5 sm:p-6 border border-lasnoches-border space-y-6 relative">
              <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
              <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
              <h2 className="font-display uppercase tracking-[0.06em] text-white text-xl flex items-center gap-2.5 mb-2">
                <MessageCircle className="w-4 h-4 text-lasnoches-accent" /> Telegram
              </h2>

              <div className="flex items-center justify-between p-4 border border-lasnoches-border bg-[#050505]">
                <div className="flex items-start gap-3">
                  <Power className={`w-5 h-5 mt-0.5 ${telegramConfig.ativo ? 'text-lasnoches-accent' : 'text-lasnoches-textDim'}`} />
                  <div>
                    <h3 className="text-xs font-bold uppercase text-white tracking-[0.2em]">Bot ativo</h3>
                    <p className="text-xs text-lasnoches-textDim mt-1">Envia notificação ao publicar um capítulo</p>
                  </div>
                </div>
                <button
                  onClick={() => setTelegramConfig({...telegramConfig, ativo: !telegramConfig.ativo})}
                  className={`relative w-12 h-6 rounded-full transition-colors ${telegramConfig.ativo ? 'bg-lasnoches-accent' : 'bg-lasnoches-border'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${telegramConfig.ativo ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Token do Bot</label>
                  <input type="password" value={telegramConfig.token} onChange={e => setTelegramConfig({...telegramConfig, token: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                  <p className="text-xs text-lasnoches-textDim mt-1">Crie seu bot com @BotFather no Telegram.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Chat ID do Canal/Grupo</label>
                  <input type="text" value={telegramConfig.chatId} onChange={e => setTelegramConfig({...telegramConfig, chatId: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" placeholder="-1002472866564" />
                  <p className="text-xs text-lasnoches-textDim mt-1">Adicione o bot como administrador do canal ou grupo.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">ID do Tópico (message_thread_id)</label>
                  <input type="text" value={telegramConfig.topicId} onChange={e => setTelegramConfig({...telegramConfig, topicId: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                  <p className="text-xs text-lasnoches-textDim mt-1">Para grupos com tópicos ativos. Especifica em qual tópico a mensagem será enviada.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">URL do Site</label>
                  <input type="text" value={telegramConfig.siteUrl} onChange={e => setTelegramConfig({...telegramConfig, siteUrl: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent" />
                  <p className="text-xs text-lasnoches-textDim mt-1">URL base para gerar o link direto do capítulo.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim mb-1.5 uppercase">Modelo da Mensagem</label>
                  <textarea rows={5} value={telegramConfig.mensagem} onChange={e => setTelegramConfig({...telegramConfig, mensagem: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent resize-y font-mono" />

                  <div className="flex flex-wrap gap-2 mt-2">
                    {['{work_name}', '{chapter_number}', '{title}', '{volume}', '{chapter_url}'].map(tag => (
                      <span key={tag} className="text-xs text-lasnoches-textDim border border-lasnoches-border bg-[#050505] px-2 py-1 cursor-pointer hover:border-lasnoches-accent hover:text-lasnoches-accent transition-colors" onClick={() => setTelegramConfig({...telegramConfig, mensagem: telegramConfig.mensagem + ' ' + tag})}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-lasnoches-textDim mt-2">Clique nas variáveis para inseri-las no modelo.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-lasnoches-border mt-6">
                  <button onClick={handleSalvarTelegram} className="flex-1 bg-lasnoches-accent text-black px-4 py-3 text-xs font-bold uppercase tracking-[0.25em] hover:bg-white transition-colors text-center">
                    Salvar
                  </button>
                  <button onClick={handleTesteTelegram} className="flex-1 bg-[#050505] border border-lasnoches-border text-white px-4 py-3 text-xs font-bold uppercase tracking-[0.25em] hover:border-lasnoches-accent hover:text-lasnoches-accent transition-colors flex items-center justify-center gap-2">
                    <Send className="w-3.5 h-3.5" /> Enviar Teste
                  </button>
                </div>

              </div>
            </div>

            <div className="space-y-6">
              {/* Bloco ImgBB Rotativo */}
              <div className="bg-lasnoches-surface p-5 sm:p-6 border border-lasnoches-border space-y-4 relative">
                <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-[1px] bg-lasnoches-accent" />
                <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-2.5 bg-lasnoches-accent" />
                <h2 className="font-display uppercase tracking-[0.06em] text-white text-xl flex items-center gap-2.5 mb-4">
                  <Image className="w-4 h-4 text-lasnoches-accent" /> ImgBB API (Rotativo)
                </h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-[10px] font-bold tracking-[0.2em] text-lasnoches-textDim uppercase">Chaves de API</label>
                      <span className="text-[10px] text-lasnoches-accent font-bold uppercase tracking-[0.2em]">
                        {imgbbKeys.split('\n').filter(k => k.trim()).length} chaves carregadas
                      </span>
                    </div>
                    <textarea
                      rows={10}
                      value={imgbbKeys}
                      onChange={e => setImgbbKeys(e.target.value)}
                      placeholder="Cole suas chaves de API aqui, uma por linha..."
                      className="w-full bg-[#050505] border border-lasnoches-border p-3 text-sm text-white focus:outline-none focus:border-lasnoches-accent resize-y font-mono"
                    />
                    <p className="text-xs text-lasnoches-textDim mt-2">O sistema vai alternar automaticamente entre essas chaves para cada imagem enviada, contornando o limite da API (rate limit).</p>
                  </div>
                  <button onClick={handleSalvarImgbb} className="w-full bg-lasnoches-accent text-black px-4 py-3 text-xs font-bold uppercase tracking-[0.25em] mt-4 hover:bg-white transition-colors">
                    Salvar Configurações
                  </button>
                </div>
              </div>
            </div>
            </div>
          </div>
        )}
      </div>

      {chaptersModalObra && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="bg-lasnoches-surface border border-lasnoches-border w-full max-w-3xl max-h-[85vh] flex flex-col p-5 sm:p-6 relative">
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
            <button
              onClick={() => setChaptersModalObra(null)}
              className="absolute top-4 right-4 text-lasnoches-textDim hover:text-white p-2"
            >
              ✕
            </button>
            <p className="text-[10px] font-bold tracking-[0.35em] uppercase text-lasnoches-accent mb-1">
              Gerenciar Capítulos
            </p>
            <h2 className="font-display text-2xl uppercase tracking-[0.06em] text-white mb-5">
              {chaptersModalObra.titulo}
            </h2>

            <div className="overflow-y-auto flex-1 pr-1 space-y-3">
              {loadingChapters ? (
                <p className="text-lasnoches-textDim text-xs uppercase tracking-[0.25em] py-8 text-center">
                  Carregando capítulos...
                </p>
              ) : obraChapters.length === 0 ? (
                <p className="text-lasnoches-textDim text-xs uppercase tracking-[0.25em] py-8 text-center">
                  Nenhum capítulo cadastrado nesta obra.
                </p>
              ) : (
                obraChapters.map((cap) => (
                  <div
                    key={cap.id}
                    className="border border-lasnoches-border bg-[#050505] p-3 grid grid-cols-12 gap-2 sm:gap-3 items-end"
                  >
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-lasnoches-textDim mb-1">
                        Volume
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={cap.volume ?? ''}
                        onChange={(e) => handleChapterFieldChange(cap.id, 'volume', e.target.value)}
                        className="w-full bg-lasnoches-surface border border-lasnoches-border text-white px-2.5 py-2 text-xs focus:outline-none focus:border-lasnoches-accent"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-lasnoches-textDim mb-1">
                        Nº Cap
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={cap.numero ?? ''}
                        onChange={(e) => handleChapterFieldChange(cap.id, 'numero', e.target.value)}
                        className="w-full bg-lasnoches-surface border border-lasnoches-border text-white px-2.5 py-2 text-xs focus:outline-none focus:border-lasnoches-accent"
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-5">
                      <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-lasnoches-textDim mb-1">
                        Título
                      </label>
                      <input
                        type="text"
                        value={cap.titulo ?? ''}
                        onChange={(e) => handleChapterFieldChange(cap.id, 'titulo', e.target.value)}
                        placeholder="Sem título"
                        className="w-full bg-lasnoches-surface border border-lasnoches-border text-white px-2.5 py-2 text-xs focus:outline-none focus:border-lasnoches-accent"
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-3 flex items-center justify-end gap-2 pt-1 sm:pt-0">
                      <button
                        type="button"
                        disabled={savingChapterId === cap.id}
                        onClick={() => handleSaveChapter(cap)}
                        className="flex-1 sm:flex-initial bg-lasnoches-accent text-black px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors inline-flex items-center justify-center gap-1 disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" /> Salvar
                      </button>
                      <button
                        type="button"
                        disabled={savingChapterId === cap.id}
                        onClick={() => handleDeleteChapter(cap)}
                        className="border border-lasnoches-border text-lasnoches-blood hover:border-lasnoches-blood px-2.5 py-2 text-[10px] font-bold uppercase transition-colors disabled:opacity-50"
                        title="Excluir capítulo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="bg-lasnoches-surface border border-lasnoches-border w-full max-w-xl p-6 relative">
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-3 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-[1px] h-3 bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-3 h-[1px] bg-lasnoches-accent" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-[1px] h-3 bg-lasnoches-accent" />
            <button onClick={() => { setModalOpen(false); setEditingObraId(null); }} className="absolute top-4 right-4 text-lasnoches-textDim hover:text-white p-2">✕</button>
            <h2 className="font-display text-2xl uppercase tracking-[0.06em] text-white mb-6">
              {editingObraId !== null ? 'Editar Obra' : 'Cadastrar Obra'}
            </h2>
            <form onSubmit={handleSalvarObra} className="space-y-4">
              <input required value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} placeholder="Nome da Obra" className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent" />
              <textarea required rows={3} value={formData.sinopse} onChange={e => setFormData({...formData, sinopse: e.target.value})} placeholder="Sinopse..." className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent resize-none" />
              <div className="grid grid-cols-2 gap-4">
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent">
                  <option value="Em Lançamento">Em Lançamento</option>
                  <option value="Finalizado">Finalizado</option>
                  <option value="Hiato">Hiato</option>
                </select>
                <select value={formData.tipo} onChange={e => setFormData({...formData, tipo: e.target.value})} className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent">
                  <option value="Mangá">Mangá</option>
                  <option value="Manhwa">Manhwa</option>
                  <option value="Manhua">Manhua</option>
                  <option value="One-shot">One-shot</option>
                  <option value="Novel">Novel</option>
                </select>
              </div>
              <input required value={formData.capa_url} onChange={e => setFormData({...formData, capa_url: e.target.value})} placeholder="URL da Capa" className="w-full bg-[#050505] border border-lasnoches-border text-white p-3 text-sm focus:outline-none focus:border-lasnoches-accent" />
              <button disabled={salvando} type="submit" className="w-full bg-lasnoches-accent text-black text-xs font-bold uppercase tracking-[0.3em] py-3.5 hover:bg-white transition-colors mt-6">
                {salvando ? 'Salvando...' : (editingObraId !== null ? 'Salvar Alterações' : 'Cadastrar')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
