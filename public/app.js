const $ = (s) => document.querySelector(s)
const esc = (s) =>
  String(s == null ? '' : s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
let S = {
  templates: [],
  seeded: 0,
  roles: ['contratante', 'estagiario', 'contrato', 'testemunha1', 'testemunha2'],
  customs: ['valor', 'prazo_de_pagamento'],
}
try {
  const r = localStorage.getItem('gc1')
  if (r) S = Object.assign(S, JSON.parse(r))
} catch (e) {}
if ((S.seeded || 0) < 3) {
  S.seeded = 3
  S.templates = S.templates.filter((t) => !t.name.endsWith('(exemplo)'))
  S.templates.push({
    id: uid(),
    name: 'Termo de compromisso de estágio (exemplo)',
    html: '<h2 style="text-align:center">TERMO DE COMPROMISSO DE ESTÁGIO</h2><p style="text-align:justify">Pelo presente instrumento, <b>{{contratante.razaosocial}}</b>, CNPJ {{contratante.cnpj}}, com sede em {{contratante.endereco}}, neste ato representada por {{contratante.representante}}, {{contratante.cargo_representante}}, OAB {{contratante.oab_representante}}, doravante CONCEDENTE, e <b>{{estagiario.nome}}</b>, nascido(a) em {{estagiario.nascimento}}, sexo {{estagiario.sexo}}, estado civil {{estagiario.estadocivil}}, CPF {{estagiario.cpf}}, RG {{estagiario.rg}} ({{estagiario.orgao_emissor}}, expedido em {{estagiario.expedicao_rg}}), residente em {{estagiario.endereco}}, CEP {{estagiario.cep}}, celular {{estagiario.celular}}, e-mail {{estagiario.email}}, doravante ESTAGIÁRIO(A), regularmente matriculado(a) no curso de {{estagiario.curso}}, {{estagiario.semestre}}, da {{estagiario.instituicao}}, matrícula (NUSP) {{estagiario.matricula}}, situação {{estagiario.situacao_matricula}}, celebram o presente Termo:</p><p style="text-align:justify"><b>Cláusula 1ª – Do estágio.</b> Modalidade {{estagiario.modalidade}}, na função de {{estagiario.funcao}}, de {{estagiario.data_inicio}} a {{estagiario.data_termino}} ({{estagiario.duracao}}).</p><p style="text-align:justify"><b>Cláusula 2ª – Da jornada.</b> {{estagiario.jornada_semanal}} semanais, {{estagiario.dias_trabalho}}, das {{estagiario.horario_entrada}} às {{estagiario.horario_saida}}. Redução em períodos de provas: {{estagiario.reducao_jornada}}</p><p style="text-align:justify"><b>Cláusula 3ª – Da bolsa.</b> Bolsa-estágio de R$ {{estagiario.bolsa}}, paga até {{estagiario.data_limite_pagamento}}. Auxílio-transporte: {{estagiario.auxilio_transporte}}</p><p style="text-align:justify"><b>Cláusula 4ª – Do recesso.</b> {{estagiario.recesso}}</p><p style="text-align:justify"><b>Cláusula 5ª – Do seguro.</b> Seguradora {{estagiario.seguradora}}, apólice nº {{estagiario.apolice}}, vigência de {{estagiario.vigencia_inicial}} a {{estagiario.vigencia_final}}, capital segurado R$ {{estagiario.capital_segurado}}, prêmio R$ {{estagiario.premio}}, pago por {{estagiario.responsavel_pagamento}}. Cobertura: {{estagiario.cobertura_acidentes}}. Beneficiário(a): {{estagiario.beneficiario_nome}} ({{estagiario.parentesco}}), {{estagiario.percentual}}. {{estagiario.beneficiarios_adicionais}} Declarações para o seguro: peso {{estagiario.peso}} kg, altura {{estagiario.altura}} m, fumante: {{estagiario.fumante}}, ocupação {{estagiario.ocupacao}}, renda mensal R$ {{estagiario.renda}}. {{estagiario.saude}}</p><p style="text-align:justify"><b>Cláusula 6ª – Da rescisão e renovação.</b> {{estagiario.rescisao_renovacao}}</p><p style="text-align:justify"><b>Cláusula 7ª – Do relatório de atividades.</b> {{estagiario.relatorio_atividades}}</p><p style="text-align:justify"><b>Cláusula 8ª – Da confidencialidade.</b> [Inserir aqui o termo de confidencialidade, as obrigações de sigilo, as regras de uso de informações confidenciais, de proteção de documentos e cópias e as responsabilidades por violação.]</p><p style="text-align:justify"><b>Cláusula 9ª – Da lei e do foro.</b> Aplica-se {{contrato.legislacao}}. Fica eleito o foro de {{contrato.foro}}.</p><p style="text-align:center">{{contrato.data_assinatura}}</p><p style="text-align:center">______________________________<br>{{contratante.razaosocial}}<br>{{contratante.representante}}</p><p style="text-align:center">______________________________<br>{{estagiario.nome}}</p>',
  })
}
;['estagiario', 'contrato'].forEach((r) => {
  if (!S.roles.includes(r)) S.roles.push(r)
})
const save = () => {
  try {
    const d = { templates: S.templates, roles: S.roles, customs: S.customs, seeded: S.seeded }
    localStorage.setItem('gc1', JSON.stringify(d))
    window.salvarNuvem(d)
  } catch (e) {}
}
save()
let ui = {
    tab: 'tpl',
    sel: null,
    tpl: null,
    gen: null,
    data: {},
    vars: {},
    out: null,
    chk: {},
    miss: null,
    role: 'contratante',
    dirty: 0,
    cb: 0,
  },
  DL = null,
  rng = null
DL = {
  save: async ({ filename, data }) => {
    const u = URL.createObjectURL(
      new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
    )
    const l = document.createElement('a')
    l.href = u
    l.download = filename
    l.click()
    setTimeout(() => URL.revokeObjectURL(u), 1000)
  },
}

const toast = (m) => {
  const t = $('#toast')
  t.textContent = m
  t.style.display = 'block'
  clearTimeout(toast.t)
  toast.t = setTimeout(() => (t.style.display = 'none'), 2600)
}
const fixTags = (h) =>
  h.replace(/\{\{([^}]*)\}\}/g, (m, x) => '{{' + x.replace(/<[^>]*>|&nbsp;/g, '').trim() + '}}')
