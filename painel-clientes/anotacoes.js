function abrirModalAnotacoes(clienteId) {
  const cliente = clientes.find(c => c.id === clienteId);
  if (!cliente) return;

  document.getElementById('notaClienteId').value = cliente.id;
  document.getElementById('notaTituloCliente').textContent = cliente.nome;
  document.getElementById('notaSubtituloCliente').textContent = `${cliente.whatsapp} • ${cliente.status}`;
  document.getElementById('notaTextoInput').value = cliente.observacoes || '';

  const modal = document.getElementById('modalAnotacoes');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.getElementById('notaTextoInput').focus();
}

function fecharModalAnotacoes() {
  const modal = document.getElementById('modalAnotacoes');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function salvarAnotacaoCliente(e) {
  e.preventDefault();
  const id = document.getElementById('notaClienteId').value;
  const observacoes = document.getElementById('notaTextoInput').value.trim();

  const idx = clientes.findIndex(c => c.id === id);
  if (idx === -1) return;

  clientes[idx].observacoes = observacoes;
  renderizar();
  fecharModalAnotacoes();

  const { error } = await sb
    .from('clientes')
    .update({ observacoes })
    .eq('id', id);

  if (error) console.error('Erro ao salvar anotação:', error);
}

async function limparAnotacaoCliente() {
  document.getElementById('notaTextoInput').value = '';
  await salvarAnotacaoCliente({ preventDefault: () => {} });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    fecharModalAnotacoes();
  }
});