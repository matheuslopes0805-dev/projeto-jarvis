// Sistema de comandos do JARVIS
// Detecta padrões de fala e executa ações automaticamente

export interface CommandResult {
  type: 'url' | 'search' | 'action' | 'info' | 'none'
  message: string
  url?: string
  data?: Record<string, unknown>
}

// Mapeamento de sites/apps conhecidos para suas URLs
const knownSites: Record<string, string> = {
  // Redes Sociais
  youtube: 'https://www.youtube.com',
  whatsapp: 'https://web.whatsapp.com',
  'whats app': 'https://web.whatsapp.com',
  instagram: 'https://www.instagram.com',
  facebook: 'https://www.facebook.com',
  twitter: 'https://www.x.com',
  x: 'https://www.x.com',
  tiktok: 'https://www.tiktok.com',
  linkedin: 'https://www.linkedin.com',
  pinterest: 'https://www.pinterest.com',
  reddit: 'https://www.reddit.com',
  discord: 'https://discord.com/app',
  telegram: 'https://web.telegram.org',
  threads: 'https://www.threads.net',
  snapchat: 'https://www.snapchat.com',
  
  // Streaming
  netflix: 'https://www.netflix.com',
  'prime video': 'https://www.primevideo.com',
  'amazon prime': 'https://www.primevideo.com',
  primevideo: 'https://www.primevideo.com',
  'disney plus': 'https://www.disneyplus.com',
  'disney+': 'https://www.disneyplus.com',
  disneyplus: 'https://www.disneyplus.com',
  hbo: 'https://www.max.com',
  'hbo max': 'https://www.max.com',
  max: 'https://www.max.com',
  spotify: 'https://open.spotify.com',
  'apple music': 'https://music.apple.com',
  deezer: 'https://www.deezer.com',
  twitch: 'https://www.twitch.tv',
  crunchyroll: 'https://www.crunchyroll.com',
  globoplay: 'https://globoplay.globo.com',
  
  // Produtividade
  google: 'https://www.google.com',
  gmail: 'https://mail.google.com',
  email: 'https://mail.google.com',
  'e-mail': 'https://mail.google.com',
  'google drive': 'https://drive.google.com',
  drive: 'https://drive.google.com',
  'google docs': 'https://docs.google.com',
  docs: 'https://docs.google.com',
  'google sheets': 'https://sheets.google.com',
  sheets: 'https://sheets.google.com',
  'google slides': 'https://slides.google.com',
  slides: 'https://slides.google.com',
  'google calendar': 'https://calendar.google.com',
  calendario: 'https://calendar.google.com',
  'google meet': 'https://meet.google.com',
  meet: 'https://meet.google.com',
  'google maps': 'https://maps.google.com',
  maps: 'https://maps.google.com',
  mapa: 'https://maps.google.com',
  mapas: 'https://maps.google.com',
  'google translate': 'https://translate.google.com',
  tradutor: 'https://translate.google.com',
  translate: 'https://translate.google.com',
  notion: 'https://www.notion.so',
  trello: 'https://trello.com',
  slack: 'https://slack.com',
  zoom: 'https://zoom.us',
  teams: 'https://teams.microsoft.com',
  outlook: 'https://outlook.live.com',
  onedrive: 'https://onedrive.live.com',
  dropbox: 'https://www.dropbox.com',
  evernote: 'https://www.evernote.com',
  
  // Desenvolvimento
  github: 'https://www.github.com',
  gitlab: 'https://gitlab.com',
  stackoverflow: 'https://stackoverflow.com',
  'stack overflow': 'https://stackoverflow.com',
  codepen: 'https://codepen.io',
  codesandbox: 'https://codesandbox.io',
  vercel: 'https://vercel.com',
  netlify: 'https://www.netlify.com',
  figma: 'https://www.figma.com',
  
  // Compras
  amazon: 'https://www.amazon.com.br',
  mercadolivre: 'https://www.mercadolivre.com.br',
  'mercado livre': 'https://www.mercadolivre.com.br',
  shopee: 'https://shopee.com.br',
  aliexpress: 'https://www.aliexpress.com',
  magalu: 'https://www.magazineluiza.com.br',
  'magazine luiza': 'https://www.magazineluiza.com.br',
  americanas: 'https://www.americanas.com.br',
  casasbahia: 'https://www.casasbahia.com.br',
  'casas bahia': 'https://www.casasbahia.com.br',
  'ifood': 'https://www.ifood.com.br',
  'uber eats': 'https://www.ubereats.com',
  rappi: 'https://www.rappi.com.br',
  
  // Bancos e Finanças
  nubank: 'https://app.nubank.com.br',
  'banco do brasil': 'https://www.bb.com.br',
  itau: 'https://www.itau.com.br',
  bradesco: 'https://banco.bradesco',
  santander: 'https://www.santander.com.br',
  caixa: 'https://www.caixa.gov.br',
  inter: 'https://www.bancointer.com.br',
  'banco inter': 'https://www.bancointer.com.br',
  picpay: 'https://www.picpay.com',
  mercadopago: 'https://www.mercadopago.com.br',
  'mercado pago': 'https://www.mercadopago.com.br',
  
  // Notícias
  'g1': 'https://g1.globo.com',
  globo: 'https://www.globo.com',
  uol: 'https://www.uol.com.br',
  folha: 'https://www.folha.uol.com.br',
  estadao: 'https://www.estadao.com.br',
  'o globo': 'https://oglobo.globo.com',
  cnn: 'https://www.cnnbrasil.com.br',
  
  // Outros
  wikipedia: 'https://pt.wikipedia.org',
  chatgpt: 'https://chat.openai.com',
  'chat gpt': 'https://chat.openai.com',
  claude: 'https://claude.ai',
  gemini: 'https://gemini.google.com',
  bing: 'https://www.bing.com',
  canva: 'https://www.canva.com',
  poki: 'https://poki.com.br',
  jogos: 'https://poki.com.br',
  'friv': 'https://www.friv.com',
}

