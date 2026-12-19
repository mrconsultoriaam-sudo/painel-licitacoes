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
let vistos = null; // ids conhecidos da visita anterior
let novos = new Set();

const S = { q: '', area: '', municipio: '', modalidade: '', esfera: '', plataforma: '', prazo: '', soNovas: false, alerta: null };
let DATA = [];

function fillSelect(sel, todos, vals, labelFn) {
  const cur = sel.value;
  sel.replaceChildren(new Option(todos, ''), ...vals.map((v) => new Option(labelFn ? labelFn(v) : v, v)));
  sel.value = vals.includes(cur) ? cur : '';
}
const uniq = (field) => [...new Set(DATA.map((r) => r[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const areaKeys = [...Object.keys(AREAS), 'outras'];

function filtered() {
  const q = norm(S.q).trim();
  const agora = Date.now();
  const lim = S.prazo ? agora + Number(S.prazo) * 864e5 : Infinity;
  return DATA.filter((r) => {
    if (S.alerta && !matchAlert(r, S.alerta)) return false;
    if (S.soNovas && !novos.has(r.id)) return false;
    if (S.area && !areasOf(r).includes(S.area)) return false;
    if (S.municipio && r.municipio !== S.municipio) return false;
    if (S.modalidade && r.modalidade !== S.modalidade) return false;
    if (S.esfera && r.esfera !== S.esfera) return false;
    if (S.plataforma && r.plataforma !== S.plataforma) return false;
    if (S.prazo) { const t = endMs(r.encerramento_propostas); if (!(t >= agora && t <= lim)) return false; }
    if (q) {
      const hay = norm([r.resumo, r.objeto, r.orgao, r.municipio, r.plataforma].join(' '));
      const sin = q === 'aleam' ? 'assembleia legislativa do estado do amazonas' : null;
      if (!q.split(/\s+/).every((w) => hay.includes(w)) && !(sin && hay.includes(sin))) return false;
    }
    return true;
  });
}

function linksOf(r, box) {
  const add = (u, t) => { const s = safeUrl(u); if (!s) return; const a = el('a', null, t); a.href = s; a.target = '_blank'; a.rel = 'noopener'; box.append(a); };
  add(r.link_edital, 'Edital no PNCP');
  add(r.link_plataforma, 'Na plataforma');
}

function renderList() {
  const f = filtered();
  let txt = `Mostrando ${fmtInt(f.length)} de ${fmtInt(DATA.length)} licitações`;
  if (S.alerta) txt += ` (alerta: ${describeAlert(S.alerta)}). Mude um filtro para sair do alerta.`; else txt += '.';
  $('contagem').textContent = txt;
  const tb = $('tbody'), cards = $('cards');
  tb.replaceChildren(); cards.replaceChildren();
  if (!f.length) {
    const tr = tb.insertRow(); const td = tr.insertCell(); td.colSpan = 8; td.className = 'empty'; td.textContent = 'Nenhuma licitação com esses filtros.';
    cards.append(el('p', 'empty', 'Nenhuma licitação com esses filtros.'));
    return;
  }
  const agora = Date.now();
  for (const r of f) {
    const dias = (endMs(r.encerramento_propostas) - agora) / 864e5;
    const soon = dias >= 0 && dias <= 7;
    const isNew = novos.has(r.id);
    // tabela
    const tr = tb.insertRow();
    const c1 = tr.insertCell(); c1.className = 'when' + (soon ? ' soon' : ''); c1.textContent = fmtWhen(r.encerramento_propostas);
    if (r.situacao && r.situacao !== 'Divulgada no PNCP') c1.append(el('div', 'muted', r.situacao));
    const c2 = tr.insertCell(); c2.className = 'org'; c2.textContent = r.orgao; c2.append(el('div', 'muted', [r.municipio, r.esfera].filter(Boolean).join(' · ')));
    const c3 = tr.insertCell(); c3.className = 'resumo'; c3.textContent = r.resumo || '—'; if (isNew) c3.append(el('span', 'new', 'NOVA'));
    const c4 = tr.insertCell(); c4.className = 'obj'; c4.append(el('div', 'clamp', r.objeto));
    for (const k of areasOf(r)) c4.append(el('span', 'tag', areaName(k)));
    tr.insertCell().textContent = r.modalidade + (r.srp ? ' (SRP)' : '');
    const c6 = tr.insertCell(); c6.className = 'num'; c6.textContent = fmtBRL(r.valor_estimado);
    tr.insertCell().textContent = r.plataforma || '—';
    const c8 = tr.insertCell(); c8.className = 'links'; linksOf(r, c8);
    // cartão (celular)
    const cd = el('div', 'ccard');
    const h = el('div', 'resumo', r.resumo || r.objeto.slice(0, 80)); if (isNew) h.append(el('span', 'new', 'NOVA'));
    cd.append(h, el('div', 'meta', `${r.orgao} · ${r.municipio}`));
    const row = el('div', 'row');
    row.append(el('span', soon ? 'soon' : '', 'Encerra ' + fmtWhen(r.encerramento_propostas)), el('span', null, r.modalidade), el('span', null, fmtBRL(r.valor_estimado)), el('span', 'muted', r.plataforma || ''));
    cd.append(row);
    const lk = el('div', 'row'); linksOf(r, lk); cd.append(lk);
    cards.append(cd);
  }
}

function bars(box, rows, key) {
  box.replaceChildren();
  const top = rows.slice(0, 10);
  const max = Math.max(1, ...top.map((r) => r.qtd));
  for (const r of top) {
    const row = el('div', 'bar-row');
    const lab = el('div', 'bar-label', r[key]); lab.title = r[key];
    const track = el('div', 'bar-track'); const fill = el('div', 'bar-fill');
    fill.style.width = `calc((100% - 3em) * ${r.qtd / max})`;
    track.append(fill, el('span', null, fmtInt(r.qtd)));
    row.append(lab, track); box.append(row);
  }
}
const countBy = (fn, key) => {
  const m = new Map();
  for (const r of DATA) for (const k of [].concat(fn(r))) m.set(k, (m.get(k) || 0) + 1);
  return [...m].map(([k, qtd]) => ({ [key]: k, qtd })).sort((a, b) => b.qtd - a.qtd);
};

function describeAlert(a) {
  return [a.area ? areaName(a.area) : null, a.municipio || null, a.palavras || null].filter(Boolean).join(' · ') || 'Tudo';
}

function renderAlerts() {
  const box = $('lista-alertas'); box.replaceChildren();
  if (!alertas.length) { box.append(el('p', 'empty', 'Nenhum alerta ainda. Crie o primeiro acima.')); return; }
  const limNovo = Date.now() - 7 * 864e5;
  alertas.forEach((al, i) => {
    const hits = DATA.filter((r) => matchAlert(r, al));
    const nNovos = hits.filter((r) => novos.has(r.id)).length;
    const n7 = hits.filter((r) => r.publicacao && Date.parse(r.publicacao + 'T00:00:00-03:00') >= limNovo).length;
    const b = el('div', 'alert');
    const nm = el('div', 'alert-name'); nm.append(el('b', null, describeAlert(al)));
    const ver = el('button', 'btn-sec', 'Ver na lista'); ver.type = 'button';
    ver.onclick = () => {
      Object.assign(S, { area: '', municipio: '', q: '', alerta: al });
      ['f-area', 'f-municipio'].forEach((id) => { $(id).value = ''; }); $('busca').value = '';
      renderList(); $('lista').scrollIntoView({ behavior: 'smooth' });
    };
    const del = el('button', 'btn-sec', 'Excluir'); del.type = 'button';
    del.onclick = () => { alertas.splice(i, 1); store.set('alertas', alertas); if (S.alerta === al) { S.alerta = null; renderList(); } renderAlerts(); };
    b.append(nm, el('span', null, `${fmtInt(hits.length)} abertas`),
      el('span', nNovos ? 'hot' : 'muted', `${nNovos} novas desde a última visita`),
      el('span', 'muted', `${n7} publicadas em 7 dias`), ver, del);
    box.append(b);
  });
}

function renderAll() {
  const agora = Date.now(), lim = agora + 7 * 864e5;
  const n7 = DATA.filter((r) => { const t = endMs(r.encerramento_propostas); return t >= agora && t <= lim; }).length;
  const valor = DATA.reduce((s, r) => s + (typeof r.valor_estimado === 'number' ? r.valor_estimado : 0), 0);
  $('k-total').textContent = fmtInt(DATA.length);
  $('k-7d').textContent = fmtInt(n7);
  $('k-valor').textContent = fmtShort(valor);
  $('k-novas').textContent = vistos ? fmtInt(novos.size) : '—';
  $('k-novas-sub').textContent = vistos ? 'Desde a última vez que você abriu neste aparelho' : 'Primeira visita neste aparelho';
  $('lede').textContent = `Há ${fmtInt(DATA.length)} licitações recebendo propostas no estado, e ${fmtInt(n7)} delas encerram nos próximos 7 dias.`;
  bars($('b-area'), countBy((r) => areasOf(r).map(areaName), 'k'), 'k');
  bars($('b-municipio'), countBy((r) => r.municipio || 'Não informada', 'k'), 'k');
  bars($('b-plataforma'), countBy((r) => r.plataforma || 'Não informada', 'k'), 'k');
  renderAlerts();
  renderList();
}

function setupControls() {
  const areaVals = areaKeys;
  fillSelect($('f-area'), 'Todas as áreas', areaVals, areaName);
  fillSelect($('alerta-area'), 'Qualquer área', areaVals, areaName);
  fillSelect($('f-municipio'), 'Todas as cidades', uniq('municipio'));
  fillSelect($('alerta-municipio'), 'Qualquer cidade', uniq('municipio'));
  fillSelect($('f-modalidade'), 'Todas as modalidades', uniq('modalidade'));
  fillSelect($('f-esfera'), 'Todas as esferas', uniq('esfera'));
  fillSelect($('f-plataforma'), 'Todas as plataformas', uniq('plataforma'));
  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, () => { S[key] = $(id).value; S.alerta = null; renderList(); });
  bind('f-area', 'area'); bind('f-municipio', 'municipio'); bind('f-modalidade', 'modalidade');
  bind('f-esfera', 'esfera'); bind('f-plataforma', 'plataforma'); bind('f-prazo', 'prazo');
  $('f-novas').addEventListener('change', () => { S.soNovas = $('f-novas').checked; renderList(); });
  let t; $('busca').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = $('busca').value; S.alerta = null; renderList(); }, 200); });
  $('form-alerta').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const a = { area: $('alerta-area').value, municipio: $('alerta-municipio').value, palavras: $('alerta-palavras').value.trim(), criado_em: new Date().toISOString() };
    if (!a.area && !a.municipio && !a.palavras) { $('alerta-msg').hidden = false; return; }
    $('alerta-msg').hidden = true;
    alertas.push(a); store.set('alertas', alertas); $('alerta-palavras').value = '';
    renderAlerts();
  });
}

async function load() {
  try {
    const res = await fetch('data/licitacoes.json', { cache: 'no-cache' });
    const j = await res.json();
    DATA = j.rows || [];
    const gerado = (j.meta || []).find((m) => m.label === 'Gerado em');
    if (gerado) {
      const d = new Date(gerado.value);
      $('atualizado').textContent = 'Dados atualizados em ' + d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '. Atualização automática às segundas, quartas e sextas de manhã.';
    }
  } catch (e) {
    $('lede').textContent = 'Não foi possível carregar os dados. Verifique a conexão e recarregue a página.';
    return;
  }
  vistos = store.get('vistos', null);
  if (vistos) { const set = new Set(vistos); novos = new Set(DATA.filter((r) => !set.has(r.id)).map((r) => r.id)); }
  store.set('vistos', DATA.map((r) => r.id));
  setupControls();
  renderAll();
}

// ---- app instalável ----
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('instalar').hidden = false; });
$('instalar').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('instalar').hidden = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

load();
