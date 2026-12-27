(function () {
  'use strict';
  const { regras, selo, gif } = Panthera, $ = (id) => document.getElementById(id);
  const criar = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };

  const EXEMPLOS = {
    'a de Taubaté': 'Analista de Cibersegurança Júnior\n\nRequisitos:\n• Mínimo de 5 anos de experiência em SOC\n• Certificação CISSP ou CISM\n• Experiência sólida em AWS, Azure e GCP\n• Splunk, QRadar, Sentinel, CrowdStrike, Fortinet, Palo Alto, Python, PowerShell, Terraform, Docker e Kubernetes\n• Inglês fluente\n• Liderar equipe de analistas\n\nBenefícios:\n• Café e ambiente descontraído\n• Escala 24x7',
    'a disfarçada': 'Pessoa Desenvolvedora Jr\n\nRequisitos:\n• Experiência mínima de 3 anos com Java e Spring\n• Conhecimento avançado em SQL\n• Git e Docker\n\nDiferenciais:\n• Inglês fluente',
    'a honesta': 'Analista de SOC Júnior\n\nAtividades:\n• Triar alertas com acompanhamento de um analista pleno\n\nRequisitos:\n• Noções de redes e de Linux\n• Não é necessário ter experiência: estágio, curso e laboratório contam\n\nBenefícios:\n• Salário de R$ 3.800, vale-refeição e treinamento'
  };
  const RESUMOS = {
    verdade: 'O que ela pede cabe no começo de carreira.',
    disfarce: 'O crachá diz uma coisa e a lista de exigências diz outra.',
    taubate: 'Tem mais enchimento que vaga. Por baixo do crachá, não tem nada de iniciante.'
  };

  let r, atual, pedido = null;
  const tela = $('previa'), contexto = tela.getContext('2d'), parado = matchMedia('(prefers-reduced-motion: reduce)');
  let visivel = true, ultimo = 0;
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; }).observe(tela);
  function animar(agora) {
    requestAnimationFrame(animar);
    if (!atual || !visivel || pedido || agora - ultimo < 32) return;
    ultimo = agora; selo.pintar(contexto, parado.matches ? 0 : agora / (selo.QUADROS * selo.ATRASO * 10) % 1, atual);
  }

  function usar(novo) {
    r = novo; pedido?.abort(new DOMException('cancelado', 'AbortError')); $('aviso-gif').textContent = '';
    atual = { tipo: r.tipo, titulo: r.titulo, nivel: r.nivel, indice: r.indice, motivos: r.motivos.slice(0, 3).map((m) => m.curto) };
    tela.setAttribute('aria-label', `Selo: ${r.titulo}, ${r.indice}% de exagero. ${atual.motivos.join(', ')}`);
  }

  const lista = (id, itens) => { $(id).replaceChildren(...itens.map((t) => criar('li', t))); $('bloco-' + id).hidden = !itens.length; };
  function mostrar() {
    $('titulo').textContent = r.titulo; $('titulo').className = r.tipo;
    $('resumo').textContent = `${r.indice}% de exagero. ${RESUMOS[r.tipo]}`;
    $('motivos').replaceChildren(...r.motivos.map((m) => { const li = criar('li'); li.append(criar('b', m.curto), criar('span', '+' + m.pontos, 'pontos'), criar('p', m.porque)); return li; }));
    lista('bons', r.bons); lista('perguntas', r.perguntas);
    const partes = []; let de = 0;
    for (const x of regras.trechos(r)) { partes.push(r.texto.slice(de, x.a), criar('mark', r.texto.slice(x.a, x.b))); de = x.b; }
    $('marcado').replaceChildren(...partes, r.texto.slice(de));
    $('bloco-corrigida').hidden = !r.motivos.length; $('corrigida').value = r.motivos.length ? regras.corrigir(r) : '';
    $('resultado').hidden = false;
  }

  function julgar() {
    const texto = $('vaga').value.trim();
    if (texto.length < 30) { $('aviso').textContent = 'Cole a descrição da vaga primeiro, com o título e os requisitos.'; $('vaga').focus(); return; }
    usar(regras.analisar(texto, $('nivel').value || undefined)); mostrar();
    $('aviso').textContent = $('nivel').value ? '' : r.achado === 'alto' ? 'O título não diz júnior, parece uma vaga de nível maior. Julguei como se fosse júnior.' : !r.achado ? 'Não achei o nível no texto. Julguei como júnior; se for estágio, escolha ao lado.' : '';
    /* No celular o selo fica embaixo: leva a pessoa até ele. */
    if (matchMedia('(max-width: 900px)').matches) tela.scrollIntoView({ behavior: parado.matches ? 'auto' : 'smooth', block: 'center' });
  }
  $('julgar').onclick = julgar;
  $('nivel').onchange = () => { if ($('vaga').value.trim().length >= 30) julgar(); };
  for (const [nome, texto] of Object.entries(EXEMPLOS)) { const b = criar('button', nome, 'discreto'); b.type = 'button'; b.onclick = () => { $('vaga').value = texto; $('nivel').value = ''; julgar(); }; $('exemplos').append(b, ' '); }

  function salvar(blob, ext) { const a = criar('a'); a.href = URL.createObjectURL(blob); a.download = `junior-de-taubate-${r.indice}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
  $('baixar-png').onclick = () => { const t = criar('canvas'); t.width = selo.L; t.height = selo.A; selo.pintar(t.getContext('2d'), 0, atual); t.toBlob((b) => salvar(b, 'png'), 'image/png'); };
  $('baixar-gif').onclick = async () => {
    if (pedido) return;
    const meu = pedido = new AbortController(), barra = $('andamento'), e = atual;
    $('baixar-gif').disabled = true; barra.hidden = false; barra.value = 0;
    try {
      const b = await gif.gerar({ largura: 864, altura: 1080, quadros: selo.QUADROS, atraso: selo.ATRASO, sinal: meu.signal, aviso: (v) => { barra.value = v; }, desenhar: (c, t) => selo.pintar(c, t, e) });
      salvar(b, 'gif'); $('aviso-gif').textContent = `GIF pronto, ${(b.size / 1048576).toFixed(1).replace('.', ',')} MB.`;
    } catch (erro) { if (erro.name !== 'AbortError') $('aviso-gif').textContent = 'O GIF não saiu. Tente de novo ou baixe a imagem parada.'; }
    pedido = null; $('baixar-gif').disabled = false; barra.hidden = true;
  };

  async function copiar(botao, texto) {
    const antes = botao.textContent;
    try { await navigator.clipboard.writeText(texto); botao.textContent = 'Copiado'; } catch { botao.textContent = 'Não deu para copiar'; }
    setTimeout(() => { botao.textContent = antes; }, 1800);
  }
  $('copiar').onclick = (e) => copiar(e.currentTarget, $('corrigida').value);
  $('copiar-post').onclick = (e) => copiar(e.currentTarget, `Passei uma vaga no Júnior de Taubaté.\n\nVeredito: ${r.titulo}, ${r.indice}% de exagero.${atual.motivos.length ? '\n\nEla pedia:\n' + atual.motivos.map((m) => '• ' + m).join('\n') : '\n\nParabéns a quem escreveu.'}\n\nTeste a sua: https://marianabsctba.github.io/Junior_de_Taubate/\n\n#JuniorDeTaubate`);

  usar(regras.analisar(EXEMPLOS['a de Taubaté'])); requestAnimationFrame(animar);
  document.fonts?.ready.then(() => { ultimo = 0; });
})();
