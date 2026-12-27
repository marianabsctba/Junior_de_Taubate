/* Desenha o selo animado: a folha da vaga, que se diz júnior, e a barriga que cresce com as exigências. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const L = 1080, A = 1350, QUADROS = 50, ATRASO = 10, TAU = Math.PI * 2;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', TINTA = '#1b0713', ENDERECO = 'marianabsctba.github.io/Junior_de_Taubate';
  const CORES = { verdade: ['#2fd08f', '#1fb87a'], disfarce: ['#ffc737', '#f3b310'], taubate: ['#ff5cb8', '#f53fa4'] };
  const lim = (v) => Math.max(0, Math.min(1, v)), suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); }, entre = (t, a, b) => suave((t - a) / (b - a));
  const pulo = (v) => { v = lim(v); return v === 1 ? 1 : 1 + Math.pow(2, -9 * v) * Math.sin((v * 9 - .75) * TAU / 3); };

  const letra = (c, peso, tam) => { c.font = `${peso} ${tam}px ${FONTE}`; };
  function caber(c, texto, peso, tam, largura) { letra(c, peso, tam); while (c.measureText(texto).width > largura && tam > 20) letra(c, peso, tam -= 2); return tam; }
  function escrever(c, texto, x, y, cor = TINTA, alinha = 'center') { c.textAlign = alinha; c.fillStyle = cor; c.fillText(texto, x, y); }
  const traco = (c, larg = 9) => { c.strokeStyle = TINTA; c.lineWidth = larg; c.lineCap = c.lineJoin = 'round'; };

  function boneco(c, e, t, cheio, humor) {
    const x = L / 2, topo = 432, base = 872, meia = 150, b = 26 + 190 * cheio * e.indice / 100, balanco = Math.sin(t * TAU * 2) * .018;
    c.save(); c.translate(x, base); c.rotate(balanco); c.translate(-x, -base);
    traco(c, 13);
    /* pernas */
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 62, base - 10); c.lineTo(x + s * 66, base + 62); c.lineTo(x + s * 100, base + 62); c.stroke(); }
    /* braços: na cintura quando é de Taubaté, para cima quando é de verdade */
    for (const s of [-1, 1]) {
      const ox = x + s * (meia - 4), oy = topo + 170; c.beginPath(); c.moveTo(ox, oy);
      if (e.tipo === 'verdade' && humor) c.quadraticCurveTo(ox + s * 90, oy + 10, ox + s * 104, oy - 96 + Math.sin(t * TAU * 4) * 12);
      else c.quadraticCurveTo(ox + s * (70 + b * .55), oy + 30, ox + s * (22 + b * .8), oy + 118);
      c.stroke();
    }
    /* folha com a barriga */
    c.beginPath(); c.moveTo(x - meia, topo + 18); c.quadraticCurveTo(x - meia, topo, x - meia + 18, topo); c.lineTo(x + meia - 62, topo); c.lineTo(x + meia, topo + 62);
    c.lineTo(x + meia, topo + 150); c.bezierCurveTo(x + meia + b, topo + 190, x + meia + b * 1.25, base - 10, x + meia - 20, base); c.lineTo(x - meia + 20, base);
    c.bezierCurveTo(x - meia - b * 1.25, base - 10, x - meia - b, topo + 190, x - meia, topo + 150); c.closePath();
    c.fillStyle = '#fffaf2'; c.fill(); traco(c); c.stroke();
    c.beginPath(); c.moveTo(x + meia - 62, topo); c.lineTo(x + meia - 62, topo + 62); c.lineTo(x + meia, topo + 62); c.closePath(); c.fillStyle = '#e9dccb'; c.fill(); c.stroke();
    /* rosto */
    const olho = topo + 104, pisca = Math.abs((t * 2) % 1 - .5) < .02 ? .12 : 1, lado = e.tipo !== 'verdade' && humor ? 7 : 0;
    for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + s * 50, olho, 25, 28 * pisca, 0, 0, TAU); c.fill(); traco(c, 6); c.stroke(); if (pisca === 1) { c.fillStyle = TINTA; c.beginPath(); c.arc(x + s * 50 + lado, olho + 4, 12, 0, TAU); c.fill(); } }
    c.fillStyle = '#ff9ccb'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 96, olho + 38, 20, 12, 0, 0, TAU); c.fill(); }
    traco(c, 8); c.beginPath();
    if (e.tipo === 'verdade' || !humor) c.arc(x, olho + 34, 26, .15 * Math.PI, .85 * Math.PI); else { c.moveTo(x - 26, olho + 58); c.quadraticCurveTo(x + 6, olho + 66, x + 30, olho + 46); }
    c.stroke();
    if (e.tipo === 'disfarce' && humor) { c.fillStyle = TINTA; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, olho + 34); c.bezierCurveTo(x + s * 30, olho + 16, x + s * 62, olho + 34, x + s * 74, olho + 20); c.bezierCurveTo(x + s * 66, olho + 56, x + s * 24, olho + 54, x, olho + 42); c.fill(); } }
    /* número na barriga */
    const y = topo + 330; letra(c, 800, 116); escrever(c, Math.round(e.indice * cheio) + '%', x, y); letra(c, 700, 30); escrever(c, 'de exagero', x, y + 44);
    c.restore();
    /* crachá */
    c.save(); c.translate(x, topo - 22); c.rotate(-.05 - balanco); c.fillStyle = TINTA; c.beginPath(); c.roundRect(-128, -44, 256, 72, 16); c.fill(); letra(c, 800, 42); escrever(c, e.nivel === 'estagio' ? 'ESTÁGIO' : 'JÚNIOR', 0, 8, '#fff'); c.restore();
  }

  /* O laço começa no veredito pronto, para a miniatura parada já dizer tudo. */
  function pintar(c, t, e) {
    t = ((t % 1) + 1) % 1;
    c.save(); c.setTransform(c.canvas.width / L, 0, 0, c.canvas.height / A, 0, 0); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
    const [claro, forte] = CORES[e.tipo], n = Math.max(1, e.motivos.length), murcha = 1 - entre(t, .56, .61), ini = .63, passo = .22 / n;
    let cheio = murcha; for (let i = 0; i < n; i++) cheio += entre(t, ini + passo * (i + .6), ini + passo * (i + 1)) / n;
    const mostra = t < .56 ? 1 : t < .61 ? murcha : t < .88 ? 0 : pulo((t - .88) / .1), pronto = t < .56 || t >= .88;
    c.fillStyle = claro; c.fillRect(0, 0, L, A);
    c.fillStyle = forte; c.beginPath(); c.arc(L / 2, 690, 470, 0, TAU); c.fill();
    c.fillStyle = TINTA + '22'; c.beginPath(); c.ellipse(L / 2, 944, 230 + cheio * e.indice * .8, 20, 0, 0, TAU); c.fill();

    boneco(c, e, t, lim(cheio), pronto);

    if (mostra < .02) { letra(c, 700, 58); escrever(c, 'A vaga diz que é', L / 2, 190); letra(c, 800, 96); escrever(c, e.nivel === 'estagio' ? 'estágio…' : 'júnior…', L / 2, 290); }
    else {
      c.save(); c.translate(L / 2, 220); c.rotate(-.025); c.scale(mostra, mostra); const tam = caber(c, e.titulo, 800, 116, 900), l = c.measureText(e.titulo).width;
      c.fillStyle = TINTA; c.beginPath(); c.roundRect(-l / 2 - 44, -tam * .72, l + 88, tam * 1.5, 30); c.fill(); escrever(c, e.titulo, 0, tam * .4, '#fff'); c.restore();
    }

    /* exigências: caem na folha e depois ficam listadas embaixo */
    e.motivos.forEach((m, i) => {
      const q = lim((t - ini - passo * i) / (passo * .9)); if (q > 0 && q < 1) { caber(c, m, 700, 44, 560); const l = c.measureText(m).width + 56, k = 1 - .55 * q * q, y = 350 + 330 * q * q; c.save(); c.translate(L / 2, y); c.scale(k, k); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-l / 2, -42, l, 78, 39); c.fill(); traco(c, 6); c.stroke(); escrever(c, m, 0, 12); c.restore(); }
    });
    const linhas = e.motivos.length ? e.motivos : [e.nivel === 'estagio' ? 'Pede o que um estágio pede' : 'Pede o que um júnior pede'];
    linhas.forEach((m, i) => {
      c.globalAlpha = e.motivos.length ? (t < .56 ? 1 : t < .61 ? murcha : entre(t, ini + passo * (i + .7), ini + passo * (i + 1))) : 1;
      const y = 1052 + i * 72 + (3 - linhas.length) * 30; caber(c, m, 700, 52, 900); escrever(c, m, L / 2, y);
    });
    c.globalAlpha = 1; letra(c, 600, 28); escrever(c, ENDERECO, L / 2, 1306);
    c.restore();
  }

  P.selo = { pintar, L, A, QUADROS, ATRASO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
