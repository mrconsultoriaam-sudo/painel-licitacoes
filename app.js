'use strict';

const AREAS = {
  tecnologia: ['Tecnologia e informática', ['software', 'sistema de gestao', 'sistema informatizado', 'informatica', 'computador', 'notebook', 'tecnologia da informacao', 'licenca de uso', 'licenciamento de', 'rede logica', 'internet', 'impressora', 'servidor', 'nuvem', 'link de dados', 'telefonia', 'datacenter', ' ti ']],
  obras: ['Obras e engenharia', [' obra', 'engenharia', 'reforma', 'construcao', 'pavimentacao', 'manutencao predial', 'drenagem', 'ponte', 'asfalt', 'terraplenagem', 'rodovia', 'edificacao', 'saneamento', 'iluminacao publica']],
  saude: ['Saúde e medicamentos', ['medicament', 'hospitalar', 'saude', 'odontolog', 'laborator', 'exame', 'medico', 'enfermagem', 'ambulancia', 'farmac', 'ortese', 'protese', 'clinic']],
  alimentacao: ['Alimentação', ['aliment', 'merenda', 'refeic', 'lanche', 'agua mineral', 'cafe', 'carne', 'hortifrut', 'cesta basica', 'buffet', 'coffee']],
  limpeza: ['Limpeza, conservação e resíduos', ['limpeza', 'higiene', 'conservacao', 'copeiragem', 'dedetiza', 'residuo', 'lixo', 'coleta de']],
  veiculos: ['Veículos, combustível e transporte', ['veicul', 'combustivel', 'transporte', 'frete', 'pneu', 'embarcac', 'fluvial', 'passagens', 'aereo', 'onibus', 'motocicleta', 'lancha']],
  escritorio: ['Material de expediente e gráfica', ['expediente', 'material de escritorio', 'papel a4', 'toner', 'cartucho', 'grafic', 'impressos', 'carimbo']],
  mobiliario: ['Móveis e equipamentos', ['mobiliario', 'moveis', 'cadeira', 'ar condicionado', 'ar-condicionado', 'condicionador de ar', 'eletrodomestic', 'eletroeletronic', 'equipamento']],
  consultoria: ['Consultoria, assessoria e treinamento', ['consultoria', 'assessoria', 'contabil', 'auditoria', 'treinamento', 'capacitacao', 'juridic', 'advocat']],
  eventos: ['Eventos e comunicação', ['evento', 'publicidade', 'propaganda', 'comunicacao', 'sonorizacao', 'palco', 'show', 'decoracao', 'festiv', 'locacao de estrutura']],
  seguranca: ['Vigilância e segurança', ['vigilancia', 'seguranca patrimonial', 'monitoramento eletronico', 'cftv', 'cameras', 'alarme', 'portaria']],
  vestuario: ['Uniformes e EPI', ['uniforme', 'fardamento', 'vestuario', ' epi ', 'equipamento de protecao', 'calcado', ' botas']],
  educacao: ['Educação e material escolar', ['material didatico', 'escolar', 'livro', 'ensino', 'pedagog', 'educacao', 'creche']],
};

