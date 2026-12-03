10 MELHORIAS PRÁTICAS PARA O PAINEL DE CLIENTES (CRM - PLANOS DE SAÚDE)

========================================================================


5. Mensagens Personalizadas por Etapa do Funil (não só por Tentativa)

   - Problema: Hoje gerarMensagemPersonalizada() usa o mesmo roteiro de prospecção fria mesmo se o cliente já estiver em Documentos ou Pós-Venda.

   - Melhoria: Criar um dicionário por status no config.js — por exemplo, mensagens de cobrança gentil de RG/CPF/CNPJ quando estiver em Documentos e mensagem de boas-vindas/carteirinha quando estiver em Pós-Venda.



6. Assinatura do Consultor Configurável

   - Problema: As mensagens terminam sem o seu nome/identificação profissional.

   - Melhoria: Adicionar uma constante CONSULTOR_ASSINATURA no config.js (ou salva no localStorage) para anexar automaticamente na primeira abordagem (ex.: "Aqui é o Ricardo, especialista em planos de saúde...").



7. Ação de "10/10 Tentativas Concluídas"

   - Problema: Quando o cliente chega em 10/10 tentativas sem resposta, o contador fica destacado, mas você ainda precisa abrir o <select> e escolher Sem Resposta manualmente.

   - Melhoria: Ao marcar a 10ª tentativa, exibir um botão rápido no card ("Encerrar s/ resposta") ou perguntar se deseja limpar o lead da base na hora.


10. Sincronização em Tempo Real (Supabase Realtime) + Toast de Feedback

    - Problema: Hoje, se você editar um cliente no celular e estiver com o painel aberto no PC, precisa dar F5 para atualizar, e o confirm() nativo ao excluir quebra o visual do sistema.

    - Melhoria: Assinar o canal .channel('clientes-changes') do Supabase para atualizar os cards ao vivo sem recarregar a página, e trocar o confirm() nativo por um aviso visual (toast) no canto da tela com opção de desfazer.


--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

10 MELHORIAS SUGERIDAS PARA SHARED/CONFIG.JS E SHARED/GLOBAL.CSS

========================================================================



1. Assinatura e Dados do Consultor no config.js

   - Problema: Hoje não existe um lugar central no config.js com o seu nome ou assinatura profissional, obrigando a deixar textos genéricos ou mexer na lógica do sistema.

   - Melhoria: Criar um objeto de perfil do consultor (nome, empresa/corretora, assinatura padrão) para ser puxado automaticamente nas abordagens iniciais.



2. Mensagens por Etapa do Funil no config.js

   - Problema: Atualmente o config.js possui apenas MENSAGENS_TENTATIVAS (voltadas para prospecção fria de 1 a 10), sem textos prontos para etapas avançadas como Documentos, Interessado ou Pós-Venda.

   - Melhoria: Adicionar um dicionário MENSAGENS_POR_STATUS no config.js para padronizar cobranças gentis de documentação, envio de proposta e acompanhamento pós-venda.



3. Datas Comemorativas Centralizadas no config.js

   - Problema: As datas e ganchos comemorativos (Final de Ano, Carnaval, Black Friday) ficaram presos na lógica da tela de clientes, dificultando o reaproveitamento em outros módulos.

   - Melhoria: Mover a lista de épocas comemorativas e seus respectivos ganchos comerciais para uma constante EPOCAS_COMEMORATIVAS dentro do config.js.



4. Chaves de Armazenamento Local Padronizadas no config.js

   - Problema: Quando o sistema crescer com novas pastas (financeiro, relatórios, etc.), cada módulo pode acabar criando nomes soltos no localStorage.

   - Melhoria: Centralizar um objeto STORAGE_KEYS no config.js para organizar preferências de visualização, filtros salvos e rascunhos de todo o CRM.




