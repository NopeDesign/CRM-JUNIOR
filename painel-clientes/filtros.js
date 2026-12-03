let filtroRapidoAtual = 'todos';
let filtroEtapaAtual = '';

function hojeDiaMesBr() {
  return new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit'
  });
}

function clienteSemTentativaHoje(c) {
  if (['Pós-Venda', 'Sem Interesse'].includes(c.status)) return false;
  const hoje = hojeDiaMesBr();
  const tentativas = Array.isArray(c.tentativas) ? c.tentativas : [];
  return !tentativas.some(t => String(t.marcadoEm || '').startsWith(hoje));
}

function setFiltroRapido(tipo) {
  if (tipo === 'todos') {
    filtroRapidoAtual = 'todos';
    filtroEtapaAtual = '';
  } else {
    filtroRapidoAtual = filtroRapidoAtual === tipo ? 'todos' : tipo;
  }
  renderizar();
}

function setFiltroEtapa(etapa) {
  filtroEtapaAtual = filtroEtapaAtual === etapa ? '' : etapa;
  renderizar();
}

function passaNosFiltros(c) {
  if (filtroRapidoAtual === 'sem_tentativa_hoje' && !clienteSemTentativaHoje(c)) {
    return false;
  }
  if (filtroRapidoAtual === 'com_email' && !String(c.email || '').trim()) {
    return false;
  }
  if (filtroRapidoAtual === 'com_cnpj' && !String(c.cnpj || '').trim()) {
    return false;
  }
  if (filtroEtapaAtual && c.status !== filtroEtapaAtual) {
    return false;
  }
  return true;
}

function renderizarBarraFiltros() {
  const container = document.getElementById('barraFiltrosRapidos');
  if (!container) return;

  const totalTodos = clientes.length;
  const totalSemHoje = clientes.filter(clienteSemTentativaHoje).length;
  const totalComEmail = clientes.filter(c => Boolean(String(c.email || '').trim())).length;
  const totalComCnpj = clientes.filter(c => Boolean(String(c.cnpj || '').trim())).length;

  const todosAtivo = filtroRapidoAtual === 'todos' && !filtroEtapaAtual;

  const chipsRapidos = [
    {
      id: 'todos',
      label: `Todos (${totalTodos})`,
      ativo: todosAtivo
    },
    {
      id: 'sem_tentativa_hoje',
      label: `Sem tentativa hoje (${totalSemHoje})`,
      icone: 'fa-regular fa-clock',
      ativo: filtroRapidoAtual === 'sem_tentativa_hoje'
    },
    {
      id: 'com_email',
      label: `Com e-mail (${totalComEmail})`,
      icone: 'fa-regular fa-envelope',
      ativo: filtroRapidoAtual === 'com_email'
    },
    {
      id: 'com_cnpj',
      label: `Com CNPJ (${totalComCnpj})`,
      icone: 'fa-solid fa-building',
      ativo: filtroRapidoAtual === 'com_cnpj'
    }
  ];

  const htmlRapidos = chipsRapidos.map(chip => `
    <button
      type="button"
      onclick="setFiltroRapido('${chip.id}')"
      class="filtro-chip-painel ${chip.ativo ? 'ativo' : ''}"
    >
      ${chip.icone ? `<i class="${chip.icone} text-[10px]"></i>` : ''}
      <span>${chip.label}</span>
    </button>
  `).join('');

  const htmlEtapas = STATUS_COLUNAS.map(st => {
    const qtd = clientes.filter(c => c.status === st).length;
    const ativo = filtroEtapaAtual === st;
    return `
      <button
        type="button"
        onclick="setFiltroEtapa('${st}')"
        class="filtro-chip-painel filtro-chip-etapa ${ativo ? 'ativo' : ''}"
      >
        <span>${st}</span>
        <span class="opacity-70">${qtd}</span>
      </button>
    `;
  }).join('');

  container.innerHTML = `
    ${htmlRapidos}
    <span class="filtro-divisor" aria-hidden="true"></span>
    ${htmlEtapas}
  `;
}