const tagsOf = (h) => [...new Set([...fixTags(h).matchAll(/\{\{([\w.]+)\}\}/g)].map((m) => m[1]))]
const rolesOf = (h) => [
  ...new Set(
    tagsOf(h)
      .filter((t) => t.includes('.'))
      .map((t) => t.split('.')[0])
      .filter((r) => r != 'data'),
  ),
]
const varsOf = (h) => tagsOf(h).filter((t) => !t.includes('.'))
const pretty = (t) => t.replace(/_/g, ' ')
const mask = (t, v) => {
  const d = v.replace(/\D/g, '')
  if (t == 'cep') return d.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2')
  if (t == 'cpf')
    return d
      .slice(0, 11)
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  return d
    .slice(0, 14)
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}
const fill = (html, map, vars) =>
  fixTags(html).replace(/\{\{([\w.]+)\}\}/g, (m, t) => {
    if (t == 'data.hoje')
      return esc(
        new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
      )
    const [r, f] = t.split('.')
    if (f !== undefined && PX.has(f) && !chk(r) && canChk(r, usedOf(html, r))) return ''
    const v = f === undefined ? (vars || {})[t] : map[r] && map[r][f]
    return v ? fmt(f, v) : '<span class="miss">[' + esc(t) + ']</span>'
  })