const $ = (id) => document.getElementById(id);
const norm = (s) => (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const endMs = (s) => s ? Date.parse(s + '-03:00') : NaN;
const fmtInt = (n) => n.toLocaleString('pt-BR');
const fmtBRL = (v) => (v == null || v === 0) ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtShort = (v) => {
  if (!v) return 'R$ 0';
  if (v >= 1e9) return 'R$ ' + (v / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bi';
  if (v >= 1e6) return 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi';
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
};
const fmtWhen = (s) => {
  const m = (s || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}h${m[5]}` : (s || '');
};
const PEQ = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'para']);
const SIGLAS = new Set(['AM', 'UFAM', 'IFAM', 'SAAE', 'UGPE', 'SESC', 'SENAC', 'DNIT', 'TRE', 'TRT', 'SEMSA', 'FMT', 'CEMA', 'FCECON', 'INSS', 'ALEAM']);
const nomeBonito = (s) => {
  if (!s || s !== s.toUpperCase()) return s || '';
  return s.toLowerCase().split(/\s+/).map((w, i) => {
    const up = w.toUpperCase();
    if (SIGLAS.has(up.replace(/[^A-Z]/g, ''))) return up;
    if (i > 0 && PEQ.has(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
};
const safeUrl = (u) => /^https?:\/\//i.test(u || '') ? u : null;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const areasOf = (r) => {
  if (r._areas) return r._areas;
  const t = ' ' + norm(r.objeto) + ' ';
  const out = Object.entries(AREAS).filter(([, [, kws]]) => kws.some((k) => t.includes(k))).map(([k]) => k);
  return (r._areas = out.length ? out : ['outras']);
};
const areaName = (k) => k === 'outras' ? 'Outras' : (AREAS[k] ? AREAS[k][0] : 'Qualquer área');
const matchAlert = (r, a) => {
  if (a.area && !areasOf(r).includes(a.area)) return false;
  if (a.municipio && r.municipio !== a.municipio) return false;
  const terms = (a.palavras || '').split(',').map((s) => norm(s).trim()).filter(Boolean);
  if (!terms.length) return true;
  const hay = norm([r.resumo, r.objeto, r.orgao, r.municipio].join(' '));
  return terms.some((t) => t.split(/\s+/).every((w) => hay.includes(w)));
};

// ---- estado salvo neste aparelho ----
const store = {
  get(k, d) { try { const v = localStorage.getItem('lic:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lic:' + k, JSON.stringify(v)); } catch {} },
};
let alertas = store.get('alertas', []);
let vistos = null;
let novos = new Set();
let DATA = [];

const PAGE = 25;
const S = { q: '', area: '', municipio: '', modalidade: '', esfera: '', plataforma: '', quick: '', ordem: 'prazo', alerta: null, limite: PAGE, aberto: null };
const FILTROS = ['area', 'municipio', 'modalidade', 'esfera', 'plataforma'];

const uniq = (field) => [...new Set(DATA.map((r) => r[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const areaKeys = [...Object.keys(AREAS), 'outras'];
function fillSelect(sel, todos, vals, labelFn) {
  sel.replaceChildren(new Option(todos, ''), ...vals.map((v) => new Option(labelFn ? labelFn(v) : v, v)));
}
const diasAte = (r) => (endMs(r.encerramento_propostas) - Date.now()) / 864e5;
const describeAlert = (a) => [a.area ? areaName(a.area) : null, a.municipio || null, a.palavras ? `“${a.palavras}”` : null].filter(Boolean).join(' · ') || 'Tudo';

// ---- abas ----
function showTab(name, push = true) {
  if (!['oportunidades', 'alertas', 'visao'].includes(name)) name = 'oportunidades';
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'tab-' + name; });
  if (push && location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  window.scrollTo(0, 0);
}

// ---- oportunidades ----
function filtered() {
  const q = norm(S.q).trim();
  let out = DATA.filter((r) => {
    if (S.alerta && !matchAlert(r, S.alerta)) return false;
    if (S.quick === 'novas' && !novos.has(r.id)) return false;
    if (S.quick === '7') { const d = diasAte(r); if (!(d >= 0 && d <= 7)) return false; }
    for (const f of FILTROS) {
      if (!S[f]) continue;
      if (f === 'area' ? !areasOf(r).includes(S.area) : r[f] !== S[f]) return false;
    }
    if (q) {
      const hay = norm([r.resumo, r.objeto, r.orgao, r.municipio, r.plataforma].join(' '));
      const sin = q === 'aleam' ? 'assembleia legislativa do estado do amazonas' : null;
      if (!q.split(/\s+/).every((w) => hay.includes(w)) && !(sin && hay.includes(sin))) return false;
    }
    return true;
  });
  if (S.ordem === 'valor') out = out.slice().sort((a, b) => (b.valor_estimado || 0) - (a.valor_estimado || 0));
  else if (S.ordem === 'recentes') out = out.slice().sort((a, b) => (b.publicacao || '').localeCompare(a.publicacao || ''));
  return out;
}

function dueBox(r) {
  const d = diasAte(r);
  const box = el('div', 'due');
  if (isNaN(d)) { box.append(el('b', null, '—')); return box; }
  if (d < 0) { box.append(el('b', null, '0'), el('span', null, 'encerrada')); return box; }
  if (d <= 7) box.classList.add('soon');
  if (d < 1) { box.append(el('b', null, 'Hoje'), el('span', null, fmtWhen(r.encerramento_propostas).slice(11))); return box; }
  const n = Math.floor(d);
  box.append(el('b', null, String(n)), el('span', null, n === 1 ? 'dia' : 'dias'));
  return box;
}

function itemCard(r) {
  const it = el('article', 'item'); it.tabIndex = 0;
  const main = el('div');
  main.append(el('div', 'title', r.resumo || r.objeto.slice(0, 90)));
  main.append(el('div', 'sub', `${nomeBonito(r.orgao)} · ${r.municipio}`));
  const tags = el('div', 'tags');
  if (novos.has(r.id)) tags.append(el('span', 'tag new', 'Nova'));
  if (r.situacao && r.situacao !== 'Divulgada no PNCP') tags.append(el('span', 'tag off', r.situacao));
  tags.append(el('span', 'tag', r.modalidade.replace(' - ', ' ')));
  if (areasOf(r)[0] !== 'outras') tags.append(el('span', 'tag', areaName(areasOf(r)[0])));
  main.append(tags);
  const val = el('div', 'value', r.valor_estimado ? fmtShort(r.valor_estimado) : '—');
  val.append(el('small', null, r.valor_estimado ? 'estimado' : 'valor sigiloso ou não informado'));
  it.append(dueBox(r), main, val);
  const toggle = () => {
    S.aberto = S.aberto === r.id ? null : r.id;
    const open = it.querySelector('.details');
    document.querySelectorAll('.item .details').forEach((d) => d.remove());
    if (open) return;
    it.append(detailsOf(r));
  };
  it.addEventListener('click', (e) => { if (e.target.closest('.details')) return; toggle(); });
  it.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === it) { e.preventDefault(); toggle(); } });
  if (S.aberto === r.id) it.append(detailsOf(r));
  return it;
}

function detailsOf(r) {
  const d = el('div', 'details');
  d.append(el('p', null, r.objeto));
  const dl = el('dl');
  const row = (k, v) => { if (!v) return; dl.append(el('dt', null, k), el('dd', null, v)); };
  row('Propostas até', fmtWhen(r.encerramento_propostas));
  row('Valor estimado', r.valor_estimado ? fmtBRL(r.valor_estimado) : 'Não informado');
  row('Plataforma', r.plataforma);
  row('Modalidade', r.modalidade + (r.srp ? ' · Registro de preços' : ''));
  row('Esfera', r.esfera);
  row('Áreas', areasOf(r).map(areaName).join(', '));
  row('Publicada', r.publicacao ? r.publicacao.split('-').reverse().join('/') : '');
  d.append(dl);
  const act = el('div', 'actions');
  const link = (u, t, cls) => { const s = safeUrl(u); if (!s) return; const a = el('a', cls, t); a.href = s; a.target = '_blank'; a.rel = 'noopener'; act.append(a); };
  link(r.link_edital, 'Ver edital no PNCP', 'btn');
  link(r.link_plataforma, 'Abrir na plataforma', 'btn ghost');
  d.append(act);
  return d;
}

function renderList() {
  const f = filtered();
  const n = FILTROS.filter((k) => S[k]).length;
  $('pill-filtros').hidden = !n; $('pill-filtros').textContent = n;
  $('contagem').textContent = `${fmtInt(f.length)} ${f.length === 1 ? 'licitação' : 'licitações'}`;
  const ban = $('alerta-ativo');
  ban.hidden = !S.alerta;
  if (S.alerta) {
    const x = el('button', 'link', 'Sair do alerta'); x.onclick = () => { S.alerta = null; renderList(); };
    ban.replaceChildren(el('span', null, 'Alerta: ' + describeAlert(S.alerta)), x);
  }
  const box = $('cards'); box.replaceChildren();
  if (!f.length) { box.append(el('div', 'empty', 'Nenhuma licitação encontrada. Tente outra busca ou limpe os filtros.')); $('mais').hidden = true; return; }
  for (const r of f.slice(0, S.limite)) box.append(itemCard(r));
  $('mais').hidden = f.length <= S.limite;
  $('mais').textContent = `Mostrar mais (${fmtInt(f.length - S.limite)} restantes)`;
}
const rerender = () => { S.limite = PAGE; S.aberto = null; renderList(); };

// ---- alertas ----
function renderAlerts() {
  const tot = alertas.reduce((s, a) => s + DATA.filter((r) => novos.has(r.id) && matchAlert(r, a)).length, 0);
  $('pill-alertas').hidden = !tot; $('pill-alertas').textContent = tot;
  const box = $('lista-alertas'); box.replaceChildren();
  if (!alertas.length) { box.append(el('div', 'empty', 'Você ainda não tem alertas. Crie o primeiro acima.')); return; }
  alertas.forEach((al, i) => {
    const hits = DATA.filter((r) => matchAlert(r, al));
    const nNovos = hits.filter((r) => novos.has(r.id)).length;
    const n7 = hits.filter((r) => { const d = diasAte(r); return d >= 0 && d <= 7; }).length;
    const b = el('div', 'alert');
    const main = el('div', 'alert-main');
    main.append(el('div', 'title', describeAlert(al)));
    const ver = el('button', 'link', 'Ver licitações →');
    ver.onclick = () => { resetFiltros(); S.alerta = al; rerender(); showTab('oportunidades'); };
    main.append(ver);
    const stats = el('div', 'alert-stats');
    const st = (n, l, cls) => { const d = el('div', cls); d.append(el('b', 'alert-n', fmtInt(n)), el('span', null, l)); return d; };
    stats.append(st(hits.length, 'abertas'), st(nNovos, 'novas', nNovos ? 'hot' : ''), st(n7, 'fecham em 7 dias'));
    const del = el('button', 'iconbtn', 'Excluir'); del.setAttribute('aria-label', 'Excluir alerta');
    del.onclick = () => { alertas.splice(i, 1); store.set('alertas', alertas); if (S.alerta === al) S.alerta = null; renderAlerts(); renderList(); };
    b.append(main, stats, del);
    box.append(b);
  });
}

// ---- visão geral ----
function bars(box, rows, onPick) {
  box.replaceChildren();
  const top = rows.slice(0, 8);
  const max = Math.max(1, ...top.map((r) => r.qtd));
  for (const r of top) {
    const row = el('button', 'bar-row'); row.type = 'button';
    const lab = el('span', 'bar-label', r.label); lab.title = r.label;
    const track = el('span', 'bar-track'); const fill = el('span', 'bar-fill');
    fill.style.width = `calc((100% - 3em) * ${r.qtd / max})`;
    track.append(fill, el('span', null, fmtInt(r.qtd)));
    row.append(lab, track);
    row.onclick = () => onPick(r.key);
    box.append(row);
  }
}
const countBy = (fn) => {
  const m = new Map();
  for (const r of DATA) for (const k of [].concat(fn(r))) m.set(k, (m.get(k) || 0) + 1);
  return [...m].map(([key, qtd]) => ({ key, qtd })).sort((a, b) => b.qtd - a.qtd);
};
function pick(field, value) {
  resetFiltros(); S[field] = value; $('f-' + field).value = value;
  rerender(); showTab('oportunidades');
}
function renderOverview() {
  const n7 = DATA.filter((r) => { const d = diasAte(r); return d >= 0 && d <= 7; }).length;
  const valor = DATA.reduce((s, r) => s + (typeof r.valor_estimado === 'number' ? r.valor_estimado : 0), 0);
  $('k-total').textContent = fmtInt(DATA.length);
  $('k-7d').textContent = fmtInt(n7);
  $('k-valor').textContent = fmtShort(valor);
  $('k-novas').textContent = vistos ? fmtInt(novos.size) : '—';
  if (!vistos) $('k-novas-l').textContent = 'novas (a contagem começa na próxima visita)';
  $('lede').textContent = `Há ${fmtInt(DATA.length)} licitações recebendo propostas no Amazonas, e ${fmtInt(n7)} delas encerram nos próximos 7 dias.`;
  bars($('b-area'), countBy((r) => areasOf(r)).map((x) => ({ ...x, label: areaName(x.key) })), (k) => pick('area', k));
  bars($('b-municipio'), countBy((r) => r.municipio || '').filter((x) => x.key).map((x) => ({ ...x, label: x.key })), (k) => pick('municipio', k));
  bars($('b-plataforma'), countBy((r) => r.plataforma || '').filter((x) => x.key).map((x) => ({ ...x, label: x.key })), (k) => pick('plataforma', k));
}

function resetFiltros() {
  for (const f of FILTROS) { S[f] = ''; $('f-' + f).value = ''; }
  S.q = ''; $('busca').value = ''; S.alerta = null;
  setQuick('');
}
function setQuick(v) {
  S.quick = v;
  document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.quick === v));
}

function setupControls() {
  fillSelect($('f-area'), 'Todas', areaKeys, areaName);
  fillSelect($('alerta-area'), 'Qualquer área', areaKeys, areaName);
  fillSelect($('f-municipio'), 'Todas', uniq('municipio'));
  fillSelect($('alerta-municipio'), 'Qualquer cidade', uniq('municipio'));
  fillSelect($('f-modalidade'), 'Todas', uniq('modalidade'));
  fillSelect($('f-esfera'), 'Todas', uniq('esfera'));
  fillSelect($('f-plataforma'), 'Todas', uniq('plataforma'));
  for (const f of FILTROS) $('f-' + f).addEventListener('change', () => { S[f] = $('f-' + f).value; S.alerta = null; rerender(); });
  $('btn-filtros').addEventListener('click', () => {
    const box = $('filterbox'); box.hidden = !box.hidden; $('btn-filtros').setAttribute('aria-expanded', String(!box.hidden));
  });
  $('limpar').addEventListener('click', () => { resetFiltros(); rerender(); });
  document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => { setQuick(c.dataset.quick); rerender(); }));
  $('ordem').addEventListener('change', () => { S.ordem = $('ordem').value; rerender(); });
  $('mais').addEventListener('click', () => { S.limite += PAGE; renderList(); });
  let t; $('busca').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = $('busca').value; S.alerta = null; rerender(); }, 200); });
  $('form-alerta').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const a = { area: $('alerta-area').value, municipio: $('alerta-municipio').value, palavras: $('alerta-palavras').value.trim(), criado_em: new Date().toISOString() };
    if (!a.area && !a.municipio && !a.palavras) { $('alerta-msg').hidden = false; return; }
    $('alerta-msg').hidden = true;
    alertas.push(a); store.set('alertas', alertas);
    $('alerta-palavras').value = ''; $('alerta-area').value = ''; $('alerta-municipio').value = '';
    renderAlerts();
  });
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.tab)));
  window.addEventListener('hashchange', () => showTab(location.hash.slice(1), false));
}

async function load() {
  showTab(location.hash.slice(1) || 'oportunidades', false);
  try {
    const res = await fetch('data/licitacoes.json', { cache: 'no-cache' });
    const j = await res.json();
    DATA = j.rows || [];
    const gerado = (j.meta || []).find((m) => m.label === 'Gerado em');
    if (gerado) $('atualizado').textContent = 'Atualizado em ' + new Date(gerado.value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '. Novas atualizações às segundas, quartas e sextas de manhã.';
  } catch (e) {
    $('cards').replaceChildren(el('div', 'empty', 'Não foi possível carregar as licitações. Verifique a conexão e recarregue a página.'));
    return;
  }
  vistos = store.get('vistos', null);
  if (vistos) { const set = new Set(vistos); novos = new Set(DATA.filter((r) => !set.has(r.id)).map((r) => r.id)); }
  store.set('vistos', DATA.map((r) => r.id));
  setupControls();
  renderList(); renderAlerts(); renderOverview();
}

// ---- app instalável ----
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('instalar').hidden = false; });
$('instalar').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('instalar').hidden = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

load();
