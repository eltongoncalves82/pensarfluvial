// FUNCIONAMENTO DO SITE. Os textos estão em conteudos.js e o design em estilos.css.
{
  // CONFIGURAÇÃO
  // email: endereço do movimento (recebe respostas por e-mail e aparece no rodapé).
  // supabase: endereço do projeto e chave pública ("sb_publishable_..."), que só permite enviar respostas, nunca lê-las.
  //           NUNCA colocar aqui uma chave secreta ("sb_secret_..." ou "service_role"). Vazio = abre o e-mail com o texto preenchido.
  const CONFIG = { email: "info@pensarfluvial.pt", url: "https://pensarfluvial.pt/",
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

  // Roteiro
  {
    const rot = document.getElementById('rot');
    rot.innerHTML = QZ.map((q, i) => {
      const feita = HOJE > q.b, ag = HOJE >= q.a && HOJE <= q.b;
      const st = feita ? 'Concluída' : ag ? 'A decorrer' : 'Próxima';
      return `<li class="q${ag ? ' atual' : ''}${feita ? ' feita' : ''}">
        <div class="topo"><span class="data">${curta(q.a)} – ${curta(q.b)}</span><span class="st">${st}</span></div>
        <h3>${i + 1}. ${esc(q.titulo)}</h3><p>${esc(q.resumo)}</p>
        <p class="pq">${esc(q.perg)}</p>
        <div class="lk"><a href="#participar" data-modo="questionario" data-tema="${q.id}">Responder</a><a href="#publicacoes" data-ver="${q.id}">Publicações</a><a href="${calLink(q)}" target="_blank" rel="noopener">Calendário</a></div>
      </li>`;
    }).join('');
    const total = (QZ.at(-1).b - QZ[0].a) / DIA + 1;
    const feito = antes ? 0 : Math.min(total, (HOJE - QZ[0].a) / DIA + 1);
    document.getElementById('prog-barra').style.width = (feito / total * 100) + '%';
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
    const itens = [...lista.children];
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
    ul.innerHTML = FUNDADORES.map((f, i) => f.nome ? `<li class="pessoa">${fotoEl(f, 'foto')}<h3>${esc(f.nome)}</h3>
        <div class="mods">${(f.desportivo || []).map(d => `<span>${esc(d[0])}</span>`).join('')}</div>
        <p>${esc(f.desportivo?.[0]?.[1] || '')}</p>
        <button class="btn btn-verde" type="button" data-cv="${i}">Ver CV</button></li>`
      : `<li class="pessoa vaga"><span class="foto" aria-hidden="true">?</span><h3>A apresentar em breve</h3><p>Fundador ${i + 1} de ${FUNDADORES.length}</p></li>`).join('');
    const dlg = document.getElementById('cv');
    ul.addEventListener('click', e => {
      const b = e.target.closest('[data-cv]'); if (!b) return;
      const f = FUNDADORES[+b.dataset.cv];
      document.getElementById('cv-foto').innerHTML = fotoEl(f, 'foto');
      document.getElementById('cv-nome').textContent = f.nome;
      document.getElementById('cv-papel').textContent = f.papel || 'Fundador do Pensar Fluvial';
      const pr = f.profissional || {};
      const prof = document.getElementById('cv-prof'); prof.textContent = '';
      const p = document.createElement('p'); p.style.margin = '0'; p.style.color = 'var(--cinza)';
      p.textContent = pr.texto || '';
      if (pr.link && /^https:\/\//.test(pr.link)) { const a = document.createElement('a'); a.href = pr.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' ' + pr.link.replace(/^https:\/\//, ''); a.style.fontWeight = '700'; p.appendChild(a); }
      prof.appendChild(p);
      document.getElementById('cv-desp').innerHTML = (f.desportivo || []).map(d => `<li><b>${esc(d[0])}</b><span>${esc(d[1])}</span></li>`).join('');
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
    document.getElementById('cv-fechar').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  // Quem somos: aderentes
  {
    const fundNomes = new Set(FUNDADORES.filter(f => f.nome).map(f => f.nome.toLowerCase()));
    const lista = [...ADERENTES].map(n => ({ n: String(n).trim() })).filter(x => x.n)
      .sort((a, b) => (fundNomes.has(b.n.toLowerCase()) - fundNomes.has(a.n.toLowerCase())) || a.n.localeCompare(b.n, 'pt'));
    const el = document.getElementById('ader-lista'), q = document.getElementById('ader-q');
    const nEl = document.getElementById('ader-n'), nT = document.getElementById('ader-n-t');
    nEl.textContent = lista.length;
    nT.textContent = lista.length === 1 ? 'pessoa juntou-se ao movimento' : 'pessoas juntaram-se ao movimento';
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function desenhar(){
      if (!lista.length) { el.innerHTML = '<div class="ader-vazio">A lista abre com as primeiras adesões.<br><a class="btn btn-verde" href="#participar" data-modo="aderir">Juntar-me ao movimento</a></div>'; q.disabled = true; return; }
      const t = norm(q.value.trim());
      const vis = lista.filter(x => !t || norm(x.n).includes(t));
      el.innerHTML = vis.length ? `<table class="tab-ader"><thead><tr><th>Nome</th></tr></thead><tbody>${vis.map(x => `<tr${fundNomes.has(x.n.toLowerCase()) ? ' class="fundador"' : ''}><td>${esc(x.n)}</td></tr>`).join('')}</tbody></table>` : '<p class="ader-vazio">Ninguém com esse nome.</p>';
    }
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
  const ativarModo = tabs('.modo');

  // Tema e pergunta da quinzena no questionário
  const selTema = document.getElementById('q-tema');
  const pergL = document.getElementById('q-perg-l');
  selTema.innerHTML = QZ.map((q, i) => `<option value="${q.id}">${i + 1}. ${esc(q.titulo)}${q === atual && !antes && !depois ? ' (em discussão)' : ''}</option>`).join('');
  const porId = id => QZ.find(q => q.id === id);
  function setTema(id){ selTema.value = id; pergL.textContent = porId(id).perg; }
  selTema.addEventListener('change', () => setTema(selTema.value));
  setTema(atual.id);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-modo]');
    if (!a) return;
    ativarModo(document.getElementById(a.dataset.modo === 'aderir' ? 'm-a' : 'm-q'));
    if (a.dataset.tema) setTema(a.dataset.tema);
    else if (a.hasAttribute('data-tema-atual')) setTema(atual.id);
    if (a.dataset.ajuda === 'historia') document.getElementById('a-h4').checked = true;
  });

  // Contadores
  document.querySelectorAll('.cont').forEach(c => {
    const ta = document.getElementById(c.dataset.for);
    const up = () => { c.textContent = ta.value.length + ' / 500'; };
    ta.addEventListener('input', up); up();
  });

  // Partilhar
  {
    const link = CONFIG.url || location.href.split('#')[0];
    const texto = 'Pensar Fluvial: Honrar a História. Construir o Futuro. Um movimento de sócios, atletas e famílias para pensar o clube da próxima década. Junte-se à conversa:';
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
  async function enviar(form, tipo, dados, corpo, msgOk){
    const msg = form.querySelector('.msg');
    if (CONFIG.supabase.url && CONFIG.supabase.chave) {
      try {
        const r = await fetch(CONFIG.supabase.url + '/rest/v1/' + (tipo === 'adesão' ? 'adesoes' : 'respostas'), { method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: CONFIG.supabase.chave, Prefer: 'return=minimal' }, body: JSON.stringify(dados) });
        if (!r.ok) throw new Error(r.status);
        msg.className = 'msg ok'; msg.textContent = msgOk; form.reset(); setTema(atual.id);
        form.querySelectorAll('.cont').forEach(c => { c.textContent = '0 / 500'; });
        return;
      } catch { if (!CONFIG.email) { msg.className = 'msg erro'; msg.textContent = 'Não foi possível enviar agora. Tente de novo dentro de momentos.'; return; } }
    }
    if (!CONFIG.email) { msg.className = 'msg erro'; msg.textContent = 'O envio ainda não está ativo. Volte em breve: obrigado pelo interesse.'; return; }
    location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Pensar Fluvial: ' + tipo) + '&body=' + encodeURIComponent(corpo);
    msg.className = 'msg ok'; msg.textContent = 'Abrimos o seu e-mail com as respostas: só falta carregar em enviar. Se não abrir, escreva para ' + CONFIG.email + '.';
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

  document.getElementById('f-a').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, fd = new FormData(f), msg = f.querySelector('.msg'), err = [];
    const no = (fd.get('nome') || '').trim(), em = (fd.get('email') || '').trim();
    if (!no) err.push('indique o nome');
    if (!emailOk(em)) err.push('indique um e-mail válido');
    if (!fd.getAll('ajuda').length) err.push('escolha como gostaria de ajudar');
    if (!fd.get('idade')) err.push('confirme que tem 18 anos ou mais');
    if (!fd.get('consent')) err.push('aceite a utilização dos dados');
    if (err.length) { msg.className = 'msg erro'; msg.textContent = 'Falta pouco: ' + err.join('; ') + '.'; return; }
    const so = (fd.get('socio') || '').trim();
    const dados = { nome: no, email: em, socio: so, perfil: fd.getAll('perfil'), ajuda: fd.getAll('ajuda'), publicar_nome: !!fd.get('publicar'), mensagem: (fd.get('mensagem') || '').trim() };
    enviar(f, 'adesão', dados, [
      'Nome: ' + no, 'E-mail: ' + em, 'N.º de sócio: ' + (so || '-'), 'Ligação: ' + (dados.perfil.join(', ') || 'não indicada'),
      'Como ajudar: ' + dados.ajuda.join('; '), 'Publicar o nome na lista: ' + (dados.publicar_nome ? 'sim' : 'não'), '', 'Mensagem:', dados.mensagem || '-'
    ].join('\n'), 'Obrigado por se juntar ao Pensar Fluvial. Entraremos em contacto em breve.');
  });
}