function render() {
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.setAttribute('aria-selected', b.dataset.tab == ui.tab))
  $('#app').innerHTML = { tpl: vTpl, doc: vDoc }[ui.tab]()
  if (ui.tab == 'tpl' && $('#ed')) chips()
  if (ui.scrollErr) {
    ui.scrollErr = 0
    const er = $('.err')
    if (er) {
      er.scrollIntoView({ behavior: 'smooth', block: 'center' })
      er.focus()
    }
  }
  if (ui.scroll) {
    ui.scroll = 0
    const pv = $('#pv')
    if (pv) pv.scrollIntoView({ behavior: 'smooth' })
  }
}
function vTpl() {
  const t = S.templates.find((x) => x.id == ui.tpl)
  const items =
    S.templates
      .map(
        (e) =>
          `<div class="tpl"><button class="item" data-act="selt" data-id="${e.id}"><strong>${esc(e.name)}</strong><small>Clique para editar</small></button><div class="acts"><button class="b s" data-act="selt" data-id="${e.id}">Editar</button><button class="b s" data-act="dupt" data-id="${e.id}">Duplicar</button><button class="b d" data-act="delt" data-id="${e.id}">Excluir</button></div></div>`,
      )
      .join('') || '<div class="empty">Nenhum modelo ainda.</div>'
  if (ui.tpl === null) return tplList(items)
  const ed = `<div class="card"><label>Nome do modelo<input id="tname" value="${esc(t ? t.name : '')}"></label>
  <div class="tb noprint"><button data-cmd="bold"><b>N</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="underline"><u>S</u></button><button data-cmd="formatBlock" data-arg="h2">Título</button><button data-cmd="formatBlock" data-arg="p">Texto</button><button data-cmd="justifyLeft">Esq.</button><button data-cmd="justifyCenter">Centro</button><button data-cmd="justifyFull">Justificar</button><button data-cmd="insertUnorderedList">Lista</button></div>
  <div id="ed" class="paper" contenteditable="true" spellcheck="true">${t ? t.html : '<p><br></p>'}</div>
  <div class="row"><button class="b" data-act="savet">Salvar modelo</button>${t ? '<button class="b d" data-act="delt">Excluir</button>' : ''}</div></div>`
  return `<button class="b s" data-act="back">← Voltar para os modelos</button><div class="edgrid" style="margin-top:12px">${ed}${panel()}</div>`
}
const G = [
  [
    'empresa',
    'Dados da empresa',
    [
      ['razaosocial', 'Razão social'],
      ['cnpj', 'CNPJ'],
      ['telefone', 'Telefone'],
      ['endereco', 'Endereço completo'],
      ['email', 'E-mail'],
      ['representante', 'Nome do representante legal'],
      ['representante_cpf', 'CPF do representante'],
      ['cargo_representante', 'Cargo do representante'],
      ['oab_representante', 'Número de registro profissional (OAB)'],
    ],
  ],
  [
    'pessoa',
    'Dados pessoais',
    [
      ['nome', 'Nome completo'],
      ['nascimento', 'Data de nascimento', 'date'],
      ['sexo', 'Sexo', 'sel', 'Feminino|Masculino|Outro'],
      ['nacionalidade', 'Nacionalidade'],
      [
        'estadocivil',
        'Estado civil',
        'sel',
        'Solteiro(a)|Casado(a)|União estável|Separado(a)|Divorciado(a)|Viúvo(a)',
      ],
      ['profissao', 'Profissão'],
      ['cpf', 'CPF'],
      ['rg', 'RG'],
      ['orgao_emissor', 'Órgão emissor'],
      ['expedicao_rg', 'Data de expedição do RG', 'date'],
      ['endereco', 'Endereço residencial'],
      ['cep', 'CEP'],
      ['celular', 'Telefone celular'],
      ['telefone_residencial', 'Telefone residencial'],
      ['telefone_comercial', 'Telefone comercial'],
      ['email', 'E-mail'],
    ],
  ],
  [
    'academico',
    'Dados acadêmicos',
    [
      ['instituicao', 'Instituição de ensino'],
      ['curso', 'Curso'],
      ['semestre', 'Semestre'],
      ['matricula', 'Número de matrícula (NUSP)'],
      ['situacao_matricula', 'Situação da matrícula'],
    ],
  ],
  [
    'estagio',
    'Dados do estágio',
    [
      ['modalidade', 'Modalidade do estágio', 'sel', 'Obrigatório|Não obrigatório'],
      ['funcao', 'Função exercida'],
      ['data_inicio', 'Data de início', 'date'],
      ['data_termino', 'Data de término', 'date'],
      ['duracao', 'Duração do contrato'],
      ['jornada_semanal', 'Jornada semanal'],
      ['dias_trabalho', 'Dias de trabalho'],
      ['horario_entrada', 'Horário de entrada', 'time'],
      ['horario_saida', 'Horário de saída', 'time'],
      ['reducao_jornada', 'Condições para redução da jornada em períodos de provas', 'area'],
      ['bolsa', 'Valor da bolsa-estágio'],
      ['data_limite_pagamento', 'Data limite para pagamento', 'date'],
      ['auxilio_transporte', 'Auxílio-transporte'],
      ['recesso', 'Condições de recesso remunerado', 'area'],
      ['rescisao_renovacao', 'Condições de rescisão e renovação', 'area'],
      ['relatorio_atividades', 'Relatório de atividades', 'area'],
    ],
  ],
  [
    'seguro',
    'Dados do seguro',
    [
      ['seguradora', 'Nome da seguradora'],
      ['apolice', 'Número da apólice'],
      ['vigencia_inicial', 'Vigência inicial', 'date'],
      ['vigencia_final', 'Vigência final', 'date'],
      ['premio', 'Prêmio do seguro'],
      ['responsavel_pagamento', 'Responsável pelo pagamento'],
      ['capital_segurado', 'Capital segurado'],
      ['cobertura_acidentes', 'Cobertura contra acidentes pessoais', 'area'],
    ],
  ],
  [
    'benef',
    'Dados dos beneficiários',
    [
      ['beneficiario_nome', 'Nome completo do beneficiário'],
      ['parentesco', 'Grau de parentesco'],
      ['percentual', 'Percentual de participação'],
      ['beneficiarios_adicionais', 'Dados de beneficiários adicionais', 'area'],
    ],
  ],
  [
    'compl',
    'Informações complementares',
    [
      ['peso', 'Peso (kg)'],
      ['altura', 'Altura (m)'],
      ['fumante', 'Condição de fumante', 'sel', 'Sim|Não'],
      ['ocupacao', 'Ocupação profissional'],
      ['renda', 'Renda mensal'],
      ['saude', 'Informações sobre saúde e declarações exigidas pelo seguro', 'area'],
    ],
  ],
  [
    'contrato',
    'Informações jurídicas',
    [
      ['legislacao', 'Legislação aplicável'],
      ['foro', 'Foro competente'],
      ['data_assinatura', 'Data de assinatura', 'date'],
    ],
  ],
]
const GP = ['pessoa', 'academico', 'estagio', 'seguro', 'benef', 'compl']
const grp = (g) => G.find((x) => x[0] == g)
const FD = {}
G.forEach(([g, t, fs]) =>
  fs.forEach(([k, l, ty, o]) => {
    if (!FD[k]) FD[k] = { l, t: ty || '', o: o || '' }
  }),
)
const PX = new Set(
  G.filter((g) => GP.includes(g[0]) && g[0] != 'pessoa').flatMap((g) => g[2].map((f) => f[0])),
)
const OPT = new Set([
  'telefone_residencial',
  'telefone_comercial',
  'beneficiarios_adicionais',
  'reducao_jornada',
  'auxilio_transporte',
  'saude',
  'nacionalidade',
  'profissao',
])
const MK = { cpf: 'cpf', representante_cpf: 'cpf', cnpj: 'cnpj', cep: 'cep' }
const usedOf = (h, r) => [
  ...new Set(
    tagsOf(h)
      .filter((t) => t.startsWith(r + '.'))
      .map((t) => t.split('.')[1]),
  ),
]
const canChk = (r, u) => r.startsWith('estagi') || u.some((k) => PX.has(k))
const chk = (r) => !!ui.chk[r]
const reqF = () =>
  [...new Set(GP.flatMap((g) => grp(g)[2].map((f) => f[0])))].filter((k) => !OPT.has(k))
