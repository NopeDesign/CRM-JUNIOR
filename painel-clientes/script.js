let clientes = [];
let viewAtual = window.innerWidth < 768 ? 'lista' : 'colunas';
let draggedId = null;
let modalTentativasTemp = [];
let cnpjBuscaTimer = null;

function detectarEpocaComemorativa(data = new Date()) {
  const mes = data.getMonth() + 1;
  const dia = data.getDate();

  if (mes === 12 || (mes === 11 && dia >= 25)) {
    return {
      nome: 'Final de Ano',
      gancho: 'Nesta reta final de ano muitas operadoras ainda mantêm a tabela atual antes dos reajustes de janeiro, então vale a pena avaliarmos com calma.'
    };
  }

  if (mes === 2 || (mes === 1 && dia >= 20) || (mes === 3 && dia <= 10)) {
    return {
      nome: 'Carnaval',
      gancho: 'Com o feriado de Carnaval se aproximando, deixar a cobertura de saúde alinhada garante mais tranquilidade para você e sua família.'
    };
  }

  if (mes === 11 && dia >= 15 && dia < 25) {
    return {
      nome: 'Black Friday',
      gancho: 'Estamos em um período em que algumas operadoras liberam condições diferenciadas de implantação e carência.'
    };
  }

  return null;
}

function nomeDiaSemana(data = new Date()) {
  const dias = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  return dias[data.getDay()];
}

