// FUNCIONAMENTO DO SITE. Os textos estão em conteudos.js e o design em estilos.css.
{
  // CONFIGURAÇÃO
  // email: endereço do movimento (recebe respostas por e-mail e aparece no rodapé).
  // supabase: endereço do projeto e chave pública ("sb_publishable_..."), que só permite enviar respostas, nunca lê-las.
  // url: endereço usado nos botões de partilha. Enquanto pensarfluvial.pt não responder, fica o endereço vercel.app
  //      (o mesmo vale para og:url e og:image no index.html). Quando o domínio estiver ativo, voltar a pôr https://pensarfluvial.pt/ nos três sítios.
  //           NUNCA colocar aqui uma chave secreta ("sb_secret_..." ou "service_role"). Vazio = abre o e-mail com o texto preenchido.
  const CONFIG = { email: "info@pensarfluvial.pt", url: "https://pensarfluvial.vercel.app/",
    supabase: { url: "https://aypqrtcbhozqjlojuicv.supabase.co", chave: "sb_publishable_SbIeiDgvsLXHqnvdIioJlw_xR2DIotm" } };

  const HOJE = (() => { const d = window.__HOJE ? new Date(window.__HOJE + 'T12:00:00') : new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); })();
  const dt = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const curta = d => d.getDate() + ' ' + MESES.at(d.getMonth());
  const DIA = 864e5;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Roteiro: um tema por quinzena, a partir da semana de 4 de janeiro
  const QZ = ROTEIRO.map(q => ({ ...q, a: dt(q.ini), b: dt(q.fim) }));

  // Publicações: duas por semana (segunda e quinta), sobre o tema da quinzena
  const PUBS = PUBLICACOES.map(([d, t, r, tema, dest]) => ({ d: dt(d), t, r, tema, dest: !!dest }));

  // Calendário (Google Calendar, evento de dia inteiro)
  const ymd = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const calLink = q => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Pensar Fluvial: ' + q.titulo) +
    '&dates=' + ymd(q.a) + '/' + ymd(new Date(q.b.getTime() + DIA)) +
    '&details=' + encodeURIComponent(q.resumo + '\nPergunta da quinzena: ' + q.perg);

  // Quinzena atual
  const idx = QZ.findIndex(q => HOJE >= q.a && HOJE <= q.b);
  const antes = HOJE < QZ[0].a, depois = HOJE > QZ.at(-1).b;
  const atual = idx >= 0 ? QZ[idx] : (antes ? QZ[0] : QZ.at(-1));

  // Hero: agora em discussão
  {
    const etq = document.getElementById('agora-etq');
    const faltam = Math.round((QZ[0].a - HOJE) / DIA);
    if (antes) etq.textContent = faltam === 1 ? 'Começa amanhã' : 'Começa a 4 de janeiro · faltam ' + faltam + ' dias';
    else if (depois) etq.textContent = 'Roteiro concluído';
    else { const r = Math.round((atual.b - HOJE) / DIA); etq.textContent = 'Agora em discussão · ' + (r === 0 ? 'último dia' : 'faltam ' + r + (r === 1 ? ' dia' : ' dias')); }
    document.getElementById('agora-tema').textContent = atual.titulo;
    document.getElementById('agora-datas').textContent = curta(atual.a) + ' – ' + curta(atual.b) + ' · quinzena ' + (QZ.indexOf(atual) + 1) + ' de ' + QZ.length;
    document.getElementById('agora-perg').textContent = atual.perg;
    const tot = (atual.b - atual.a) / DIA + 1, dec = antes ? 0 : depois ? tot : (HOJE - atual.a) / DIA + 1;
    document.getElementById('agora-barra').style.width = Math.min(100, dec / tot * 100) + '%';
    document.getElementById('agora-cal').href = calLink(atual);
  }

  // Um tema só aceita respostas depois de começar (o primeiro está aberto desde já)
  const aberto = q => HOJE >= q.a || q === QZ[0];
  // Roteiro
  {
    const rot = document.getElementById('rot');
    rot.innerHTML = QZ.map((q, i) => {
      const feita = HOJE > q.b, ag = HOJE >= q.a && HOJE <= q.b;
      const st = feita ? 'Concluída' : ag ? 'A decorrer' : 'Próxima';
      return `<li class="q${ag ? ' atual' : ''}${feita ? ' feita' : ''}">
        <div class="topo"><span class="data">${curta(q.a)} – ${curta(q.b)}</span><span class="st">${st}</span></div>
        <h3>${esc(q.titulo)}</h3><p>${esc(q.resumo)}</p>
        <p class="pq">${esc(q.perg)}</p>
        <div class="lk">${aberto(q) ? `<a href="#participar" data-modo="questionario" data-tema="${q.id}">Responder</a>` : `<span>Respostas a partir de ${curta(q.a)}</span>`}<a href="#publicacoes" data-ver="${q.id}">Publicações</a><a href="${calLink(q)}" target="_blank" rel="noopener">Adicionar ao calendário</a></div>
      </li>`;
    }).join('');
    document.getElementById('prog-txt').textContent = antes ? 'Começa a 4 de janeiro' : depois ? 'Roteiro concluído' : 'Quinzena ' + (idx + 1) + ' de ' + QZ.length;
  }

  // Publicações
  const lista = document.getElementById('lista-pub');
  const filtrosEl = document.getElementById('filtros');
  const vazio = document.getElementById('vazio');
  const maisBtn = document.getElementById('mais-pub');
  let filtro = 'todos', limite = 6;
  {
    const f = [['todos', 'Todos'], ...Object.entries(TEMAS)];
    filtrosEl.innerHTML = f.map(([k, v]) => `<button class="filtro" type="button" data-f="${k}" aria-pressed="false">${v}</button>`).join('') +
      '<span class="sep" aria-hidden="true"></span><button class="filtro" type="button" data-f="saiu" aria-pressed="false">Já publicadas</button>';
    // começa na quinzena em curso: próximas publicações primeiro
    const ordem = [...PUBS].sort((x, y) => x.d - y.d);
    lista.innerHTML = ordem.map(p => {
      const saiu = p.d <= HOJE;
      return `<li class="pub${saiu ? '' : ' futura'}${p.dest ? ' dest' : ''}" data-tema="${p.tema}" data-saiu="${saiu}" data-t="${p.d.getTime()}">
        <time>${curta(p.d)}<small>${DIAS.at(p.d.getDay())}</small></time>
        <div><h3>${esc(p.t)}</h3><p>${esc(p.r)}</p></div>
        <div class="lado-t"><span class="tag">${TEMAS[p.tema]}</span><span class="estado${saiu ? ' saiu' : ''}">${saiu ? 'Publicado' : 'Em breve'}</span></div></li>`;
    }).join('');
  }
  function render(){
    const itens = [...lista.children].sort((x, y) => x.dataset.t - y.dataset.t);
    let vis = itens.filter(li => filtro === 'todos' || (filtro === 'saiu' ? li.dataset.saiu === 'true' : li.dataset.tema === filtro));
    if (filtro === 'todos') {
      // mostrar a partir da quinzena em curso
      const desde = antes ? 0 : atual.a.getTime();
      const resto = vis.filter(li => +li.dataset.t >= desde);
      vis = resto.length ? resto.concat(vis.filter(li => +li.dataset.t < desde)) : vis;
    }
    if (filtro === 'saiu') vis.reverse();
    itens.forEach(li => li.classList.add('oculto'));
    vis.slice(0, limite).forEach(li => { li.classList.remove('oculto'); lista.appendChild(li); });
    vazio.style.display = vis.length ? 'none' : 'block';
    vazio.textContent = filtro === 'saiu' ? 'As primeiras publicações saem a 4 de janeiro.' : 'Ainda não há publicações deste tema. Volte em breve.';
    maisBtn.style.display = vis.length > limite ? '' : 'none';
    filtrosEl.querySelectorAll('.filtro').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtro));
  }
  function setFiltro(f){ filtro = f; limite = 6; render(); }
  filtrosEl.addEventListener('click', e => { const b = e.target.closest('.filtro'); if (b) setFiltro(b.dataset.f); });
  maisBtn.addEventListener('click', () => { limite += 6; render(); });
  render();

  document.addEventListener('click', e => {
    const v = e.target.closest('[data-ver]');
    if (v) { setFiltro(v.dataset.ver); }
  });
  document.querySelectorAll('.pilar .ver').forEach(b => b.addEventListener('click', () => {
    setFiltro(b.dataset.filtro);
    document.getElementById('publicacoes').scrollIntoView({ behavior: 'smooth' });
  }));
  document.querySelectorAll('a[data-pilar]').forEach(a => a.addEventListener('click', () => {
    const d = document.getElementById('pilar-' + a.dataset.pilar); if (d) d.open = true;
  }));

  // Quem somos: fundadores
  {
    const ini = n => n.split(/\s+/).filter(Boolean).map(p => p[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();
    const fotoEl = (f, cls) => f.foto ? `<img class="${cls}" src="${esc(f.foto)}" alt="Fotografia de ${esc(f.nome)}">` : `<span class="${cls}" aria-hidden="true">${f.nome ? esc(ini(f.nome)) : '?'}</span>`;
    const ul = document.getElementById('fund');
    const temCv = f => (f.desportivo || []).length || f.profissional;
    ul.innerHTML = FUNDADORES.map((f, i) => f.nome ? `<li class="pessoa">${fotoEl(f, 'foto')}<h3>${esc(f.nome)}</h3>
        ${temCv(f) ? `<div class="mods">${(f.desportivo || []).map(d => `<span>${esc(d[0])}</span>`).join('')}</div>
        <button class="btn btn-verde" type="button" data-cv="${i}">Ver CV</button>` : '<p class="breve">Percurso a apresentar em breve</p>'}</li>`
      : `<li class="pessoa vaga"><span class="foto" aria-hidden="true">?</span><h3>A apresentar em breve</h3><p>Fundador ${i + 1} de ${FUNDADORES.length}</p></li>`).join('');
    const dlg = document.getElementById('cv');
    ul.addEventListener('click', e => {
      const b = e.target.closest('[data-cv]'); if (!b) return;
      const f = FUNDADORES[+b.dataset.cv];
      document.getElementById('cv-foto').innerHTML = fotoEl(f, 'foto');
      document.getElementById('cv-nome').textContent = f.nomeCompleto || f.nome;
      document.getElementById('cv-papel').textContent = f.papel || 'Fundador do Pensar Fluvial';
      const pr = f.profissional || {};
      const prof = document.getElementById('cv-prof'); prof.textContent = '';
      const p = document.createElement('p'); 
      p.textContent = pr.texto || '';
      if (pr.link && /^https:\/\//.test(pr.link)) { const a = document.createElement('a'); a.href = pr.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' ' + pr.link.replace(/^https:\/\//, ''); a.style.fontWeight = '700'; p.appendChild(a); }
      prof.appendChild(p); prof.parentElement.hidden = !pr.texto && !pr.link;
      document.getElementById('cv-desp').innerHTML = (f.desportivo || []).map(d => `<li><b>${esc(d[0])}</b><span>${esc(d[1])}</span></li>`).join('');
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
    document.getElementById('cv-fechar').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  // Quem somos: aderentes
  {
    const fundNomes = new Set(FUNDADORES.filter(f => f.nome).map(f => f.nome.toLowerCase()));
    const lista = [...ADERENTES].map(a => Array.isArray(a) ? { n: String(a[0] || '').trim(), s: String(a[1] || '').trim() } : { n: String(a).trim(), s: '' }).filter(x => x.n)
      .sort((a, b) => (fundNomes.has(b.n.toLowerCase()) - fundNomes.has(a.n.toLowerCase())) || a.n.localeCompare(b.n, 'pt'));
    const el = document.getElementById('ader-lista'), q = document.getElementById('ader-q');
    const nEl = document.getElementById('ader-n'), nT = document.getElementById('ader-n-t');
    nEl.textContent = lista.length;
    nT.textContent = lista.length === 1 ? 'sócio juntou-se ao movimento' : 'sócios juntaram-se ao movimento';
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let tudo = false;
    function desenhar(){
      if (!lista.length) { el.innerHTML = '<div class="ader-vazio">A lista abre com as primeiras adesões.<br><a class="btn btn-verde" href="#participar" data-modo="aderir">Juntar-me ao movimento</a></div>'; q.disabled = true; return; }
      const pal = norm(q.value.trim()).split(/\s+/).filter(Boolean);
      const vis = lista.filter(x => { const n = norm(x.n + ' ' + x.s); return pal.every(p => n.includes(p)); });
      const corte = tudo || pal.length ? vis : vis.slice(0, matchMedia('(max-width:600px)').matches ? 12 : 30);
      el.innerHTML = vis.length ? `<ul class="nomes">${corte.map(x => `<li${fundNomes.has(x.n.toLowerCase()) ? ' class="fundador"' : ''}>${esc(x.n)}${x.s ? `<small>Sócio n.º ${esc(x.s)}</small>` : ''}</li>`).join('')}</ul>` +
        (corte.length < vis.length ? `<button class="btn btn-verde" type="button" id="ader-mais">Ver todos os ${vis.length} nomes</button>` : '') : '<p class="ader-vazio">Ninguém com esse nome.</p>';
    }
    el.addEventListener('click', e => { if (e.target.id === 'ader-mais') { tudo = true; desenhar(); } });
    q.addEventListener('input', desenhar); desenhar();
  }

  // Menu e submenus
  const menu = document.getElementById('menu');
  const menuBtn = document.querySelector('.menu-btn');
  const fecharSubs = () => menu.querySelectorAll(':scope > li').forEach(x => { x.classList.remove('aberto'); const bb = x.querySelector(':scope > button'); if (bb) bb.setAttribute('aria-expanded', false); });
  menuBtn.addEventListener('click', () => { const ab = menu.classList.toggle('aberto'); menuBtn.setAttribute('aria-expanded', ab); });
  menu.querySelectorAll(':scope > li > button').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const li = b.parentElement, ab = !li.classList.contains('aberto');
    fecharSubs(); li.classList.toggle('aberto', ab); b.setAttribute('aria-expanded', ab);
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) fecharSubs(); });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', false); fecharSubs(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharSubs(); });

  // Separadores
  function tabs(sel){
    const ts = [...document.querySelectorAll(sel)];
    function ativar(t){
      ts.forEach(x => {
        const s = x === t; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !s; p.classList.toggle('ativo', s);
      });
    }
    ts.forEach((t, i) => {
      t.addEventListener('click', () => ativar(t));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = ts.at((i + (e.key === 'ArrowRight' ? 1 : -1)) % ts.length); ativar(n); n.focus();
      });
    });
    return ativar;
  }
  tabs('#pessoas .tab');
  const ativarQuem = tabs('.qtab');
  document.addEventListener('click', e => { const a = e.target.closest('a[data-quem]'); if (a) ativarQuem(document.getElementById(a.dataset.quem === 'aderentes' ? 'tab-ader' : 'tab-fund')); });
  // Formulários: abrem numa janela, um de cada vez
  const dlg = document.getElementById('dlg'), dlgT = document.getElementById('dlg-t');
  const FORMS = { questionario: ['f-q', 'Dar opinião'], aderir: ['f-a', 'Juntar-me ao movimento'], historia: ['f-h', 'Partilhar a minha história'] };
  function abrir(modo){
    const [id, t] = FORMS[modo] || FORMS.questionario;
    dlg.querySelectorAll('form').forEach(f => { f.hidden = f.id !== id; const m = f.querySelector('.msg'); m.className = 'msg'; m.textContent = ''; });
    dlgT.textContent = t;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.dlg-fechar')) dlg.close(); });

  // Tema e pergunta da quinzena no questionário
  const selTema = document.getElementById('q-tema');
  const pergL = document.getElementById('q-perg-l');
  selTema.innerHTML = QZ.map((q, i) => !aberto(q) ? '' : `<option value="${q.id}">${i + 1}. ${esc(q.titulo)}, ${curta(q.a)} a ${curta(q.b)}${q === atual && !antes && !depois ? ' (em discussão)' : ''}</option>`).join('');
  const porId = id => QZ.find(q => q.id === id);
  // No tema de lançamento a pergunta da quinzena é «o que deve mudar e o que deve permanecer», igual às duas perguntas fixas: esconde-se para não repetir.
  function setTema(id){
    selTema.value = id; pergL.textContent = porId(id).perg;
    const rep = id === 'mov', cx = document.getElementById('q-perg');
    pergL.parentElement.hidden = rep; if (rep) { cx.value = ''; cx.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  selTema.addEventListener('change', () => setTema(selTema.value));
  setTema(atual.id);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-modo]');
    if (!a) return;
    e.preventDefault(); abrir(a.dataset.modo);
    if (a.dataset.tema) setTema(a.dataset.tema);
    else if (a.hasAttribute('data-tema-atual')) setTema(atual.id);
  });

  // Contadores
  document.querySelectorAll('.cont').forEach(c => {
    const ta = document.getElementById(c.dataset.for);
    const up = () => { c.textContent = ta.value.length + ' / ' + ta.maxLength; };
    ta.addEventListener('input', up); up();
  });

  // Partilhar
  {
    const link = CONFIG.url || location.href.split('#')[0];
    const texto = 'Pensar Fluvial: Honrar a História. Construir o Futuro. Um movimento de sócios, aberto à opinião de todos, para pensar o clube da próxima década. Junte-se à conversa:';
    const urls = {
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(texto + ' ' + link),
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(link),
      email: 'mailto:?subject=' + encodeURIComponent('Pensar Fluvial') + '&body=' + encodeURIComponent(texto + '\n' + link),
    };
    document.querySelectorAll('[data-rede]').forEach(a => { a.href = urls[a.dataset.rede]; });
    const cp = document.getElementById('copiar');
    cp.addEventListener('click', async () => {
      const span = cp.querySelector('span');
      try { await navigator.clipboard.writeText(link); span.textContent = 'Link copiado'; }
      catch { span.textContent = link; }
      setTimeout(() => { span.textContent = 'Copiar link'; }, 3000);
    });
  }

  if (CONFIG.email) { const c = document.getElementById('contacto'); c.textContent = ''; const a = document.createElement('a'); a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; c.appendChild(a); }

  // Envio
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const TABELAS = { 'questionário': 'respostas', 'adesão': 'rpc/aderir', 'história': 'historias' };
  const SB = CONFIG.supabase, cab = { apikey: SB.chave };
  function limpar(form, msg, msgOk){
    msg.className = 'msg ok'; msg.textContent = msgOk; form.reset(); setTema(atual.id);
    form.querySelectorAll('.cont').forEach(c => { c.textContent = '0 / ' + document.getElementById(c.dataset.for).maxLength; });
    msg.scrollIntoView({ block: 'nearest' });
  }
  // antes: tarefa opcional a cumprir antes de gravar (as fotografias da história). Se falhar, nada se perde e pode tentar de novo.
  async function enviar(form, tipo, dados, corpo, msgOk, antes){
    const msg = form.querySelector('.msg'), bt = form.querySelector('[type=submit]');
    if (SB.url && SB.chave) {
      bt.disabled = true; msg.className = 'msg'; msg.textContent = 'A enviar…';
      try {
        if (antes) await antes();
        const r = await fetch(SB.url + '/rest/v1/' + TABELAS[tipo], { method: 'POST',
          headers: { ...cab, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(dados) });
        // História já gravada numa tentativa cuja resposta se perdeu (mesmo id): conta como enviada.
        if (!r.ok && !(tipo === 'história' && r.status === 409)) throw new Error(r.status);
        limpar(form, msg, msgOk); return true;
      } catch {
        if (antes || !CONFIG.email) { msg.className = 'msg erro'; msg.textContent = 'Não foi possível enviar agora. O que escreveu não se perdeu: tente de novo dentro de momentos.'; return false; }
      } finally { bt.disabled = false; }
    }
    if (!CONFIG.email) { msg.className = 'msg erro'; msg.textContent = 'O envio ainda não está ativo. Volte em breve: obrigado pelo interesse.'; return false; }
    location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Pensar Fluvial: ' + tipo) + '&body=' + encodeURIComponent(corpo);
    msg.className = 'msg ok'; msg.textContent = 'Abrimos o seu e-mail com as respostas: só falta carregar em enviar. Se não abrir, escreva para ' + CONFIG.email + '.';
    return false;
  }

  document.getElementById('f-q').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, fd = new FormData(f), msg = f.querySelector('.msg'), err = [];
    const pr = fd.get('prioridade'), mu = (fd.get('mudar') || '').trim(), pe = (fd.get('permanecer') || '').trim(), pq = (fd.get('pergunta') || '').trim(), em = (fd.get('email') || '').trim();
    if (!pr) err.push('escolha a principal prioridade');
    if (!mu && !pe && !pq) err.push('responda a pelo menos uma pergunta aberta');
    if (em && !emailOk(em)) err.push('verifique o e-mail');
    if (!fd.get('consent')) err.push('aceite a utilização das respostas');
    if (err.length) { msg.className = 'msg erro'; msg.textContent = 'Falta pouco: ' + err.join('; ') + '.'; return; }
    const tema = porId(fd.get('tema'));
    const dados = { perfil: fd.getAll('perfil'), prioridade: pr, tema: tema.titulo, pergunta: tema.perg, resposta: pq, mudar: mu, permanecer: pe, nome: (fd.get('nome') || '').trim(), email: em };
    enviar(f, 'questionário', dados, [
      'Ligação: ' + (dados.perfil.join(', ') || 'não indicada'), 'Prioridade: ' + pr, '',
      'Tema: ' + tema.titulo, tema.perg, pq || '-', '', 'O que deve mudar:', mu || '-', '', 'O que deve permanecer:', pe || '-',
      '', 'Nome: ' + (dados.nome || '-'), 'E-mail: ' + (em || '-')
    ].join('\n'), 'Obrigado. A sua contribuição foi recebida e será lida pela comissão.');
  });

  // História: fotografias reduzidas no aparelho (lado maior 1600 px, JPEG, no máximo 1 MB) antes do envio.
  // Envia-se sempre a fotografia redesenhada, nunca o ficheiro original, que pode trazer o local onde foi tirada.
  let histId = null;
  const fotos = [], fIn = document.getElementById('h-fotos'), fLista = document.getElementById('h-lista');
  async function reduzir(file){
    const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [.8, .65, .5, .35]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (!b || b.size <= 1e6 || q === .35) return b; }
  }
  function desenharFotos(aviso){
    fLista.innerHTML = fotos.map((f, i) => `<li><img src="${URL.createObjectURL(f.b)}" alt=""><span>${esc(f.n)}<br>${Math.round(f.b.size / 1024)} KB</span><button type="button" data-tirar="${i}">Remover</button></li>`).join('') + (aviso ? `<li class="fa">${aviso}</li>` : '');
    fIn.disabled = fotos.length >= 3;
  }
  fIn.addEventListener('change', async () => {
    let aviso = '';
    for (const f of [...fIn.files]) {
      if (fotos.length >= 3) { aviso = 'Só é possível enviar 3 fotografias.'; break; }
      try { const b = await reduzir(f); if (!b) throw 0; fotos.push({ n: f.name, b }); } catch { aviso = 'Não foi possível ler uma das fotografias. Experimente em JPG ou PNG.'; }
    }
    // Mudou o conjunto de fotografias: novo id, para nunca ficar uma história antiga com fotografias a menos.
    fotos.forEach(x => { x.ok = false; }); histId = null;
    fIn.value = ''; desenharFotos(aviso);
  });
  fLista.addEventListener('click', e => { const b = e.target.closest('[data-tirar]'); if (b) { fotos.splice(+b.dataset.tirar, 1); fotos.forEach(x => { x.ok = false; }); histId = null; desenharFotos(); } });

  document.getElementById('f-h').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, fd = new FormData(f), msg = f.querySelector('.msg'), err = [];
    const no = (fd.get('nome') || '').trim(), em = (fd.get('email') || '').trim(), hi = (fd.get('historia') || '').trim();
    if (!no) err.push('indique o nome');
    if (!emailOk(em)) err.push('indique um e-mail válido');
    if (hi.length < 20) err.push('escreva a sua história');
    if (!fd.get('idade')) err.push('confirme que tem 18 anos ou mais');
    if (!fd.get('consent')) err.push('aceite a utilização dos dados');
    if (fotos.length && !fd.get('direitos')) err.push('confirme que pode partilhar as fotografias');
    if (err.length) { msg.className = 'msg erro'; msg.textContent = 'Falta pouco: ' + err.join('; ') + '.'; return; }
    // O mesmo id em todas as tentativas: as fotografias vão para historias/<id>/1.jpg a 3.jpg e só depois se grava a linha.
    histId = histId || crypto.randomUUID();
    const dados = { id: histId, nome: no, email: em, epoca: (fd.get('epoca') || '').trim(), historia: hi, fotos: fotos.length, direitos_fotos: !!fd.get('direitos'), publicar: !!fd.get('publicar') };
    const subir = async () => {
      for (const [i, ft] of fotos.entries()) {
        if (ft.ok) continue;
        const r = await fetch(`${SB.url}/storage/v1/object/historias/${histId}/${i + 1}.jpg`, { method: 'POST', headers: { ...cab, 'Content-Type': 'image/jpeg' }, body: ft.b });
        // Fotografia já enviada numa tentativa anterior: o Supabase responde 400 com statusCode "409" no corpo.
        if (!r.ok && r.status !== 409 && String((await r.json().catch(() => ({}))).statusCode) !== '409') throw new Error(r.status);
        ft.ok = true;
      }
    };
    enviar(f, 'história', dados, '', 'Obrigado. A sua história foi recebida. Entramos em contacto antes de publicar o que quer que seja.', subir)
      .then(ok => { if (ok) { histId = null; fotos.length = 0; desenharFotos(); } });
  });

  document.getElementById('f-a').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, fd = new FormData(f), msg = f.querySelector('.msg'), err = [];
    const no = (fd.get('nome') || '').trim(), em = (fd.get('email') || '').trim();
    if (!no) err.push('indique o nome');
    if (!emailOk(em)) err.push('indique um e-mail válido');
    const so = (fd.get('socio') || '').replace(/\D/g, '').replace(/^0+/, '');
    if (!so || so.length > 7) err.push('indique um número de sócio válido');
    if (!fd.getAll('ajuda').length) err.push('escolha como gostaria de ajudar');
    if (!fd.get('idade')) err.push('confirme que tem 18 anos ou mais');
    if (!fd.get('consent')) err.push('aceite a utilização dos dados');
    if (err.length) { msg.className = 'msg erro'; msg.textContent = 'Falta pouco: ' + err.join('; ') + '.'; return; }
    const dados = { nome: no, email: em, socio: so, perfil: ['Sócio', ...fd.getAll('perfil')], ajuda: fd.getAll('ajuda'), publicar_nome: !!fd.get('publicar'), publicar_socio: !!fd.get('publicar'), info_candidatura: !!fd.get('candidatura'), mensagem: (fd.get('mensagem') || '').trim() };
    enviar(f, 'adesão', dados, [
      'Nome: ' + no, 'E-mail: ' + em, 'N.º de sócio: ' + (so || '-'), 'Ligação: ' + (dados.perfil.join(', ') || 'não indicada'),
      'Como ajudar: ' + dados.ajuda.join('; '), 'Publicar o nome na lista: ' + (dados.publicar_nome ? 'sim' : 'não'), '', 'Mensagem:', dados.mensagem || '-'
    ].join('\n'), 'Obrigado. Recebemos a sua adesão ao Pensar Fluvial. Se já tinha aderido, a sua adesão mantém-se.');
  });

  // Abrir sempre no topo. Os links internos deslocam a página sem mudar o endereço, para que recarregar não salte para uma secção.
  // Um endereço partilhado com #secção continua a abrir nessa secção.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const alvo = h => { try { return h.length > 1 ? document.querySelector(h) : null; } catch { return null; } };
  if (alvo(location.hash)) addEventListener('load', () => alvo(location.hash).scrollIntoView());
  else scrollTo(0, 0);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const t = alvo(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView(); }
  });
}