const fmt = (f, v) => {
  const d = FD[f]
  if (d && d.t == 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v.split('-').reverse().join('/')
  return esc(v).replace(/\n/g, '<br>')
}
const fld = (r, k, l, req) => {
  const d = FD[k] || { t: '', o: '' },
    v = (ui.data[r] || {})[k] || '',
    m = MK[k],
    bad = ui.miss && ui.miss.includes(r + '|' + k)
  const at = `data-rf="${esc(r)}|${esc(k)}"` + (bad ? ' class="err"' : '')
  let c
  if (d.t == 'sel')
    c = `<select ${at}><option value=""></option>${d.o
      .split('|')
      .map((o) => `<option ${o == v ? 'selected' : ''}>${esc(o)}</option>`)
      .join('')}</select>`
  else if (d.t == 'area') c = `<textarea ${at} rows="3">${esc(v)}</textarea>`
  else
    c = `<input ${at} type="${d.t == 'date' || d.t == 'time' ? d.t : 'text'}" value="${esc(v)}" ${m ? `data-mask="${m}" inputmode="numeric"` : ''}>`
  return `<label class="${d.t == 'area' || ['nome', 'endereco', 'razaosocial'].includes(k) ? 'w' : ''}">${esc(l)}${req ? ' *' : ''}${c}</label>`
}
const pg = (r, tg, col) =>
  G.filter((g) => (r == 'contrato' ? g[0] == 'contrato' : g[0] != 'contrato'))
    .map(
      (g, i) =>
        `<details ${g[0] == 'pessoa' ? 'open' : ''}><summary class="sub" style="cursor:pointer">${g[1]}</summary>${g[2].map(([k, l]) => tg(r + '.' + k, l, col)).join('')}</details>`,
    )
    .join('')
function vDoc() {
  const gt = S.templates.find((x) => x.id == ui.gen)
  const sel = `<div class="card" style="max-width:900px;margin-bottom:16px"><h2>Modelo do contrato</h2><label style="margin:0"><select id="gt"><option value="">Escolha um modelo</option>${S.templates.map((t) => `<option value="${t.id}" ${t.id == ui.gen ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div>`
  const note =
    '<p class="hint" style="max-width:900px">Os dados digitados aqui ficam só nesta tela, servem apenas para montar o documento e não são salvos. O documento gerado também não fica guardado: baixe ou copie antes de sair.</p>'
  if (!gt) return sel + note
  const roles = rolesOf(gt.html),
    vars = varsOf(gt.html),
    keys = Object.keys(FD)
  const cards = roles
    .map((r) => {
      const used = usedOf(gt.html, r).sort((a, b) => {
        const i = keys.indexOf(a),
          j = keys.indexOf(b)
        return (i < 0 ? 99 : i) - (j < 0 ? 99 : j)
      })
      const can = canChk(r, used),
        on = can && chk(r)
      let body
      if (on) {
        body = GP.map(
          (g) =>
            `<div class="sub">${grp(g)[1]}</div><div class="fields">${grp(g)[2]
              .map(([k, l]) => fld(r, k, l, !OPT.has(k)))
              .join('')}</div>`,
        ).join('')
        const rest = used.filter((k) => !GP.some((g) => grp(g)[2].some((f) => f[0] == k)))
        if (rest.length)
          body += `<div class="sub">Outros campos</div><div class="fields">${rest.map((k) => fld(r, k, FD[k] ? FD[k].l : pretty(k), 0)).join('')}</div>`
      } else
        body = `<div class="fields">${used
          .filter((k) => !PX.has(k))
          .map((k) => fld(r, k, FD[k] ? FD[k].l : pretty(k), 0))
          .join('')}</div>`
      return `<div class="card" style="margin-bottom:16px;max-width:900px"><h2>Dados de “${esc(r)}”</h2>${can ? `<label class="ck"><input type="checkbox" data-chk="${esc(r)}" ${on ? 'checked' : ''}>Estagiário(a): adicionar dados acadêmicos, do estágio, do seguro e complementares (campos com * são obrigatórios)</label>` : ''}${body}</div>`
    })
    .join('')
  const vc = vars.length
    ? `<div class="card" style="margin-bottom:16px;max-width:900px"><h2>Outras informações</h2><div class="fields">${vars.map((v) => `<label>${esc(pretty(v))}<input data-var="${esc(v)}" value="${esc(ui.vars[v] || '')}"></label>`).join('')}</div></div>`
    : ''
  const out = ui.out
    ? `<div class="card" style="margin-top:20px"><div class="row noprint"><h2 style="flex:1 1 auto;margin:0;align-self:center">${esc(ui.out.title)}</h2>${DL ? '<button class="b" data-act="dl">Baixar Word</button>' : ''}<button class="b s" data-act="copy">Copiar</button><button class="b d" data-act="clear">Apagar dados</button></div><div class="paper" id="pv">${ui.out.html}</div></div>`
    : ''
  return (
    sel +
    cards +
    vc +
    `<div class="row" style="max-width:900px"><button class="b" data-act="gen">Gerar documento</button></div>` +
    note +
    out
  )
}
const slug = (s) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
const rcol = (i) => `hsl(${(i * 67 + 160) % 360} 55% 84%)`
async function cp(t) {
  try {
    await navigator.clipboard.writeText(t)
    return 1
  } catch (e) {
    try {
      const a = document.createElement('textarea')
      a.value = t
      a.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(a)
      a.select()
      const ok = document.execCommand('copy')
      a.remove()
      return ok
    } catch (x) {
      return 0
    }
  }
}
const refreshPanel = () => {
  const s = $('#side')
  if (s) s.outerHTML = panel()
}
const tplList = (items) =>
  `<div class="top"><h2 style="margin:0;font-size:18px">Modelos de contrato</h2><button class="b" data-act="newt">Novo modelo</button></div><div class="card"><div class="list" style="margin:0">${items}</div></div>`
function panel() {
  const ri = S.roles.indexOf(ui.role),
    col = rcol(ri < 0 ? 0 : ri)
  const rb = S.roles
    .map(
      (r, i) =>
        `<button class="chip ${r == ui.role ? 'cur' : ''}" style="background:${rcol(i)};color:#1b2236" data-act="role" data-r="${esc(r)}">${esc(r)}</button>`,
    )
    .join('')
  const tg = (t, l, c) =>
    `<button class="tagbtn" style="border-left:4px solid ${c}" data-act="ctag" data-t="${esc(t)}"><span>${esc(l)}</span><code>{{${esc(t)}}}</code></button>`
  return `<aside class="card side noprint" id="side"><h2>Campos para copiar</h2><p class="hint">Escolha o papel, clique no campo para copiar e cole no texto com Ctrl+V.</p><div class="chips" style="margin:0 0 10px">${rb}</div>${pg(ui.role, tg, col)}<h2 style="margin-top:16px">Outros campos</h2>${tg('data.hoje', 'data de hoje', 'var(--line)')}</aside>`
}
function chips() {
  const c = $('#chips')
  if (!c) return
  const ts = tagsOf($('#ed').innerHTML),
    rs = [
      ...new Set(ts.filter((t) => t.includes('.') && t != 'data.hoje').map((t) => t.split('.')[0])),
    ]
  c.innerHTML =
    ts
      .map((t) => {
        const r = t.split('.')[0],
          i = rs.indexOf(r),
          st =
            t.includes('.') && t != 'data.hoje'
              ? `background:hsl(${(i * 67 + 160) % 360} 55% 84%);color:#1b2236`
              : 'border:1px dashed var(--ac)'
        return `<button class="chip" style="${st}" data-act="chip" data-t="${esc(t)}">${esc(t)}</button>`
      })
      .join('') || '<span class="hint">Nenhum campo usado ainda.</span>'
}

