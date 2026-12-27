'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/regras.js');
const { analisar, corrigir } = Panthera.regras;
const ids = (r) => r.motivos.map((m) => m.id);

test('vaga honesta passa', () => {
  const r = analisar('Analista de SOC Júnior\nRequisitos:\n• Noções de redes e Linux\n• Vontade de aprender\n• Não é necessário ter experiência\nBenefícios:\n• R$ 3.500 e mentoria');
  assert.equal(r.tipo, 'verdade'); assert.equal(r.indice, 0); assert.ok(r.bons.length >= 3);
});

test('tempo da empresa, licença e idade não contam como experiência', () => {
  for (const l of ['Com mais de 9 anos de atuação no mercado de tecnologia', 'Somos uma empresa com 12 anos de experiência', 'Licença maternidade de 2 anos', 'Idade mínima de 5 anos', 'Os currículos são mantidos por dois anos', 'Contrato de 2 anos'])
    assert.deepEqual(ids(analisar('Vaga Júnior\n' + l)), [], l);
});

test('anos exigidos, em várias escritas', () => {
  for (const [l, n] of [['Mínimo de 5 anos de experiência em SIEM', 5], ['Experiência mínima de 3 anos com Java', 3], ['Experiência de pelo menos três anos', 3], ['5+ anos de experiência', 5], ['Vivência de 2 a 4 anos em redes', 2], ['4 (quatro) anos de experiência comprovada', 4], ['Atuação prévia, no mínimo 6 anos', 6], ['3+ years of experience', 3]]) {
    const m = analisar('Desenvolvedor Jr\nRequisitos\n' + l).motivos.find((x) => x.id === 'anos');
    assert.ok(m, l); assert.match(m.curto, new RegExp('^' + n + ' '), l);
  }
});

test('até 2 anos e 1 ano não pesam para júnior', () => {
  assert.equal(analisar('Vaga Júnior\nExperiência de até 2 anos').indice, 0);
  assert.equal(analisar('Vaga Júnior\n1 ano de experiência').indice, 0);
  assert.equal(analisar('Vaga de Estágio\n1 ano de experiência').tipo, 'disfarce');
});

test('CISSP obrigatória é de Taubaté; como diferencial pesa menos', () => {
  const forte = analisar('Analista Júnior\nRequisitos:\n• Certificação CISSP'), leve = analisar('Analista Júnior\nDiferenciais:\n• Certificação CISSP');
  assert.equal(forte.tipo, 'taubate'); assert.ok(leve.indice < forte.indice / 2);
});

test('apoiar e ser liderado não é liderar', () => {
  assert.deepEqual(ids(analisar('Vaga Júnior\nApoiar a gestão de projetos junto à liderança')), []);
  assert.ok(ids(analisar('Vaga Júnior\nLiderar equipe de analistas')).includes('lider'));
});

test('frase quebrada em duas linhas continua sendo uma frase', () => {
  assert.ok(ids(analisar('Vaga Júnior\n• Experiência\nsólida com AWS')).includes('solida'));
});

test('proteção avançada de endpoint não é conhecimento avançado', () => {
  assert.deepEqual(ids(analisar('Vaga Júnior\nMonitorar ameaças avançadas\nExcel avançado')), []);
});

test('a versão corrigida é bem mais júnior que a original', () => {
  const t = 'Analista de Segurança Júnior\nRequisitos:\n• Mínimo de 5 anos de experiência em SIEM\n• CISSP, CISM ou CISA\n• Experiência sólida em redes\n• Inglês fluente\n• Liderar equipe de analistas';
  const r = analisar(t), c = corrigir(r);
  assert.equal(r.indice, 100); assert.equal(analisar(c).tipo, 'verdade', c); assert.match(c, /• Noções de redes/); assert.doesNotMatch(c, /CISSP|CISM|CISA|5 anos/);
});

test('níveis: detecta estágio e avisa quando a vaga não é júnior', () => {
  assert.equal(analisar('Estágio em TI').nivel, 'estagio');
  assert.equal(analisar('Analista Sênior de Redes\n5 anos de experiência').achado, 'alto');
  assert.equal(analisar('Analista de redes').achado, null);
});

test('texto vazio, emoji e texto enorme não quebram', () => {
  analisar(''); analisar('💳 Júnior 🚀'.repeat(50));
  const de = Date.now(); analisar(('• experiência de 3 anos com python e aws, liderar a equipe\n').repeat(400)); assert.ok(Date.now() - de < 1500);
});

test('a troca da certificação não repete a palavra', () => {
  const c = corrigir(analisar('Analista Júnior\nRequisitos:\n• Certificação CISSP ou CISM'));
  assert.match(c, /• Certificação de entrada na área \(diferencial\)$/);
});

test('3 anos sozinhos são pleno disfarçado, 5 anos são de Taubaté', () => {
  assert.equal(analisar('Dev Jr\n3 anos de experiência').tipo, 'disfarce');
  assert.equal(analisar('Dev Jr\n5 anos de experiência').tipo, 'taubate');
});
