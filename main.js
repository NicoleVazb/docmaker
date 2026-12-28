import { createClient } from '@supabase/supabase-js'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
const $ = id => document.getElementById(id)
let cadastro = false

function modo(novo) {
  cadastro = novo
  $('m-in').setAttribute('aria-pressed', !novo)
  $('m-up').setAttribute('aria-pressed', novo)
  $('l-nome').hidden = !novo
  $('ok').textContent = novo ? 'Criar conta' : 'Entrar'
  $('senha').autocomplete = novo ? 'new-password' : 'current-password'
  $('msg').textContent = ''
}
$('m-in').onclick = () => modo(false)
$('m-up').onclick = () => modo(true)

$('fa').onsubmit = async e => {
  e.preventDefault()
  $('ok').disabled = true
  $('msg').textContent = 'Aguarde…'
  const email = $('email').value.trim(), password = $('senha').value
  const { data, error } = cadastro
    ? await sb.auth.signUp({ email, password, options: { data: { nome: $('nome').value.trim() }, emailRedirectTo: location.origin } })
    : await sb.auth.signInWithPassword({ email, password })
  $('ok').disabled = false
  if (error) $('msg').textContent = 'Não foi possível continuar: ' + error.message
  else if (!data.session) $('msg').textContent = 'Confira seu e-mail para confirmar a conta.'
  else abrir(data.session.user)
}

$('sair').onclick = async () => {
  await sb.auth.signOut()
  localStorage.removeItem('gc1')
  location.reload()
}

async function abrir(user) {
  const { data, error } = await sb.from('espacos').select('dados').eq('user_id', user.id).maybeSingle()
  if (error) {
    $('auth').hidden = false
    $('msg').textContent = 'Erro ao carregar seus modelos. Recarregue a página.'
    return
  }
  if (data) localStorage.setItem('gc1', JSON.stringify(data.dados))
  else localStorage.removeItem('gc1')

  // Grava em fila, para um salvamento antigo não passar por cima de um novo
  let fila = Promise.resolve()
  window.salvarNuvem = dados => {
    const copia = structuredClone(dados)
    fila = fila.then(async () => {
      const { error } = await sb.from('espacos').upsert({ user_id: user.id, dados: copia })
      if (error) alert('Os modelos não foram salvos na nuvem: ' + error.message)
    })
  }

  $('auth').hidden = true
  $('shell').hidden = false
  const s = document.createElement('script')
  s.src = '/app.js'
  document.body.append(s)
}

const { data } = await sb.auth.getSession()
if (data.session) abrir(data.session.user)
else $('auth').hidden = false
