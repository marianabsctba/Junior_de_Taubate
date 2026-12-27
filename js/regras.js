/* Lê o texto da vaga e devolve o veredito, os motivos (com os trechos) e a versão corrigida. Nada aqui usa rede. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};

  /* Mesmo tamanho do original, sem acento e em minúsculas, para os trechos achados valerem nos dois. */
  const planar = (s) => Array.from({ length: s.length }, (_, i) => s[i].normalize('NFD')[0].toLowerCase()[0] || ' ').join('');

  /* Texto copiado de site quebra linha no meio da frase: linha que começa em minúscula continua a anterior. */
  const emendar = (texto, plano) => plano.replace(/\n/g, (q, i) => (/^[ \t]*\p{Ll}/u.test(texto.slice(i + 1, i + 20)) && !/[.;:!?]\s*$/.test(texto.slice(Math.max(0, i - 5), i)) ? ' ' : q));

  const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 };
  const N = '(?:\\d{1,2}|' + Object.keys(NUMEROS).join('|') + ')';
  const EXP = '(?:experiencia|vivencia|atuacao)(?: profissional)?(?: (?:comprovada|previa|anterior|solida))?';
  const ANOS = new RegExp(`(?:${EXP}(?: minima)?(?: de|:)? )?(?:(?:(?:de )?no minimo|minimo(?: de)?|minima(?: de)?|pelo menos|ao menos|acima de|mais de|a partir de|entre)(?: de)? )?(?<![\\w,.])\\+? ?(${N})(?: ?\\([a-z]+\\))? ?(?:\\+|ou mais)? ?(?:(?:a|ate|e|ou|-|–) ?${N} )?(?:anos?|years?)\\b(?: ou mais)?(?: (?:de|of) (?:${EXP}|experience))?`, 'g');
  const FALA_DE_EXPERIENCIA = /experienc|vivencia|atuacao|atuando|trabalhando|carreira|conhecimento/;
  const FALA_DA_EMPRESA = /mercado (?:ha|de)|no mercado|\bsomos\b|\bnossa? (?:empresa|historia)|empresa (?:com|ha|que)|fundada|de historia|\bidade\b|curriculos?\b.*\b(?:mantid|reten|armazen)|retencao|licenca|contrato|\bcontamos com\b/;
  const DISPENSA = /nao (?:e |sao |ha )?(?:necessari|precis|exig|obrigatori|pedimos|requer)\w*|sem (?:necessidade de )?experiencia|experiencia nao|dispensa/;
  const APOIO = /\b(?:apoi\w+|auxili\w+|ajud\w+|acompanh\w+|particip\w+|supervisao|junto a|escal\w+|encaminh\w+)\b/;

  /* Anos exigidos pelas próprias entidades para a certificação completa. */
  const CERTIFICACOES = [['cissp', 'CISSP', 5], ['cism', 'CISM', 5], ['cisa', 'CISA', 5], ['ccsp', 'CCSP', 5], ['crisc', 'CRISC', 3], ['pmp', 'PMP', 3]];

  const FERRAMENTAS = ('aws|azure|gcp|google cloud|docker|kubernetes|openshift|terraform|ansible|jenkins|gitlab|github|git|linux|windows server|active directory|vmware|hyper-v|proxmox|python|powershell|bash|java|javascript|typescript|c#|c\\+\\+|golang|php|ruby|kotlin|swift|flutter|react native|react|angular|vue|node(?:\\.?js)?|\\.net|spring boot|spring|django|laravel|sql server|mysql|postgres(?:ql)?|oracle|mongodb|redis|elasticsearch|kafka|rabbitmq|' +
    'splunk|qradar|sentinel|wazuh|elastic|graylog|chronicle|google secops|crowdstrike|sentinelone|defender|kaspersky|sophos|trend micro|fortinet|fortigate|palo alto|check ?point|cisco|mikrotik|pfsense|f5|cloudflare|akamai|zscaler|netskope|nessus|tenable|qualys|openvas|rapid7|metasploit|burp suite|burp|nmap|wireshark|kali|cyberark|okta|sailpoint|entra id|sap|totvs|salesforce|hubspot|jira|servicenow|glpi|zabbix|grafana|prometheus|datadog|dynatrace|power bi|tableau|looker|qlik|excel|figma|photoshop|illustrator|after effects|premiere|google ads|meta ads|google analytics|databricks|snowflake|airflow|spark|hadoop|selenium|cypress|postman|z/os|cics|jcl|db2|racf').split('|');
  const FERRAMENTA = new RegExp(`(?<![\\w.])(?:${[...FERRAMENTAS].sort((a, b) => b.length - a.length).join('|')})(?![\\w+#])`, 'g');

  const TITULOS = [
    ['beneficios', /beneficio|oferecemos|o que voce (?:ganha|tera)|por que (?:trabalhar|vir)|vantagens|remuneracao|^salario/],
    ['empresa', /sobre (?:a empresa|nos|a gente|a \w+)$|quem somos|nossa historia/],
    ['requisitos', /requisito|qualificac|o que (?:buscamos|esperamos|voce precisa)|precis[ao] ter|must have|exigencia|exigido/],
    ['desejavel', /diferenci|desejave|seria (?:otimo|legal)|melhor ainda|nice to have|\bplus\b|bonus|conta pontos/],
    ['atividades', /atividade|responsabilidade|dia a dia|o que voce vai|atribuic|desafio|missao/]
  ];
  function secaoDe(linha) {
    const l = linha.replace(/[^\w\s:]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!l || /^\s*[•\-*·●–▪✓✔]/.test(linha) || l.length > 60 || l.split(' ').length > 9) return null;
    for (const [nome, re] of TITULOS) if (re.test(l.replace(/ ?:$/, ''))) return nome;
    return /^(?:habilidades|conhecimentos?|perfil|formacao|experiencia)\b/.test(l) && (l.endsWith(':') || l.split(' ').length < 3) ? 'requisitos' : null;
  }

  /* Frases com a posição no texto e a parte da vaga a que pertencem. */
  function frases(plano) {
    const lista = []; let secao = 'geral', inicio = 0;
    for (const linha of plano.split('\n')) {
      const nova = secaoDe(linha); if (nova) secao = nova;
      let de = 0;
      for (const m of [...linha.matchAll(/[.;!?](?=\s|$)|$/g)]) {
        const t = linha.slice(de, m.index);
        if (t.trim()) lista.push({ t, em: inicio + de, secao: secao !== 'beneficios' && secao !== 'empresa' && /diferencia(?:l|is)\b|desejave(?:l|is)\b|sera um plus|preferencialmente/.test(t) ? 'desejavel' : secao });
        de = m.index + 1;
      }
      inicio += linha.length + 1;
    }
    return lista;
  }

  function nivelDe(plano) {
    const topo = plano.split('\n').filter((l) => l.trim()).slice(0, 3).join('\n');
    const estagio = /\bestagi|\bintern(?:ship)?\b/, junior = /\bjunior|\bjr\b|\btrainee|\bentry.level/, alto = /\bplen[oa]\b|\bsenior|\bsr\b|\bespecialista\b|\bcoordenador|\bgerente\b/;
    if (estagio.test(topo)) return 'estagio';
    if (junior.test(topo)) return 'junior';
    if (alto.test(topo)) return 'alto';
    return estagio.test(plano) ? 'estagio' : junior.test(plano) ? 'junior' : null;
  }

  const trecho = (f, m) => [f.em + m.index, f.em + m.index + m[0].length];
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /* Regras de palavra: [id, regex, pontos, curto, porque, troca, exceção] */
  const PALAVRAS = [
    ['lider', /\b(?:liderar|coordenar|gerenciar|gerir)\s+(?:\w+\s+){0,2}?(?:equipes?|times?|pessoas|projetos|analistas|squads?)\b|\b(?:gestao|lideranca) de (?:equipes?|times?|pessoas)\b|\bmentor(?:ar|ia) (?:de |para |aos? )?(?:analistas|juniores|times?|equipes?|pessoas)\b/g, 35, 'Liderar gente ou projeto', 'Quem está começando precisa ser acompanhado, não acompanhar os outros.', () => 'apoiar a equipe', APOIO],
    ['solida', /\b(?:solid[ao]s? (?:experiencia|conhecimentos?|vivencia)|(?:experiencia|conhecimentos?|vivencia) solid[ao]s?|ampla (?:experiencia|vivencia)|(?:experiencia|vivencia) ampla|(?:solid|strong) experience)\b/g, 25, 'Experiência “sólida”', 'Experiência sólida é o que a pessoa vai construir na vaga.', () => 'noções'],
    ['estrategia', /\b(?:definir|desenhar|projetar|elaborar)\s+(?:\w+\s+){0,2}?(?:arquiteturas?|estrategias?)\b/g, 20, 'Definir arquitetura ou estratégia', 'Decisão de arquitetura costuma ser de quem já errou bastante.', () => 'apoiar a definição de arquitetura e estratégia', APOIO],
    ['avancado', /\b(?:avancad[ao]s?|dominio (?:pleno|total|completo)|profund[ao]s? (?:conhecimentos?|dominio)|conhecimentos? profund[ao]s?|expert(?:ise)?)\b/g, 15, 'Conhecimento “avançado”', 'Avançado e júnior não cabem na mesma frase.', (s) => (/^avancad/i.test(planar(s)) ? 'básic' + s.slice(7) : 'noções'), /ameaca|persistent|ingles|espanhol|excel|office|protecao avancada|endpoint/],
    ['pos', /\b(?:pos.graduacao|mba|mestrado)\b/g, 15, 'Pós-graduação', 'Pedir pós para o primeiro degrau fecha a porta de quem está entrando.', null, /desconto|parceria|bolsa|cursando|acrescido|ou outr/],
    ['idioma', /\b(?:ingles|espanhol)(?: tecnico)? (?:fluente|avancado)\b|\bfluen(?:te|cia) em (?:ingles|espanhol)\b/g, 10, 'Idioma fluente', 'Se for só para ler documentação, dá para pedir leitura.', (s) => (/espanhol/i.test(s) ? 'espanhol' : 'inglês') + ' para leitura'],
    ['comprovada', /\bexperiencia comprovada\b(?! de \d)/g, 10, 'Experiência “comprovada”', 'Vale dizer que estágio, curso e laboratório também contam.', () => 'vivência (estágio, curso e laboratório contam)'],
    ['sozinho', /\b(?:sem supervisao|total autonomia|autonomia total|trabalhar sozinh[ao])\b/g, 15, 'Trabalhar sem supervisão', 'Júnior sem ninguém por perto aprende errado e sofre mais.', () => 'com acompanhamento']
  ];

  const VEREDITOS = {
    junior: [['verdade', 'Júnior de verdade'], ['disfarce', 'Pleno disfarçado'], ['taubate', 'Júnior de Taubaté']],
    estagio: [['verdade', 'Estágio de verdade'], ['disfarce', 'Júnior disfarçado'], ['taubate', 'Estágio de Taubaté']]
  };

  function analisar(entrada, escolhido) {
    const texto = String(entrada).replace(/\r\n?/g, '\n').normalize('NFC'), plano = emendar(texto, planar(texto)), lista = frases(plano);
    const achado = nivelDe(plano), nivel = escolhido || (achado === 'estagio' ? 'estagio' : 'junior'), estagio = nivel === 'estagio';
    const uteis = lista.filter((f) => f.secao !== 'beneficios' && f.secao !== 'empresa'), motivos = [], bons = [], perguntas = [];
    const peso = (f) => (f.secao === 'desejavel' ? .4 : 1);
    const somar = (id, pontos, curto, porque, marcas) => motivos.push({ id, pontos: Math.round(pontos), curto, porque, marcas });

    /* Anos de experiência: conta o maior mínimo pedido. */
    const anos = [];
    for (const f of uteis) {
      if (FALA_DA_EMPRESA.test(f.t) || DISPENSA.test(f.t)) continue;
      for (const m of f.t.matchAll(ANOS)) {
        const n = NUMEROS[m[1]] || +m[1], comeco = f.t.slice(0, m.index).replace(/[^a-z0-9]/g, '').length < 12;
        if (!n || n > 15 || /\bate (?:de )?$/.test(f.t.slice(0, m.index))) continue;
        if (!FALA_DE_EXPERIENCIA.test(f.t) && !(f.secao === 'requisitos' && comeco)) continue;
        const base = estagio ? (n >= 3 ? 75 : n === 2 ? 60 : 40) : n >= 5 ? 70 : n >= 3 ? n * 15 - 15 : n === 2 ? 15 : 0;
        const [a, b] = trecho(f, m), folga = m[0].length - m[0].trimStart().length;
        anos.push({ n, pontos: base * peso(f), marca: { a: a + folga, b, troca: estagio ? 'interesse na área (não precisa de experiência)' : 'vivência de até 1 ano (estágio, curso e laboratório contam)' } });
      }
    }
    const pesados = anos.filter((x) => x.pontos > 0);
    if (pesados.length) {
      const pior = pesados.reduce((x, y) => (y.pontos > x.pontos ? y : x));
      somar('anos', pior.pontos, plural(pior.n, 'ano', 'anos') + ' de experiência', estagio ? 'Estágio existe para dar a primeira experiência, não para cobrar.' : pior.n >= 5 ? 'Com esse tempo de estrada, a pessoa já não é júnior.' : 'Quem tem esse tempo já está buscando vaga de pleno.', pesados.map((x) => x.marca));
    } else if (anos.length) bons.push('Pede no máximo 1 ano de experiência');

    /* Certificações que exigem anos de experiência. */
    const certas = [];
    for (const f of uteis) for (const [chave, nome, n] of CERTIFICACOES) for (const m of f.t.matchAll(new RegExp(`(?:\\bcertific\\w+ )?\\b${chave}\\b`, 'g'))) if (!DISPENSA.test(f.t)) certas.push({ nome, n, pontos: (n >= 5 ? 60 : 40) * peso(f), f, m });
    if (certas.length) {
      const nomes = [...new Set(certas.map((x) => x.nome))], pior = certas.reduce((x, y) => (y.pontos > x.pontos ? y : x));
      const marcas = certas.map((x, i) => { const [a, b] = trecho(x.f, x.m); return { a, b, troca: i && certas[i - 1].f === x.f ? '' : 'certificação de entrada na área (diferencial)' }; });
      somar('certificacao', pior.pontos + 8 * (nomes.length - 1), nomes.slice(0, 3).join(', '), nomes.length === 1 ? `A certificação completa pede ${pior.n} anos de experiência na área, com alguns abatimentos.` : `Certificações que pedem de ${Math.min(...certas.map((x) => x.n))} a ${Math.max(...certas.map((x) => x.n))} anos de experiência, com alguns abatimentos.`.replace(/de (\d) a \1 /, 'cerca de $1 '), marcas);
    }

    for (const [id, re, pontos, curto, porque, troca, menos] of PALAVRAS) {
      const marcas = []; let maior = 0;
      for (const f of uteis) {
        if (menos?.test(f.t) || DISPENSA.test(f.t)) continue;
        for (const m of f.t.matchAll(re)) { const [a, b] = trecho(f, m); marcas.push({ a, b, troca: troca ? troca(texto.slice(a, b)) : null }); maior = Math.max(maior, pontos * peso(f)); }
      }
      if (marcas.length) somar(id, maior, curto, porque, marcas);
    }

    /* Lista de compras de ferramentas. */
    const nomes = new Map();
    for (const f of uteis) if (f.secao !== 'desejavel') for (const m of f.t.matchAll(FERRAMENTA)) if (!nomes.has(m[0])) { const [a, b] = trecho(f, m); nomes.set(m[0], { a, b, troca: null }); }
    if (nomes.size > (estagio ? 7 : 9)) somar('ferramentas', nomes.size > 18 ? 45 : nomes.size > 13 ? 30 : 15, `${nomes.size} ferramentas`, 'Isso é lista de compras. Escolha as três que importam e ensine o resto.', [...nomes.values()]);

    if (!estagio && /\b(?:junior|jr)\s*(?:\/|e|ou|-|a)\s*(?:plen[oa]|pl|senior|sr)\b/.test(plano)) { const m = plano.match(/\b(?:junior|jr)\s*(?:\/|e|ou|-|a)\s*(?:plen[oa]|pl|senior|sr)\b/); somar('indeciso', 10, 'Júnior ou pleno?', 'A vaga não decidiu o nível. Pergunte qual é o salário de cada um.', [{ a: m.index, b: m.index + m[0].length, troca: null }]); }

    if (lista.some((f) => DISPENSA.test(f.t) && /experienc/.test(f.t))) bons.push('Avisa que não precisa de experiência');
    if (uteis.some((f) => /estagios?\b.*(?:conta|considera|projetos?|valem|valid)|(?:considera\w*|inclu\w+).*(?:estagio|laboratorio|projetos)/.test(f.t))) bons.push('Aceita estágio, laboratório ou projeto como experiência');
    if (/sob supervisao|com (?:acompanhamento|apoio) d|mentoria|plano de carreira|treinamento/.test(plano)) bons.push('Fala em acompanhamento ou treinamento');
    if (!/r\$ ?\d|salario (?:de|:) ?\d|bolsa(?:.auxilio)? (?:de|:) ?(?:r\$)?\d/.test(plano)) perguntas.push('Qual é o salário? A vaga não diz.'); else bons.push('Diz quanto paga');
    if (/24 ?x ?7|24\/7|plantao|sobreaviso|12 ?x ?36|escala/.test(plano)) perguntas.push('Como funcionam a escala, o plantão e os adicionais?');
    if (/\bpj\b|pessoa juridica/.test(plano)) perguntas.push('É PJ? Quem paga férias, 13º e plano de saúde?');

    motivos.sort((x, y) => y.pontos - x.pontos);
    const indice = Math.min(100, motivos.reduce((s, m) => s + m.pontos, 0)), grau = indice >= 55 ? 2 : indice >= 25 ? 1 : 0, [tipo, titulo] = VEREDITOS[nivel][grau];
    return { texto, nivel, achado, indice, tipo, titulo, motivos, bons, perguntas };
  }

  /* Trechos em ordem e sem sobreposição; os que valem mais ganham. */
  function trechos(r) {
    const livres = [];
    for (const m of r.motivos) for (const x of m.marcas) if (!livres.some((y) => x.a < y.b && y.a < x.b)) livres.push({ ...x, id: m.id });
    return livres.sort((x, y) => x.a - y.a);
  }

  function corrigir(r) {
    let saida = '', de = 0;
    for (const x of trechos(r)) {
      if (x.troca === null) continue;
      let antes = r.texto.slice(de, x.a), troca = x.troca;
      if (troca === '') antes = antes.replace(/\s*(?:,|\/|\be\b|\bou\b)\s*$/i, '');
      else if (troca === 'noções') { const m = r.texto.slice(x.b).match(/^ (?:em|com|n([ao]s?)) /i); if (m) { saida += antes; de = x.b + m[0].length; const p = m[1] ? 'd' + m[1] : 'de'; saida += (/(^|\n)\W*$/.test(saida) ? 'Noções ' : 'noções ') + p + ' '; continue; } }
      saida += antes;
      if (/(^|\n)[^\p{L}\p{N}]*$/u.test(saida)) troca = troca.charAt(0).toUpperCase() + troca.slice(1);
      saida += troca; de = x.b;
    }
    saida += r.texto.slice(de);
    if (r.motivos.some((m) => m.id === 'ferramentas')) saida = saida.trimEnd() + '\n\nNão precisa conhecer todas as ferramentas da lista. O que faltar, a gente ensina.';
    return saida;
  }

  P.regras = { analisar, trechos, corrigir };
})(typeof globalThis !== 'undefined' ? globalThis : this);