function saudacaoHorario(data = new Date()) {
  const hora = data.getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

function primeiroNome(nomeCompleto = '') {
  const limpo = nomeCompleto.trim();
  if (!limpo) return '';
  const p = limpo.split(/\s+/)[0];
  return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
}

function gerarMensagemPersonalizada(cliente, tentativaIdx = 1, data = new Date()) {
  const nome = primeiroNome(cliente.nome);
  const saudacao = saudacaoHorario(data);
  const dia = nomeDiaSemana(data);
  const epoca = detectarEpocaComemorativa(data);

  const abertura = nome
    ? `Olá, ${nome}! ${saudacao}, tudo bem? Espero que esteja tendo uma excelente ${dia}.`
    : `Olá! ${saudacao}, tudo bem? Espero que esteja tendo uma excelente ${dia}.`;

  const corpo = MENSAGENS_TENTATIVAS[tentativaIdx] || MENSAGENS_TENTATIVAS[1];
  const extraEpoca = (epoca && [1, 3, 5, 7, 9].includes(tentativaIdx)) ? `\n\n${epoca.gancho}` : '';

  return `${abertura}\n\n${corpo}${extraEpoca}`.trim();
}

function atualizarBadgeEpoca() {
  const epoca = detectarEpocaComemorativa(new Date());
  const badge = document.getElementById('badgeEpoca');
  const dia = nomeDiaSemana(new Date());
  badge.textContent = epoca ? `${epoca.nome} • ${dia}` : `${dia}`;
}

function setConexaoStatus(texto, corClass = 'text-[#9aa5b8]') {
  const el = document.getElementById('modoConexao');
  if (el) el.innerHTML = `<span class="${corClass}">${texto}</span>`;
}

function normalizarTentativas(raw) {
  return Array.isArray(raw) ? raw : [];
}

// === VALIDADOR DE CNPJ + TEMPO DE ABERTURA NA FICHA ===
function limparCnpj(valor) {
  return String(valor || '').replace(/\D/g, '').slice(0, 14);
}

function formatarCnpj(valor) {
  const n = limparCnpj(valor);
  return n
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function cnpjValidoDigitos(cnpj) {
  const n = limparCnpj(cnpj);
  if (n.length !== 14 || /^(\d)\1{13}$/.test(n)) return false;

  const calc = (base, pesos) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * pesos[i];
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  const d1 = calc(n.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(n.slice(0, 12) + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return Number(n[12]) === d1 && Number(n[13]) === d2;
}

function calcularTempoAberturaCnpj(dataStr) {
  if (!dataStr) return null;
  const partes = String(dataStr).split('T')[0].split('-');
  if (partes.length !== 3) return null;

  const ano = Number(partes[0]);
  const mes = Number(partes[1]) - 1;
  const dia = Number(partes[2]);
  const inicio = new Date(ano, mes, dia);
  if (Number.isNaN(inicio.getTime())) return null;

  const hoje = new Date();
  let meses = (hoje.getFullYear() - inicio.getFullYear()) * 12 + (hoje.getMonth() - inicio.getMonth());
  if (hoje.getDate() < inicio.getDate()) meses -= 1;
  meses = Math.max(0, meses);

  const anos = Math.floor(meses / 12);
  const restoMeses = meses % 12;

  let tempoLegivel = '';
  if (anos > 0 && restoMeses > 0) {
    tempoLegivel = `${anos}a e ${restoMeses}m (${meses} meses)`;
  } else if (anos > 0) {
    tempoLegivel = `${anos} ${anos === 1 ? 'ano' : 'anos'} (${meses} meses)`;
  } else {
    tempoLegivel = `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  }

  return {
    meses,
    tempoLegivel,
    dataFormatada: `${String(dia).padStart(2, '0')}/${String(mes + 1).padStart(2, '0')}/${ano}`
  };
}

function renderBoxDiagnosticoCnpj(tipoClasse, htmlConteudo) {
  const box = document.getElementById('boxDiagnosticoCnpj');
  box.className = `rounded-lg px-3.5 py-2.5 text-xs space-y-1 ${tipoClasse}`;
  box.innerHTML = htmlConteudo;
  box.classList.remove('hidden');
}

function esconderBoxDiagnosticoCnpj() {
  const box = document.getElementById('boxDiagnosticoCnpj');
  box.classList.add('hidden');
  box.innerHTML = '';
}

function aoDigitarCnpjFicha(input) {
  input.value = formatarCnpj(input.value);
  const limpo = limparCnpj(input.value);

  document.getElementById('cnpjAberturaSalvo').value = '';
  document.getElementById('cnpjTipoSalvo').value = '';

  if (cnpjBuscaTimer) clearTimeout(cnpjBuscaTimer);

  if (!limpo) {
    esconderBoxDiagnosticoCnpj();
    return;
  }

  if (limpo.length === 14) {
    cnpjBuscaTimer = setTimeout(() => {
      validarCnpjDaFicha();
    }, 250);
  }
}

async function validarCnpjDaFicha() {
  const limpo = limparCnpj(document.getElementById('cnpj').value);
  if (!limpo) {
    esconderBoxDiagnosticoCnpj();
    return;
  }

  if (!cnpjValidoDigitos(limpo)) {
    renderBoxDiagnosticoCnpj(
      'cnpj-diagnostico-erro',
      `<div><i class="fa-solid fa-circle-xmark mr-1.5"></i><strong>CNPJ inválido:</strong> verifique os dígitos informados.</div>`
    );
    return;
  }

  renderBoxDiagnosticoCnpj(
    'cnpj-diagnostico-alerta',
    `<div><i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Consultando situação e tempo de abertura...</div>`
  );

  try {
    const resp = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${limpo}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const dados = await resp.json();

    const isMei = Boolean(dados.opcao_pelo_mei);
    const situacao = String(dados.descricao_situacao_cadastral || 'Não informada').toUpperCase();
    const abertura = calcularTempoAberturaCnpj(dados.data_inicio_atividade);

    const rotuloAbertura = abertura
      ? `${abertura.tempoLegivel} (aberto em ${abertura.dataFormatada})`
      : 'Data de abertura não informada';

    const rotuloTipo = isMei ? 'MEI' : 'PME';
    document.getElementById('cnpjAberturaSalvo').value = abertura ? abertura.tempoLegivel : '';
    document.getElementById('cnpjTipoSalvo').value = rotuloTipo;

    if (situacao !== 'ATIVA') {
      renderBoxDiagnosticoCnpj(
        'cnpj-diagnostico-erro',
        `<div><i class="fa-solid fa-ban mr-1.5"></i><strong>Situação: ${escapeHtml(situacao)}</strong> • ${escapeHtml(rotuloAbertura)}</div>`
      );
      return;
    }

    if (isMei && abertura && abertura.meses < 6) {
      const faltam = 6 - abertura.meses;
      renderBoxDiagnosticoCnpj(
        'cnpj-diagnostico-alerta',
        `<div><i class="fa-solid fa-hourglass-half mr-1.5"></i><strong>MEI abaixo de 6 meses:</strong> aberto há ${escapeHtml(abertura.tempoLegivel)} (${abertura.dataFormatada}). Faltam ${faltam} ${faltam === 1 ? 'mês' : 'meses'} para o mínimo da maioria das operadoras.</div>`
      );
      return;
    }

    if (isMei) {
      renderBoxDiagnosticoCnpj(
        'cnpj-diagnostico-ok',
        `<div><i class="fa-solid fa-circle-check mr-1.5"></i><strong>MEI apto (6m+):</strong> aberto há ${escapeHtml(rotuloAbertura)} • Situação ${escapeHtml(situacao)}.</div>`
      );
      return;
    }

    renderBoxDiagnosticoCnpj(
      'cnpj-diagnostico-ok',
      `<div><i class="fa-solid fa-circle-check mr-1.5"></i><strong>Empresa PME ativa:</strong> aberta há ${escapeHtml(rotuloAbertura)}.</div>`
    );
  } catch (err) {
    console.error('Erro ao validar CNPJ na ficha:', err);
    renderBoxDiagnosticoCnpj(
      'cnpj-diagnostico-erro',
      `<div><i class="fa-solid fa-triangle-exclamation mr-1.5"></i>Não foi possível consultar a Receita agora. Tente novamente.</div>`
    );
  }
}

// === ALARME VISUAL DE "ESFRIANDO" (+24H SEM CONTATO) ===
function obterUltimaMovimentacaoMs(cliente) {
  const tentativas = normalizarTentativas(cliente.tentativas);
  let maiorMs = cliente.criado_em ? new Date(cliente.criado_em).getTime() : 0;

  tentativas.forEach(t => {
    if (t.marcadoEm) {
      const match = String(t.marcadoEm).match(/^(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})$/);
      if (match) {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mesIdx = Number(match[2]) - 1;
        const dia = Number(match[1]);
        const hora = Number(match[3]);
        const min = Number(match[4]);
        let candidato = new Date(ano, mesIdx, dia, hora, min, 0).getTime();
        if (candidato > Date.now() + 86400000 * 7) {
          candidato = new Date(ano - 1, mesIdx, dia, hora, min, 0).getTime();
        }
        if (candidato > maiorMs) maiorMs = candidato;
      }
    }
  });

  return maiorMs || Date.now();
}

function getInfoEsfriando(cliente) {
  if (['Pós-Venda', 'Sem Interesse'].includes(cliente.status)) {
    return { esfriando: false, horas: 0, rotulo: '' };
  }

  const ultimaMs = obterUltimaMovimentacaoMs(cliente);
  const diffHoras = Math.max(0, Math.floor((Date.now() - ultimaMs) / (1000 * 60 * 60)));

  if (diffHoras < 24) {
    return { esfriando: false, horas: diffHoras, rotulo: '' };
  }

  const dias = Math.floor(diffHoras / 24);
  const rotulo = dias >= 2 ? `Parado há ${dias}d` : `Parado há ${diffHoras}h`;
  return { esfriando: true, horas: diffHoras, rotulo };
}

async function carregarClientes() {
  atualizarBadgeEpoca();
  setConexaoStatus('• Sincronizando...', 'text-[#9aa5b8]');

  const { data, error } = await sb
    .from('clientes')
    .select('*')
    .order('criado_em', { ascending: false });

  if (error) {
    console.error('Erro ao carregar clientes:', error);
    setConexaoStatus('• Erro de conexão', 'text-rose-400');
    clientes = [];
  } else {
    setConexaoStatus('• Online', 'text-emerald-400');
    clientes = (data || [])
      .filter(c => c.status !== 'Sem Resposta')
      .map(c => ({ ...c, tentativas: normalizarTentativas(c.tentativas) }));
  }

  renderizar();
}

function setView(view) {
  viewAtual = view;
  const isCol = view === 'colunas';
  document.getElementById('viewColunas').classList.toggle('hidden', !isCol);
  document.getElementById('viewColunas').classList.toggle('flex', isCol);
  document.getElementById('viewLista').classList.toggle('hidden', isCol);

  document.getElementById('btnColunas').classList.toggle('active', isCol);
  document.getElementById('btnLista').classList.toggle('active', !isCol);

  renderizar();
}

function mascaraTelefone(input) {
  let v = input.value.replace(/\D/g, '');
  v = v.replace(/^(\d{2})(\d)/, '($1) $2');
  v = v.replace(/(\d)(\d{4})$/, '$1-$2');
  input.value = v;
}

function formatarTelefoneExibicao(tel) {
  const nums = String(tel || '').replace(/\D/g, '').slice(0, 11);
  if (!nums) return '';
  return nums
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d)(\d{4})$/, '$1-$2');
}

function limparNumero(tel) {
  const nums = (tel || '').replace(/\D/g, '');
  return nums.startsWith('55') ? nums : '55' + nums;
}

function agoraFormatado() {
  const d = new Date();
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' +
         d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function getFiltrados() {
  const termo = document.getElementById('campoBusca').value.toLowerCase().trim();
  return clientes.filter(c => {
    const bateBusca =
      !termo ||
      c.nome.toLowerCase().includes(termo) ||
      (c.whatsapp || '').toLowerCase().includes(termo) ||
      (c.email || '').toLowerCase().includes(termo) ||
      (c.cnpj || '').toLowerCase().includes(termo) ||
      (c.observacoes || '').toLowerCase().includes(termo) ||
      (c.status || '').toLowerCase().includes(termo);

    if (!bateBusca) return false;
    return typeof passaNosFiltros === 'function' ? passaNosFiltros(c) : true;
  });
}

// === IMPORTAÇÃO EM LOTE (COLAR LISTA / CSV) ===
function abrirModalImportar() {
  document.getElementById('textoImportacao').value = '';
  document.getElementById('arquivoCsvImport').value = '';
  atualizarResumoImportacao();
  const modal = document.getElementById('modalImportar');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.getElementById('textoImportacao').focus();
}

function fecharModalImportar() {
  const modal = document.getElementById('modalImportar');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function lerArquivoCsvImport(event) {
  const arquivo = event.target.files?.[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = (e) => {
    const conteudo = String(e.target?.result || '');
    document.getElementById('textoImportacao').value = conteudo.trim();
    atualizarResumoImportacao();
  };
  leitor.readAsText(arquivo, 'UTF-8');
}

function interpretarListaImportacao(textoBruto) {
  const linhas = String(textoBruto || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  const existentesSet = new Set(
    clientes.map(c => limparNumero(c.whatsapp)).filter(Boolean)
  );
  const loteSet = new Set();

  const validos = [];
  let duplicados = 0;
  let invalidos = 0;

  linhas.forEach((linha, idx) => {
    const partes = linha.includes(';')
      ? linha.split(';')
      : linha.includes('\t')
        ? linha.split('\t')
        : linha.split(',');

    const nomeRaw = (partes[0] || '').replace(/^["']|["']$/g, '').trim();
    const zapRaw = (partes[1] || '').replace(/^["']|["']$/g, '').trim();

    if (idx === 0 && /nome/i.test(nomeRaw) && /(whats|zap|fone|telefone|celular)/i.test(zapRaw)) {
      return;
    }

    const digitosZap = zapRaw.replace(/\D/g, '');
    if (!nomeRaw || digitosZap.length < 10) {
      invalidos += 1;
      return;
    }

    const chaveZap = limparNumero(digitosZap);
    if (existentesSet.has(chaveZap) || loteSet.has(chaveZap)) {
      duplicados += 1;
      return;
    }

    loteSet.add(chaveZap);
    validos.push({
      nome: nomeRaw,
      whatsapp: formatarTelefoneExibicao(digitosZap),
      status: 'Leads',
      tentativas: []
    });
  });

  return { validos, duplicados, invalidos };
}

function atualizarResumoImportacao() {
  const texto = document.getElementById('textoImportacao').value;
  const resumoEl = document.getElementById('resumoImportacao');

  if (!texto.trim()) {
    resumoEl.textContent = 'Cole uma lista ou envie um .CSV para conferir quantos leads serão importados.';
    return;
  }

  const { validos, duplicados, invalidos } = interpretarListaImportacao(texto);
  resumoEl.innerHTML =
    `<strong class="text-emerald-400">${validos.length}</strong> prontos para importar` +
    ` • <strong class="text-amber-300">${duplicados}</strong> duplicados ignorados` +
    ` • <strong class="text-rose-400">${invalidos}</strong> inválidos/incompletos`;
}

async function confirmarImportacaoLote() {
  const texto = document.getElementById('textoImportacao').value;
  const { validos, duplicados } = interpretarListaImportacao(texto);

  if (validos.length === 0) {
    alert('Nenhum lead válido novo encontrado para importar.');
    return;
  }

  const btn = document.getElementById('btnConfirmarImportacao');
  btn.disabled = true;
  btn.textContent = 'Importando...';

  const { data, error } = await sb
    .from('clientes')
    .insert(validos)
    .select();

  btn.disabled = false;
  btn.textContent = 'Importar para Leads';

  if (error) {
    console.error('Erro ao importar leads em lote:', error);
    alert('Erro ao salvar os leads no Supabase. Veja o console.');
    return;
  }

  const inseridos = (data && data.length > 0 ? data : validos).map(c => ({
    ...c,
    status: c.status || 'Leads',
    tentativas: normalizarTentativas(c.tentativas)
  }));

  clientes = [...inseridos.reverse(), ...clientes];
  renderizar();
  fecharModalImportar();

  alert(`${inseridos.length} lead(s) importado(s) para Leads${duplicados > 0 ? ` (${duplicados} duplicado(s) ignorado(s))` : ''}.`);
}

function abrirZapComMensagem(clienteId, tentativaIdx = null) {
  const cliente = clientes.find(c => c.id === clienteId);
  if (!cliente) return;

  const tentativas = normalizarTentativas(cliente.tentativas);
  const proxima = tentativaIdx || Math.min(10, tentativas.length + 1);
  const slot = SLOTS_TENTATIVAS.find(s => s.idx === proxima) || SLOTS_TENTATIVAS[0];

  document.getElementById('zapTitulo').textContent = `${cliente.nome} — Tentativa #${slot.idx} (${slot.hora})`;
  document.getElementById('zapSubtitulo').textContent = `${cliente.whatsapp} • Mensagem consultiva`;
  document.getElementById('zapTexto').value = gerarMensagemPersonalizada(cliente, slot.idx, new Date());

  document.getElementById('btnSoMarcarZap').onclick = async () => {
    await marcarTentativa(cliente.id, slot.idx, true);
    fecharModalZap();
  };

  document.getElementById('btnAbrirZapAgora').onclick = async () => {
    const textoFinal = document.getElementById('zapTexto').value;
    const url = `https://wa.me/${limparNumero(cliente.whatsapp)}?text=${encodeURIComponent(textoFinal)}`;
    window.open(url, '_blank');
    await marcarTentativa(cliente.id, slot.idx, true);
    fecharModalZap();
  };

  const modal = document.getElementById('modalZap');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function fecharModalZap() {
  const modal = document.getElementById('modalZap');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function marcarTentativa(clienteId, idx, forcarMarcar = false) {
  const cliente = clientes.find(c => c.id === clienteId);
  if (!cliente) return;

  const tentativasAnteriores = normalizarTentativas(cliente.tentativas);
  const tinhaTentativaAntes = tentativasAnteriores.length > 0;

  let lista = [...tentativasAnteriores];
  const pos = lista.findIndex(t => t.idx === idx);
  let marcouAgora = false;

  if (pos !== -1 && !forcarMarcar) {
    lista.splice(pos, 1);
  } else if (pos === -1) {
    lista.push({ idx, marcadoEm: agoraFormatado() });
    marcouAgora = true;
  } else {
    lista[pos] = { idx, marcadoEm: agoraFormatado() };
    marcouAgora = true;
  }

  let novoStatus = cliente.status;
  if (marcouAgora && !tinhaTentativaAntes && cliente.status === 'Leads') {
    novoStatus = 'Contato';
    cliente.status = novoStatus;
  }

  cliente.tentativas = lista;
  renderizar();

  const payload = { tentativas: lista };
  if (novoStatus !== undefined && payload.status === undefined && cliente.status === 'Contato' && !tinhaTentativaAntes) {
    payload.status = 'Contato';
  }

  const { error } = await sb
    .from('clientes')
    .update(payload)
    .eq('id', clienteId);

  if (error) console.error('Erro ao salvar tentativa:', error);
}

function renderBoxTentativasCompacto(c) {
  const tentativas = normalizarTentativas(c.tentativas);
  const total = tentativas.length;

  const caixinhas = SLOTS_TENTATIVAS.map(slot => {
    const marcada = tentativas.find(t => t.idx === slot.idx);
    const titulo = marcada
      ? `Tentativa ${slot.idx} (${slot.hora}) • Registrada em ${marcada.marcadoEm}`
      : `Tentativa ${slot.idx} (${slot.hora}) • Abrir mensagem do dia`;

    return `
      <button
        type="button"
        onclick="event.stopPropagation(); abrirZapComMensagem('${c.id}', ${slot.idx})"
        title="${titulo}"
        class="tentativa-btn h-6 flex items-center justify-center leading-none ${
          marcada ? 'tentativa-feita' : 'tentativa-pendente'
        }"
      >
        <span>${slot.hora.replace(':00', 'h')}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="mt-2.5 pt-2 border-t border-[#232a3b]">
      <div class="flex items-center justify-between text-[11px] mb-1.5">
        <span class="text-[#9aa5b8]">Tentativas Zap</span>
        <span class="font-medium ${total >= 10 ? 'text-rose-400' : total > 0 ? 'text-emerald-400' : 'text-[#687387]'}">${total}/10</span>
      </div>
      <div class="grid grid-cols-5 gap-1">
        ${caixinhas}
      </div>
    </div>
  `;
}

function renderizar() {
  if (typeof renderizarBarraFiltros === 'function') {
    renderizarBarraFiltros();
  }

  const filtrados = getFiltrados();
  document.getElementById('contadorTotal').textContent = filtrados.length;

  const isCol = viewAtual === 'colunas';
  document.getElementById('viewColunas').classList.toggle('hidden', !isCol);
  document.getElementById('viewColunas').classList.toggle('flex', isCol);
  document.getElementById('viewLista').classList.toggle('hidden', isCol);
  document.getElementById('btnColunas').classList.toggle('active', isCol);
  document.getElementById('btnLista').classList.toggle('active', !isCol);

  if (isCol) {
    renderizarColunas(filtrados);
  } else {
    renderizarLista(filtrados);
  }
}

function renderizarColunas(lista) {
  const container = document.getElementById('viewColunas');
  container.innerHTML = '';

  const colunasVisiveis = (typeof filtroEtapaAtual !== 'undefined' && filtroEtapaAtual)
    ? [filtroEtapaAtual]
    : STATUS_COLUNAS;

  colunasVisiveis.forEach(status => {
    const cards = lista.filter(c => c.status === status);
    const badgeStyle = CORES_STATUS[status] || 'border-[#232a3b] text-[#9aa5b8] bg-[#171c28]';

    const col = document.createElement('div');
    col.className = 'kanban-coluna w-72 shrink-0 rounded-xl flex flex-col max-h-[78vh] transition-colors';
    col.ondragover = (e) => {
      e.preventDefault();
      col.classList.add('coluna-drop-ativa');
    };
    col.ondragleave = () => col.classList.remove('coluna-drop-ativa');
    col.ondrop = async (e) => {
      e.preventDefault();
      col.classList.remove('coluna-drop-ativa');
      if (draggedId) {
        await mudarStatusCliente(draggedId, status);
        draggedId = null;
      }
    };

    col.innerHTML = `
      <div class="px-3.5 py-2.5 border-b border-[#232a3b] flex items-center justify-between gap-2">
        <span class="text-xs font-medium px-2.5 py-0.5 rounded-md border ${badgeStyle}">${status}</span>
        <span class="text-xs font-medium text-[#9aa5b8] bg-[#0e121a] px-2 py-0.5 rounded-md border border-[#232a3b]">${cards.length}</span>
      </div>
      <div class="p-2.5 space-y-2 overflow-y-auto flex-1 custom-scroll">
        ${cards.length === 0
          ? `<div class="text-center py-8 text-xs text-[#687387]">Nenhum lead nesta etapa</div>`
          : cards.map(c => cardHtml(c)).join('')
        }
      </div>
    `;
    container.appendChild(col);
  });
}

function cardHtml(c) {
  const esfrio = getInfoEsfriando(c);
  const temCnpj = Boolean(c.cnpj);
  const infoCnpjTexto = c.cnpj
    ? `${formatarCnpj(c.cnpj)}${c.cnpj_abertura ? ` • ${c.cnpj_abertura}` : ''}`
    : '';
  const notaTexto = String(c.observacoes || '').trim();

  return `
    <div
      draggable="true"
      ondragstart="draggedId = '${c.id}'"
      class="kanban-card ${esfrio.esfriando ? 'card-esfriando' : ''} rounded-lg p-3 transition cursor-grab active:cursor-grabbing"
    >
      <div class="flex items-start justify-between gap-1.5">
        <div class="min-w-0 flex-1">
          <button onclick="abrirModal('${c.id}')" class="font-medium text-sm text-[#e6ebf2] hover:text-emerald-400 text-left truncate block w-full cursor-pointer transition">
            ${escapeHtml(c.nome)}
          </button>
          ${esfrio.esfriando ? `
            <span class="badge-esfriando mt-1" title="Sem movimentação há ${esfrio.horas}h">
              <i class="fa-solid fa-snowflake text-[9px]"></i>
              <span>${escapeHtml(esfrio.rotulo)}</span>
            </span>
          ` : ''}
        </div>
        <div class="flex items-center gap-0.5 shrink-0">
          <button onclick="abrirModalAnotacoes('${c.id}')" class="${notaTexto ? 'text-emerald-400' : 'text-[#687387] hover:text-emerald-400'} text-xs p-1 cursor-pointer transition" title="${notaTexto ? 'Ver / editar anotações' : 'Adicionar anotação'}">
            <i class="fa-regular fa-note-sticky"></i>
          </button>
          <button onclick="excluirCliente('${c.id}')" class="text-[#687387] hover:text-rose-400 text-xs p-1 cursor-pointer transition" title="Excluir">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>

      <div class="mt-1.5 space-y-1 text-xs text-[#9aa5b8]">
        <button type="button" onclick="abrirZapComMensagem('${c.id}')" class="flex items-center gap-1.5 hover:text-emerald-400 transition cursor-pointer text-left">
          <i class="fa-brands fa-whatsapp text-emerald-400/90"></i>
          <span class="text-[#cbd5e1]">${escapeHtml(c.whatsapp)}</span>
        </button>
        ${temCnpj ? `
          <div class="pt-0.5">
            <span class="badge-cnpj-card truncate max-w-full" title="${escapeHtml(infoCnpjTexto)}">
              <i class="fa-solid fa-building text-[9px] text-sky-400"></i>
              <span class="truncate">${escapeHtml(infoCnpjTexto)}</span>
            </span>
          </div>
        ` : ''}
        ${notaTexto ? `
          <div onclick="abrirModalAnotacoes('${c.id}')" class="nota-card-box mt-1.5 cursor-pointer" title="${escapeHtml(notaTexto)}">
            ${escapeHtml(notaTexto)}
          </div>
        ` : ''}
      </div>

      ${renderBoxTentativasCompacto(c)}
    </div>
  `;
}

function renderizarLista(lista) {
  const tbody = document.getElementById('tbodyLista');
  const vazio = document.getElementById('vazioLista');
  tbody.innerHTML = '';

  if (lista.length === 0) {
    vazio.classList.remove('hidden');
    return;
  }
  vazio.classList.add('hidden');

  lista.forEach(c => {
    const tentativas = normalizarTentativas(c.tentativas);
    const esfrio = getInfoEsfriando(c);
    const notaTexto = String(c.observacoes || '').trim();

    const caixinhasLinha = SLOTS_TENTATIVAS.map(slot => {
      const marcada = tentativas.find(t => t.idx === slot.idx);
      const titulo = marcada
        ? `Tentativa ${slot.idx} (${slot.hora}) • Registrada em ${marcada.marcadoEm}`
        : `Tentativa ${slot.idx} (${slot.hora})`;
      return `
        <button
          type="button"
          onclick="abrirZapComMensagem('${c.id}', ${slot.idx})"
          title="${titulo}"
          class="tentativa-btn px-1.5 py-1 ${
            marcada ? 'tentativa-feita' : 'tentativa-pendente'
          }"
        >
          ${slot.hora.replace(':00', 'h')}
        </button>
      `;
    }).join('');

    const cnpjColuna = c.cnpj
      ? `<div class="text-xs text-[#cbd5e1]">${escapeHtml(formatarCnpj(c.cnpj))}</div>
         ${c.cnpj_abertura ? `<div class="text-[11px] text-[#9aa5b8]">${escapeHtml(c.cnpj_abertura)}</div>` : ''}`
      : '<span class="text-[#687387]">—</span>';

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-[#171c28]/80 transition';
    tr.innerHTML = `
      <td class="py-3 px-4 font-medium text-[#e6ebf2]">
        <div class="flex items-center gap-2 flex-wrap">
          <button onclick="abrirModal('${c.id}')" class="hover:text-emerald-400 transition cursor-pointer text-left">
            ${escapeHtml(c.nome)}
          </button>
          ${esfrio.esfriando ? `
            <span class="badge-esfriando" title="Sem movimentação há ${esfrio.horas}h">
              <i class="fa-solid fa-snowflake text-[9px]"></i>
              <span>${escapeHtml(esfrio.rotulo)}</span>
            </span>
          ` : ''}
        </div>
        ${notaTexto ? `
          <div onclick="abrirModalAnotacoes('${c.id}')" class="nota-card-box mt-1.5 max-w-[260px] font-normal cursor-pointer" title="${escapeHtml(notaTexto)}">
            ${escapeHtml(notaTexto)}
          </div>
        ` : ''}
      </td>
      <td class="py-3 px-4 whitespace-nowrap">
        <button type="button" onclick="abrirZapComMensagem('${c.id}')" class="inline-flex items-center gap-1.5 text-[#cbd5e1] hover:text-emerald-400 cursor-pointer transition">
          <i class="fa-brands fa-whatsapp text-emerald-400/90"></i>
          ${escapeHtml(c.whatsapp)}
        </button>
      </td>
      <td class="py-3 px-4 whitespace-nowrap">${cnpjColuna}</td>
      <td class="py-3 px-4">
        <div class="flex items-center gap-1 flex-wrap">
          ${caixinhasLinha}
          <span class="ml-1.5 text-xs font-medium text-emerald-400">${tentativas.length}/10</span>
        </div>
      </td>
      <td class="py-3 px-4">
        <select
          onchange="mudarStatusCliente('${c.id}', this.value)"
          class="bg-[#0e121a] border border-[#232a3b] rounded-lg px-2.5 py-1 text-xs text-[#e6ebf2] focus:outline-none focus:border-emerald-500/60 cursor-pointer"
        >
          ${STATUS_COLUNAS.map(st => `<option value="${st}" ${st === c.status ? 'selected' : ''}>${st}</option>`).join('')}
          <option value="Sem Resposta">Sem Resposta (apagar)</option>
        </select>
      </td>
      <td class="py-3 px-4 text-right whitespace-nowrap">
        <button onclick="abrirModalAnotacoes('${c.id}')" class="p-1.5 ${notaTexto ? 'text-emerald-400' : 'text-[#9aa5b8] hover:text-emerald-400'} hover:bg-[#1c2231] rounded-lg cursor-pointer transition" title="${notaTexto ? 'Ver / editar anotações' : 'Adicionar anotação'}">
          <i class="fa-regular fa-note-sticky text-xs"></i>
        </button>
        <button onclick="abrirModal('${c.id}')" class="p-1.5 text-[#9aa5b8] hover:text-[#e6ebf2] hover:bg-[#1c2231] rounded-lg cursor-pointer transition" title="Editar">
          <i class="fa-solid fa-pen text-xs"></i>
        </button>
        <button onclick="excluirCliente('${c.id}')" class="p-1.5 text-[#9aa5b8] hover:text-rose-400 hover:bg-[#1c2231] rounded-lg cursor-pointer transition" title="Excluir">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderModalTentativas() {
  const grid = document.getElementById('modalGradeTentativas');
  document.getElementById('modalContadorTentativas').textContent = `${modalTentativasTemp.length}/10`;

  grid.innerHTML = SLOTS_TENTATIVAS.map(slot => {
    const marcada = modalTentativasTemp.find(t => t.idx === slot.idx);
    return `
      <button
        type="button"
        onclick="toggleTentativaModal(${slot.idx})"
        class="p-2 rounded-lg border text-left transition cursor-pointer flex flex-col justify-between ${
          marcada
            ? 'bg-emerald-500/15 border-emerald-500/45 text-[#6ee7b7]'
            : 'bg-[#171c28] border-[#232a3b] text-[#9aa5b8] hover:border-[#313b52]'
        }"
      >
        <div class="flex items-center justify-between w-full">
          <span class="text-[11px] font-semibold">#${slot.idx}</span>
          <i class="fa-solid ${marcada ? 'fa-square-check text-emerald-400' : 'fa-regular fa-square text-[#687387]'} text-xs"></i>
        </div>
        <span class="text-xs font-semibold mt-1 text-[#e6ebf2]">${slot.hora}</span>
        <span class="text-[9px] text-[#9aa5b8] mt-0.5 truncate">${marcada ? marcada.marcadoEm : 'Pendente'}</span>
      </button>
    `;
  }).join('');
}

function toggleTentativaModal(idx) {
  const pos = modalTentativasTemp.findIndex(t => t.idx === idx);
  if (pos !== -1) {
    modalTentativasTemp.splice(pos, 1);
  } else {
    modalTentativasTemp.push({ idx, marcadoEm: agoraFormatado() });
  }
  renderModalTentativas();
}

async function mudarStatusCliente(id, novoStatus) {
  if (novoStatus === 'Sem Resposta') {
    clientes = clientes.filter(c => c.id !== id);
    renderizar();
    const { error } = await sb.from('clientes').delete().eq('id', id);
    if (error) console.error('Erro ao apagar Sem Resposta:', error);
    return;
  }

  const idx = clientes.findIndex(c => c.id === id);
  if (idx !== -1) {
    clientes[idx].status = novoStatus;
  }
  renderizar();

  const { error } = await sb.from('clientes').update({ status: novoStatus }).eq('id', id);
  if (error) console.error('Erro ao atualizar status:', error);
}

function abrirModal(id = null) {
  document.getElementById('formCliente').reset();
  document.getElementById('clienteId').value = '';
  document.getElementById('cnpjAberturaSalvo').value = '';
  document.getElementById('cnpjTipoSalvo').value = '';
  document.getElementById('status').value = 'Leads';
  document.getElementById('modalTitulo').textContent = 'Novo Cliente';
  modalTentativasTemp = [];
  esconderBoxDiagnosticoCnpj();

  if (id) {
    const c = clientes.find(item => item.id === id);
    if (c) {
      document.getElementById('modalTitulo').textContent = 'Ficha do Cliente';
      document.getElementById('clienteId').value = c.id;
      document.getElementById('nome').value = c.nome;
      document.getElementById('whatsapp').value = c.whatsapp;
      document.getElementById('cnpj').value = c.cnpj ? formatarCnpj(c.cnpj) : '';
      document.getElementById('cnpjAberturaSalvo').value = c.cnpj_abertura || '';
      document.getElementById('cnpjTipoSalvo').value = c.cnpj_tipo || '';
      document.getElementById('status').value = c.status || 'Leads';
      modalTentativasTemp = [...normalizarTentativas(c.tentativas)];

      if (c.cnpj) {
        if (c.cnpj_abertura) {
          renderBoxDiagnosticoCnpj(
            'cnpj-diagnostico-ok',
            `<div><i class="fa-solid fa-building mr-1.5"></i><strong>${escapeHtml(c.cnpj_tipo || 'CNPJ')}:</strong> aberto há ${escapeHtml(c.cnpj_abertura)}.</div>`
          );
        } else {
          validarCnpjDaFicha();
        }
      }
    }
  }

  renderModalTentativas();

  const modal = document.getElementById('modalCliente');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.getElementById('nome').focus();
}

function fecharModal() {
  const modal = document.getElementById('modalCliente');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function salvarCliente(e) {
  e.preventDefault();
  const id = document.getElementById('clienteId').value;
  const nome = document.getElementById('nome').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const cnpjLimpo = limparCnpj(document.getElementById('cnpj').value);
  const cnpjFormatado = cnpjLimpo ? formatarCnpj(cnpjLimpo) : '';
  const cnpjAbertura = document.getElementById('cnpjAberturaSalvo').value.trim();
  const cnpjTipo = document.getElementById('cnpjTipoSalvo').value.trim();
  const status = document.getElementById('status').value;
  const tentativas = [...modalTentativasTemp];

  if (cnpjLimpo && !cnpjValidoDigitos(cnpjLimpo)) {
    renderBoxDiagnosticoCnpj(
      'cnpj-diagnostico-erro',
      `<div><i class="fa-solid fa-circle-xmark mr-1.5"></i><strong>CNPJ inválido:</strong> corrija ou apague o campo antes de salvar.</div>`
    );
    return;
  }

  const numeroLimpo = limparNumero(whatsapp);
  const duplicado = clientes.find(c => c.id !== id && limparNumero(c.whatsapp) === numeroLimpo);

  if (duplicado) {
    alert(`Este WhatsApp já está cadastrado para "${duplicado.nome}" (${duplicado.status}). Abrindo a ficha existente.`);
    abrirModal(duplicado.id);
    return;
  }

  if (status === 'Sem Resposta') {
    if (id) {
      clientes = clientes.filter(c => c.id !== id);
      await sb.from('clientes').delete().eq('id', id);
    }
    renderizar();
    fecharModal();
    return;
  }

  const dadosPayload = {
    nome,
    whatsapp,
    cnpj: cnpjFormatado,
    cnpj_abertura: cnpjAbertura,
    cnpj_tipo: cnpjTipo,
    status,
    tentativas
  };

  if (id) {
    const idx = clientes.findIndex(c => c.id === id);
    if (idx !== -1) {
      clientes[idx] = { ...clientes[idx], ...dadosPayload };
    }
    const { error } = await sb
      .from('clientes')
      .update(dadosPayload)
      .eq('id', id);
    if (error) console.error('Erro ao atualizar cliente:', error);
  } else {
    const { data, error } = await sb
      .from('clientes')
      .insert([dadosPayload])
      .select()
      .single();

    if (error) {
      console.error('Erro ao inserir cliente:', error);
    } else if (data) {
      clientes.unshift({ ...data, tentativas: normalizarTentativas(data.tentativas) });
    }
  }

  renderizar();
  fecharModal();
}

async function excluirCliente(id) {
  if (!confirm('Excluir este cliente?')) return;
  clientes = clientes.filter(c => c.id !== id);
  renderizar();
  const { error } = await sb.from('clientes').delete().eq('id', id);
  if (error) console.error('Erro ao excluir cliente:', error);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    fecharModal();
    fecharModalZap();
    fecharModalImportar();
  }
});

carregarClientes();