function confirmarExclusao(nome) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog')
    d.className = 'modal'
    d.innerHTML = `<h2>Deseja mesmo excluir?</h2>
      <p>O modelo <strong>${esc(nome)}</strong> será apagado. Essa ação não pode ser desfeita.</p>
      <form method="dialog">
        <button class="b s" value="nao" autofocus>Cancelar</button>
        <button class="b perigo" value="sim">Excluir</button>
      </form>`
    d.onclose = () => {
      d.remove()
      resolve(d.returnValue === 'sim')
    }
    document.body.append(d)
    d.showModal()
  })
}

document.addEventListener('click', async (e) => {
  const tb = e.target.closest('nav button')
  if (tb) {
    if (ui.tab == tb.dataset.tab) {
      ui.sel = null
      ui.tpl = null
    }
    ui.tab = tb.dataset.tab
    ui.dirty = 0
    ui.cb = 0
    render()
    return
  }
  const cm = e.target.closest('[data-cmd]')
  if (cm) {
    const ed = $('#ed')
    ed.focus()
    document.execCommand(cm.dataset.cmd, false, cm.dataset.arg || null)
    chips()
    return
  }
  const b = e.target.closest('[data-act]')
  if (!b) return
  const a = b.dataset.act,
    id = b.dataset.id
  if (a == 'selt') {
    ui.tpl = id
    ui.dirty = 0
    ui.cb = 0
  } else if (a == 'newt') {
    ui.tpl = 'new'
    ui.dirty = 0
    ui.cb = 0
  } else if (a == 'back') {
    if (ui.tpl !== null && ui.dirty && !ui.cb) {
      ui.cb = 1
      toast('Há alterações não salvas. Clique de novo em Voltar para descartar.')
      return
    }
    ui.sel = null
    ui.tpl = null
    ui.dirty = 0
    ui.cb = 0
  } else if (a == 'role') {
    ui.role = b.dataset.r
    refreshPanel()
    return
  } else if (a == 'ctag') {
    const ok = await cp('{{' + b.dataset.t + '}}')
    toast(ok ? 'Copiado. Cole no texto com Ctrl+V.' : 'Não foi possível copiar aqui.')
    return
  } else if (a == 'chip') {
    let t = b.dataset.t
    if (a == 'newvar') {
      t = $('#tnew')
        .value.trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
      if (!t) {
        toast('Digite o nome do campo')
        return
      }
      $('#tnew').value = ''
    }
    const ed = $('#ed')
    ed.focus()
    if (rng) {
      const s = getSelection()
      s.removeAllRanges()
      s.addRange(rng)
    }
    document.execCommand('insertText', false, '{{' + t + '}}')
    chips()
    return
  } else if (a == 'savet') {
    const n = $('#tname').value.trim() || 'Modelo sem nome',
      h = fixTags($('#ed').innerHTML)
    let t = S.templates.find((x) => x.id == ui.tpl)
    if (!t) {
      t = { id: uid() }
      S.templates.push(t)
    }
    t.name = n
    t.html = h
    ui.tpl = t.id
    save()
    ui.dirty = 0
    ui.cb = 0
    toast('Modelo salvo')
  } else if (a == 'delt') {
    const alvo = S.templates.find((x) => x.id == (id || ui.tpl))
    if (!alvo || !(await confirmarExclusao(alvo.name)))
      return
    S.templates = S.templates.filter((x) => x !== alvo)
    if (ui.gen == alvo.id) {
      ui.gen = ''
      ui.out = null
    }
    ui.tpl = null
    ui.dirty = 0
    save()
    toast('Modelo excluído')
  } else if (a == 'dupt') {
    const o = S.templates.find((x) => x.id == id)
    if (!o) return
    S.templates.splice(S.templates.indexOf(o) + 1, 0, {
      id: uid(),
      name: o.name + ' (cópia)',
      html: o.html,
    })
    save()
    toast('Modelo duplicado')
  } else if (a == 'gen') {
    const t = S.templates.find((x) => x.id == ui.gen)
    if (!t) return
    const miss = []
    rolesOf(t.html).forEach((r) => {
      if (!canChk(r, usedOf(t.html, r)) || !chk(r)) return
      reqF().forEach((k) => {
        if (!((ui.data[r] || {})[k] || '').trim()) miss.push(r + '|' + k)
      })
    })
    if (miss.length) {
      ui.miss = miss
      ui.scrollErr = 1
      toast('Preencha os campos obrigatórios marcados em vermelho')
      render()
      return
    }
    ui.miss = null
    const f = Object.values(ui.data)[0] || {},
      n = f.nome || f.razaosocial
    ui.out = { title: t.name + (n ? ' — ' + n : ''), html: fill(t.html, ui.data, ui.vars) }
    ui.scroll = 1
  } else if (a == 'clear') {
    ui.data = {}
    ui.vars = {}
    ui.out = null
    ui.chk = {}
    ui.miss = null
    toast('Dados apagados desta tela')
  } else if (a == 'copy') {
    const h = $('#pv').innerHTML,
      tx = $('#pv').innerText
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([h], { type: 'text/html' }),
          'text/plain': new Blob([tx], { type: 'text/plain' }),
        }),
      ])
      toast('Copiado com formatação')
    } catch (x) {
      try {
        await navigator.clipboard.writeText(tx)
        toast('Texto copiado')
      } catch (y) {
        toast('Não foi possível copiar aqui')
      }
    }
    return
  } else if (a == 'dl') {
    const d = ui.out
    try {
      await DL.save({
        filename:
          d.title
            .replace(/[^\w\-áàâãéêíóôõúç ]/gi, '')
            .trim()
            .replace(/\s+/g, '-') + '.docx',
        data: toDocx(d.html),
      })
    } catch (x) {
      if (x && x.code != 'declined') toast('Não foi possível salvar o arquivo')
    }
    return
  }
  render()
})
document.addEventListener('mousedown', (e) => {
  if (e.target.closest('[data-cmd]')) e.preventDefault()
})
document.addEventListener('input', (e) => {
  const t = e.target
  if (t.dataset && t.dataset.mask) t.value = mask(t.dataset.mask, t.value)
  if (t.id == 'ed' || t.id == 'tname') ui.dirty = 1
  if (t.dataset && t.dataset.rf) {
    const [r, f] = t.dataset.rf.split('|')
    ;(ui.data[r] = ui.data[r] || {})[f] = t.value
    t.classList.remove('err')
  }
  if (t.dataset && t.dataset.var) ui.vars[t.dataset.var] = t.value
})
document.addEventListener('change', (e) => {
  const t = e.target
  if (t.id == 'gt') {
    ui.gen = t.value || null
    ui.data = {}
    ui.vars = {}
    ui.out = null
    ui.chk = {}
    ui.miss = null
    render()
  } else if (t.dataset && t.dataset.chk !== undefined) {
    ui.chk[t.dataset.chk] = t.checked
    render()
  }
})
document.addEventListener('focusout', (e) => {
  if (e.target.id == 'ed') {
    const s = getSelection()
    if (s.rangeCount) rng = s.getRangeAt(0).cloneRange()
  }
})

