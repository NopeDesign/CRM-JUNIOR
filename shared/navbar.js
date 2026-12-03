const CRM_MODULOS = [
  {
    id: 'painel-clientes',
    titulo: 'Painel',
    tituloMobile: 'Painel',
    icone: 'fa-solid fa-table-columns',
    href: '../painel-clientes/'
  },
  {
    id: 'agenda-retornos',
    titulo: 'Follow-up',
    tituloMobile: 'Follow-up',
    icone: 'fa-solid fa-clock',
    href: '../agenda-retornos/'
  },
  {
    id: 'consulta-cnpj',
    titulo: 'CNPJ',
    tituloMobile: 'CNPJ',
    icone: 'fa-solid fa-building-shield',
    href: '../consulta-cnpj/'
  }
];

function detectarModuloAtivo() {
  const path = window.location.pathname.toLowerCase();
  const encontrado = CRM_MODULOS.find(m => path.includes(`/${m.id}`));
  return encontrado ? encontrado.id : 'painel-clientes';
}

function renderizarNavegacaoCrm() {
  const ativoId = detectarModuloAtivo();

  // 1. Desktop: injeta ou substitui a nav no topo
  const slotDesktop = document.getElementById('crmNavDesktop');
  if (slotDesktop) {
    slotDesktop.innerHTML = `
      <nav class="hidden md:flex items-center gap-1.5" aria-label="Navegação principal">
        ${CRM_MODULOS.map(m => `
          <a href="${m.href}" class="crm-nav-link ${m.id === ativoId ? 'ativo' : ''}">
            <i class="${m.icone}"></i>
            <span>${m.titulo}</span>
          </a>
        `).join('')}
      </nav>
    `;
  }

  // 2. Mobile: barra inferior fixa para uso com o polegar
  if (!document.getElementById('crmBottomNav')) {
    const bottomNav = document.createElement('nav');
    bottomNav.id = 'crmBottomNav';
    bottomNav.className = 'crm-bottom-nav md:hidden';
    bottomNav.setAttribute('aria-label', 'Navegação mobile');

    bottomNav.innerHTML = CRM_MODULOS.map(m => `
      <a href="${m.href}" class="crm-bottom-item ${m.id === ativoId ? 'ativo' : ''}">
        <i class="${m.icone}"></i>
        <span>${m.tituloMobile}</span>
      </a>
    `).join('');

    document.body.appendChild(bottomNav);
    document.body.classList.add('com-bottom-nav');
  }
}

document.addEventListener('DOMContentLoaded', renderizarNavegacaoCrm);