6. Botões Secundários e de Alerta no global.css

   - Problema: O global.css define apenas .btn-primario (#8E2638), deixando botões de ação secundária, cancelamento ou exclusão dependendo de classes repetidas no HTML.

   - Melhoria: Criar classes padrão .btn-secundario (usando o azul claro #A9D8E8) e .btn-perigo (usando o vinho #8E2638) no global.css para manter consistência visual em todas as pastas.



7. Padronização de Tipografia e Seleção de Texto no global.css

   - Problema: O body no global.css define apenas cor de fundo e texto, deixando a fonte e o destaque de seleção de texto no padrão genérico do navegador.

   - Melhoria: Definir a família tipográfica padrão do sistema e estilizar ::selection com fundo #8E2638 e texto #F5F0E8 para reforçar a identidade visual.



8. Classes Base para Cards, Badges e Tabelas no global.css

   - Problema: As cores de superfície (#FAF7F2) e borda (#DFD5C5) estão configuradas como variáveis, mas cada módulo precisa reescrever regras de card e tabela no seu próprio style.css.

   - Melhoria: Criar classes utilitárias globais (.card-base, .tabela-crm, .badge-info) no global.css para acelerar a criação das próximas pastas.



9. Animações Suaves de Transição no global.css

   - Problema: A abertura de modais, menus e notificações acontece de forma seca, sem transição visual.

   - Melhoria: Adicionar keyframes leves (fade-in e slide-up discreto) no global.css para dar acabamento mais fluido ao abrir janelas e alertas em qualquer tela.



10. Estilos de Foco Acessível e Estados Desabilitados no global.css

    - Problema: Botões em carregamento (ex.: salvando no Supabase) ou campos bloqueados não têm um estado visual padrão definido no global.css.

    - Melhoria: Criar regras globais para :disabled (opacidade reduzida e cursor not-allowed) e :focus-visible consistente com a paleta #8E2638 / #A9D8E8.

--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

10 IDEIAS GERAIS DE NOVAS PASTAS, ABAS E FUNÇÕES PARA O SISTEMA CRM

===================================================================



1. Aba / Pasta cotacoes-rapidas/ (Simulador e Tabela de Preços)

   - Função: Uma tela para consultar valores por faixa etária ANS (00-18, 19-23, 24-28, etc.), filtrar por operadora, coparticipação e rede hospitalar, e gerar um resumo formatado pronto para colar no WhatsApp do cliente.


3. Aba / Pasta comissoes-financeiro/ (Controle de Parcelas e Estorno)

   - Função: Uma pasta para cadastrar os planos fechados em Pós-Venda, acompanhando o pagamento da 1ª, 2ª e 3ª mensalidade para evitar estorno de comissão e calcular exatamente quanto você tem a receber no mês.



5. Aba / Pasta gestao-documentos/ (Checklist de Implantação)

   - Função: Uma tela vinculada à coluna Documentos com caixinhas de conferência por tipo de plano (RG/CPF, comprovante de residência, cartão do SUS, contrato social/CCMEI e declaração de saúde) para saber exatamente o que falta de cada cliente.



6. Aba / Pasta pos-venda-renovacao/ (Carteira Ativa e Aniversários)

   - Função: Um painel para acompanhar clientes já implantados, com aviso automático de aniversário de contrato (para oferecer redução de custo ou portabilidade antes do reajuste anual) e pedido de indicações.



7. Aba / Pasta campanhas-leads/ (Importador em Lote e Origem)

   - Função: Uma função para colar listas de leads ou importar planilhas (CSV/Excel) de uma só vez, marcando a origem de cada contato (Instagram, Indicação, Lista fria) para medir qual canal converte melhor.



8. Aba / Pasta relatorios-funil/ (Dashboard de Conversão)

   - Função: Uma tela com indicadores simples: taxa de resposta por horário (entre 10h e 18h), quantos leads avançam de Contato para Interessado e tempo médio até o fechamento.



9. Menu Lateral / Topbar Unificado no shared/

   - Função: Um componente compartilhado de navegação entre todas as pastas do sistema (Painel, Cotações, CNPJ, Comissões, Agenda), permitindo trocar de módulo com 1 clique sem precisar voltar na raiz.



10. Tela de Login e Perfis (index.html da raiz + Equipe)

    - Função: Ativar o login via Supabase Auth na raiz do projeto, permitindo criar acessos separados caso você coloque alguém para fazer pré-venda ou pós-venda com você no futuro.

10 MELHORIAS PARA AGENDA DE RETORNOS (AGENDA-RETORNOS/) E NAVBAR UNIFICADA

==========================================================================



1. Navbar Compartilhada em shared/ (Navegação entre Pastas do CRM)

   - Melhoria: Tirar os links fixos <nav> de dentro do agenda-retornos/index.html e criar um componente compartilhado na pasta shared/ (ex.: shared/navbar.js + estilos no global.css). Assim, toda nova pasta criada no CRM já recebe a mesma barra de navegação com o link ativo destacado automaticamente, sem precisar duplicar HTML em todas as telas.



2. Barra de Progresso Visual das 10 Tentativas em Cada Item da Fila

   - Melhoria: Adicionar uma mini barra de progresso discreta e o histórico compacto dos horários já marcados em cada item da fila, permitindo bater o olho e saber o quanto o lead já foi trabalhado sem precisar abrir o modal.



4. Destaque Visual de "Retorno Atrasado" vs. "Retorno Hoje"

   - Melhoria: Separar visualmente os retornos agendados para Hoje (azul/ciano suave) dos retornos Atrasados de dias anteriores (âmbar/rose), evitando que um compromisso vencido passe despercebido.



5. Indicador de Janela de Horário (10h às 18h) no Topo da Fila

   - Melhoria: Mostrar um selo visual indicando em tempo real se o horário atual está dentro da janela ideal de disparo (10h–18h) ou fora do horário comercial antes de iniciar os contatos.



6. Botão "Adiar / Pular por Hoje" na Fila do Dia

   - Melhoria: Criar uma ação rápida de 1 clique no item da fila para jogar o retorno para o dia seguinte quando o lead não puder ser abordado agora, mantendo a fila de hoje limpa.



7. Filtro por Etapa do Funil (Leads, Contato, Respondeu, Interessado, Documentos)

   - Melhoria: Adicionar um seletor de etapa ao lado da barra de busca para isolar facilmente, por exemplo, apenas leads parados há +24h nas etapas Respondeu ou Documentos.





20 MELHORIAS PRÁTICAS PARA A EXPERIÊNCIA MOBILE DO CRM INTEIRO

========================================================================



1. Menu Inferior Fixo (Bottom Navigation Bar) no Celular

   - Problema: No celular, os links do cabeçalho (Painel, Follow-up, CNPJ) ficam difíceis de alcançar com o polegar e ocupam espaço horizontal precioso.

   - Melhoria: Esconder a navegação do topo em telas menores que 768px (md:hidden) e fixar uma barra de navegação inferior com ícones grandes e rótulos curtos para alternar com 1 toque usando apenas o polegar.



2. Scroll Horizontal com "Snap" (Imã) nas Colunas do Kanban

   - Problema: Arrastar as 7 colunas do Kanban no celular deixa colunas cortadas no meio da tela, dificultando a leitura.

   - Melhoria: Aplicar `scroll-snap-type: x mandatory` no container das colunas e `scroll-snap-align: center` em cada coluna para que cada etapa encaixe perfeitamente na largura da tela ao deslizar o dedo.



3. Seletor de Etapa Rápido por Toque no Card (Substituindo o Drag-and-Drop no Mobile)

   - Problema: Arrastar e soltar (drag-and-drop) nativo do HTML5 não funciona bem em telas touch de celulares.

   - Melhoria: Exibir um botão discreto de "Mover etapa" no card mobile que abre um menu rápido na parte inferior (Bottom Sheet) para trocar o cliente de coluna com um único toque.



4. Modais em Formato "Bottom Sheet" (Gaveta Inferior)

   - Problema: Modais centralizados no meio da tela ficam apertados no celular e o teclado virtual frequentemente esconde os botões de "Salvar" e "Cancelar".

   - Melhoria: Em telas mobile, ancorar os modais (Novo Cliente, Prévia do WhatsApp e Data de Retorno) na base da tela (`items-end`) com bordas arredondadas no topo e rolagem interna confortável.



5. Botão Flutuante (FAB) para "Novo Cliente" no Canto Inferior Direito

   - Problema: O botão "+ Novo cliente" no topo exige esticar o dedo até a parte superior da tela.

   - Melhoria: Adicionar um botão circular flutuante no canto inferior direito (acima da barra de navegação) exclusivo para o mobile, agilizando o cadastro rápido de leads na rua.



6. Área de Toque Mínima de 44x44px nas Caixinhas de Tentativas (10h às 18h)

   - Problema: As 10 caixinhas de horário (`10h`, `10:50`, etc.) em grade de 5 colunas ficam muito pequenas para dedos maiores no celular, gerando cliques errados.

   - Melhoria: No mobile, aumentar a altura das caixinhas para pelo menos 40px–44px e ajustar o espaçamento (gap) para evitar toques acidentais nos horários vizinhos.



7. Teclado Numérico Automático (`inputmode="tel"` e `inputmode="numeric"`)

   - Problema: Ao tocar nos campos de WhatsApp ou CNPJ, alguns celulares abrem o teclado alfabético completo em vez do teclado numérico grande.

   - Melhoria: Garantir `inputmode="numeric"` no campo de CNPJ e `inputmode="tel"` no WhatsApp para abrir o teclado numérico gigante instantaneamente.



8. Prevenção de Zoom Automático do iOS/Safari nos Inputs

   - Problema: No iPhone, qualquer `<input>`, `<select>` ou `<textarea>` com `font-size` menor que `16px` faz a tela dar um zoom automático irritante ao digitar.

   - Melhoria: Definir `font-size: 16px` (`text-base`) para todos os inputs em telas mobile (`@media (max-width: 768px)`), mantendo a tela estável durante a digitação.



9. Visão Padrão Automática em "Lista" no Celular

   - Problema: Abrir 7 colunas horizontais numa tela de 360px de largura exige muito deslize lateral logo ao entrar no sistema.

   - Melhoria: Detectar telas pequenas na primeira carga (`window.innerWidth < 768`) e iniciar o `painel-clientes` automaticamente na visão de Lista (adaptada em cards verticais), deixando a troca para Colunas opcional.



10. Tabela Responsiva Transformada em Cards Empilhados no Mobile

    - Problema: A visão em Lista usa `<table>`, que exige rolagem horizontal constante no celular para ver e-mail, etapa e botões de ação.

    - Melhoria: No mobile, transformar cada `<tr>` da tabela em um bloco vertical limpo (estilo card compacto) para que todas as informações caibam na largura da tela sem scroll lateral.


12. Ações Rápidas de Deslizar (Swipe) na Fila da Agenda de Retornos

    - Problema: Na `agenda-retornos/`, clicar nos botões pequenos de "Data retorno" ou "Chamar" em listas longas exige precisão.

    - Melhoria: Permitir deslizar o card do cliente para a direita para abrir o WhatsApp direto ou para a esquerda para adiar o retorno para amanhã.



13. Cabeçalho Retrátil (Auto-Hide Header) ao Rolar para Baixo

    - Problema: A barra superior + barra de busca + cards de resumo ocupam quase metade da tela visível do celular antes mesmo de aparecer o primeiro cliente.

    - Melhoria: Recolher suavemente a sub-barra de busca/resumo ao rolar a lista para baixo e reexibi-la ao rolar para cima, liberando área útil de leitura.



14. Respeito às Áreas Seguras do Celular (`env(safe-area-inset-bottom)`)

    - Problema: Em iPhones sem botão físico e Androids com navegação por gestos, a barra inferior do navegador pode cobrir toasts ou botões no rodapé.

    - Melhoria: Aplicar `padding-bottom: env(safe-area-inset-bottom)` no rodapé, modais e toasts para garantir que nenhum botão fique escondido atrás da barra do sistema.



15. Toast de Feedback Reposicionado no Topo no Mobile

    - Problema: Um aviso toast no canto inferior direito (`bottom: 1.25rem`) fica oculto quando o teclado virtual do celular está aberto ou sobrepõe a barra de navegação inferior.

    - Melhoria: Em telas mobile, exibir o toast centralizado no topo da tela (`top: 1rem`), garantindo visibilidade total mesmo com o teclado aberto.



16. Cards de Resumo da Agenda em Carrossel Compacto (Horizontal)

    - Problema: Os 3 cards de resumo da `agenda-retornos/` empilhados verticalmente no celular empurram a fila de prioridades para baixo da dobra da tela.

    - Melhoria: Exibir os 3 indicadores em uma linha compacta com scroll horizontal suave no mobile, mantendo a fila de leads visível logo ao abrir a página.



17. Botão Direto de Ligação Telefônica ao Lado do WhatsApp

    - Problema: Quando o lead não responde no WhatsApp após várias tentativas no celular, você precisa copiar o número para ligar.

    - Melhoria: Adicionar um ícone discreto de telefone (`href="tel:..."`) nos cards e na fila da agenda para discar com 1 toque direto pelo aparelho.



18. Compartilhamento Nativo (`navigator.share`) no Resumo de CNPJ

    - Problema: O botão "Copiar resumo para WhatsApp" obriga a sair do navegador, abrir o WhatsApp, procurar a conversa e colar.

    - Melhoria: No mobile, usar a API nativa `navigator.share()` para abrir a folha de compartilhamento do Android/iOS e enviar o resumo do CNPJ direto para o contato ou grupo da equipe.



19. Indicador Visual de Carregamento (Skeleton / Spinner) nas Consultas

    - Problema: Em conexões 4G/5G instáveis na rua, o tempo de resposta do Supabase ou da BrasilAPI pode dar a sensação de que o botão travou.

    - Melhoria: Exibir esqueletos de carregamento (skeleton cards) na fila e um spinner claro dentro dos botões durante requisições de rede, bloqueando cliques duplos.