/* Word (.docx) mínimo, sem bibliotecas */
const CT = new Uint32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (b) => {
  let c = -1
  for (const x of b) c = CT[(c ^ x) & 255] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
function zip(files) {
  const en = new TextEncoder(),
    parts = [],
    cd = []
  let off = 0
  const u2 = (v) => [v & 255, (v >> 8) & 255],
    u4 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24]
  for (const f of files) {
    const n = en.encode(f.n),
      d = en.encode(f.d),
      c = crc(d)
    const h = new Uint8Array([
      0x50,
      0x4b,
      3,
      4,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      ...u4(c),
      ...u4(d.length),
      ...u4(d.length),
      ...u2(n.length),
      0,
      0,
    ])
    parts.push(h, n, d)
    cd.push(
      new Uint8Array([
        0x50,
        0x4b,
        1,
        2,
        20,
        0,
        20,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        ...u4(c),
        ...u4(d.length),
        ...u4(d.length),
        ...u2(n.length),
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        ...u4(off),
      ]),
      n,
    )
    off += h.length + n.length + d.length
  }
  const sz = cd.reduce((a, b) => a + b.length, 0)
  return new Blob(
    [
      ...parts,
      ...cd,
      new Uint8Array([
        0x50,
        0x4b,
        5,
        6,
        0,
        0,
        0,
        0,
        ...u2(files.length),
        ...u2(files.length),
        ...u4(sz),
        ...u4(off),
        0,
        0,
      ]),
    ],
    { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  )
}
function toDocx(html) {
  const root = document.createElement('div')
  root.innerHTML = html
  const ps = []
  const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const BL = /^(P|DIV|H[1-6]|LI|UL|OL)$/
  const run = (t, f) =>
    `<w:r><w:rPr>${f.b ? '<w:b/>' : ''}${f.i ? '<w:i/>' : ''}${f.u ? '<w:u w:val="single"/>' : ''}${f.z ? `<w:sz w:val="${f.z}"/>` : ''}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`
  const runs = (n, f, o) => {
    for (const c of n.childNodes) {
      if (c.nodeType == 3) {
        if (c.textContent) o.push(run(c.textContent, f))
      } else if (c.nodeName == 'BR') o.push('<w:r><w:br/></w:r>')
      else if (c.nodeType == 1) {
        const g = { ...f }
        if (/^(B|STRONG)$/.test(c.nodeName)) g.b = 1
        if (/^(I|EM)$/.test(c.nodeName)) g.i = 1
        if (c.nodeName == 'U') g.u = 1
        runs(c, g, o)
      }
    }
  }
  const para = (n, f, pre) => {
    const o = []
    if (pre) o.push(run(pre, f))
    runs(n, f, o)
    const al = { center: 'center', right: 'right', justify: 'both' }[n.style && n.style.textAlign]
    ps.push(
      `<w:p><w:pPr><w:spacing w:after="160"/>${al ? `<w:jc w:val="${al}"/>` : ''}</w:pPr>${o.join('')}</w:p>`,
    )
  }
  const blocks = (n) => {
    let loose = null,
      k = 0
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType == 1 && BL.test(c.nodeName)) {
        loose = null
        if (
          /^(UL|OL|DIV)$/.test(c.nodeName) &&
          Array.from(c.children).some((y) => BL.test(y.nodeName))
        )
          blocks(c)
        else if (c.nodeName == 'LI') para(c, {}, n.nodeName == 'OL' ? ++k + '. ' : '• ')
        else para(c, /^H/.test(c.nodeName) ? { b: 1, z: 30 } : {}, '')
      } else if (c.nodeType == 1 || c.textContent.trim()) {
        if (!loose) {
          loose = document.createElement('p')
          n.insertBefore(loose, c)
        }
        loose.appendChild(c)
        if (loose.parentNode == n && !loose._d) {
          loose._d = 1
        }
      }
    }
    Array.from(n.children).forEach(() => 0)
  }
  /* agrupa texto solto em parágrafos antes de converter */
  const wrap = (n) => {
    let cur = null
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType == 1 && BL.test(c.nodeName)) {
        cur = null
      } else if (c.nodeType == 1 || c.textContent.trim()) {
        if (!cur) {
          cur = document.createElement('p')
          n.insertBefore(cur, c)
        }
        cur.appendChild(c)
      }
    }
  }
  wrap(root)
  const walk = (n) => {
    let k = 0
    for (const c of Array.from(n.children)) {
      if (
        /^(UL|OL|DIV)$/.test(c.nodeName) &&
        Array.from(c.children).some((y) => BL.test(y.nodeName))
      ) {
        if (c.nodeName == 'DIV') wrap(c)
        walk(c)
      } else if (c.nodeName == 'LI') para(c, {}, n.nodeName == 'OL' ? ++k + '. ' : '• ')
      else para(c, /^H/.test(c.nodeName) ? { b: 1, z: 30 } : {}, '')
    }
  }
  walk(root)
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
  return zip([
    {
      n: '[Content_Types].xml',
      d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    },
    {
      n: '_rels/.rels',
      d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    },
    {
      n: 'word/document.xml',
      d: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${ps.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    },
  ])
}
render()
