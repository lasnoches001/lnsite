import { supabase } from '../supabase';

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicUrl: string;
  bucketName: string;
}

export interface TelegramConfig {
  ativo: boolean;
  token: string;
  chatId: string;
  topicId: string;
  siteUrl: string;
  mensagem: string;
}

export type AdminConfigKey = 'r2Config' | 'imgbbKeys' | 'telegramConfig';

const LOCAL_KEYS: Record<AdminConfigKey, string> = {
  r2Config: '@lasnoches:r2Config',
  imgbbKeys: '@lasnoches:imgbbKeys',
  telegramConfig: '@lasnoches:telegramConfig',
};

function readLocal<T>(chave: AdminConfigKey): T | null {
  const raw = localStorage.getItem(LOCAL_KEYS[chave]);
  if (!raw) return null;
  if (chave === 'imgbbKeys') return raw as unknown as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocal<T>(chave: AdminConfigKey, valor: T): void {
  const serialized = chave === 'imgbbKeys' ? String(valor) : JSON.stringify(valor);
  localStorage.setItem(LOCAL_KEYS[chave], serialized);
}

/**
 * Carrega todas as configurações de admin do Supabase (com fallback para localStorage).
 */
export async function loadAllAdminConfigs(): Promise<{
  r2Config: R2Config | null;
  imgbbKeys: string | null;
  telegramConfig: TelegramConfig | null;
}> {
  let r2Config = readLocal<R2Config>('r2Config');
  let imgbbKeys = readLocal<string>('imgbbKeys');
  let telegramConfig = readLocal<TelegramConfig>('telegramConfig');

  const { data, error } = await supabase
    .from('configuracoes')
    .select('chave, valor');

  if (!error && data) {
    for (const row of data) {
      if (row.chave === 'r2Config' && row.valor) {
        r2Config = row.valor as R2Config;
        writeLocal('r2Config', r2Config);
      } else if (row.chave === 'imgbbKeys' && typeof row.valor === 'string') {
        imgbbKeys = row.valor;
        writeLocal('imgbbKeys', imgbbKeys);
      } else if (row.chave === 'telegramConfig' && row.valor) {
        telegramConfig = row.valor as TelegramConfig;
        writeLocal('telegramConfig', telegramConfig);
      }
    }
  }

  return { r2Config, imgbbKeys, telegramConfig };
}

/**
 * Busca uma configuração específica no Supabase (com fallback para localStorage).
 */
export async function getAdminConfig<T>(chave: AdminConfigKey): Promise<T | null> {
  const { data, error } = await supabase
    .from('configuracoes')
    .select('valor')
    .eq('chave', chave)
    .maybeSingle();

  if (!error && data && data.valor !== null && data.valor !== undefined) {
    const val = data.valor as T;
    writeLocal(chave, val);
    return val;
  }

  return readLocal<T>(chave);
}

/**
 * Salva uma configuração no Supabase (compartilhada entre todos os admins) e atualiza o cache local.
 */
export async function saveAdminConfig<T>(chave: AdminConfigKey, valor: T): Promise<void> {
  writeLocal(chave, valor);

  const { error } = await supabase
    .from('configuracoes')
    .upsert(
      {
        chave,
        valor,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'chave' }
    );

  if (error) {
    throw error;
  }
}