// Padrões de comando para abrir coisas
const openPatterns = [
  /^(?:abra?|abrir|abre|acessar?|acessa|entre?|entrar|ir para?|vai para?|vá para?|va para?|me leva?|leva para?|mostrar?|mostra|acessar o?|acesse o?)\s+(?:o\s+|a\s+|no\s+|na\s+)?(.+)/i,
  /^(?:quero|preciso|gostaria de?)\s+(?:abrir?|acessar?|ver?|entrar)\s+(?:o\s+|a\s+|no\s+|na\s+)?(.+)/i,
  /^(?:pode|poderia|consegue)\s+(?:abrir?|acessar?)\s+(?:o\s+|a\s+)?(.+)/i,
]

// Padrões para pesquisar
const searchPatterns = [
  /^(?:pesquisar?|pesquisa|buscar?|busca|procurar?|procura|search)\s+(?:por\s+|sobre\s+)?(.+)/i,
  /^(?:quero|preciso)\s+(?:pesquisar?|buscar?|procurar?)\s+(?:por\s+|sobre\s+)?(.+)/i,
  /^(?:o que é|quem é|como|onde|quando|por que|porque)\s+(.+)/i,
]

// Função para normalizar texto (remover acentos e caracteres especiais)
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

// Função para encontrar site conhecido
function findKnownSite(query: string): { name: string; url: string } | null {
  const normalizedQuery = normalizeText(query)
  
  // Primeiro tenta match exato
  for (const [name, url] of Object.entries(knownSites)) {
    if (normalizeText(name) === normalizedQuery) {
      return { name, url }
    }
  }
  
  // Depois tenta match parcial
  for (const [name, url] of Object.entries(knownSites)) {
    const normalizedName = normalizeText(name)
    if (normalizedQuery.includes(normalizedName) || normalizedName.includes(normalizedQuery)) {
      return { name, url }
    }
  }
  
  return null
}

// Função principal para processar comandos
export function processCommand(input: string): CommandResult {
  const normalizedInput = input.toLowerCase().trim()
  
  // Verifica comandos de informação primeiro
  if (/(?:que\s+)?hora[s]?\s+(?:são|é|sao|e)|hora\s+atual|horas\s+agora/i.test(normalizedInput)) {
    const now = new Date()
    const time = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })
    return {
      type: 'info',
      message: `São ${time}, senhor.`,
    }
  }
  
  if (/(?:que\s+)?(?:dia|data)\s+(?:é\s+)?(?:hoje|atual)|data\s+de\s+hoje/i.test(normalizedInput)) {
    const now = new Date()
    const date = now.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    return {
      type: 'info',
      message: `Hoje é ${date}.`,
    }
  }
  
  // Verifica padrões de abertura
  for (const pattern of openPatterns) {
    const match = normalizedInput.match(pattern)
    if (match) {
      const target = match[1].trim()
      
      // Remove palavras extras comuns
      const cleanTarget = target
        .replace(/\s+(no\s+)?google$/i, '')
        .replace(/\s+na\s+internet$/i, '')
        .replace(/\s+pra\s+mim$/i, '')
        .replace(/\s+para\s+mim$/i, '')
        .replace(/^(site\s+do?|app\s+do?|aplicativo\s+do?)\s+/i, '')
        .trim()
      
      // Procura site conhecido
      const site = findKnownSite(cleanTarget)
      if (site) {
        return {
          type: 'url',
          message: `Abrindo ${site.name}...`,
          url: site.url,
        }
      }
      
      // Se não encontrou site conhecido, tenta construir URL
      const possibleDomain = cleanTarget
        .replace(/\s+/g, '')
        .toLowerCase()
      
      // Verifica se parece um domínio
      if (/^[a-z0-9]+$/.test(possibleDomain) && possibleDomain.length > 2) {
        return {
          type: 'url',
          message: `Tentando abrir ${cleanTarget}...`,
          url: `https://www.${possibleDomain}.com`,
        }
      }
      
      // Se nada funcionou, faz busca no Google
      return {
        type: 'search',
        message: `Pesquisando por "${cleanTarget}"...`,
        url: `https://www.google.com/search?q=${encodeURIComponent(cleanTarget)}`,
      }
    }
  }
  
  // Verifica padrões de pesquisa
  for (const pattern of searchPatterns) {
    const match = normalizedInput.match(pattern)
    if (match) {
      const query = match[1].trim()
      return {
        type: 'search',
        message: `Pesquisando "${query}"...`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      }
    }
  }
  
  // Verifica se menciona diretamente um site conhecido (sem verbo)
  const directSite = findKnownSite(normalizedInput)
  if (directSite && normalizedInput.split(' ').length <= 3) {
    return {
      type: 'url',
      message: `Abrindo ${directSite.name}...`,
      url: directSite.url,
    }
  }
  
  // Se não encontrou comando, retorna none para passar para a IA
  return {
    type: 'none',
    message: '',
  }
}

// Função para executar ação do comando
export function executeCommand(result: CommandResult): void {
  if ((result.type === 'url' || result.type === 'search') && result.url) {
    window.open(result.url, '_blank', 'noopener,noreferrer')
  }
}
