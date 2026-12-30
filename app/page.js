'use client'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

let cliente
const supabase = () =>
  (cliente ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY))

export default function Pagina() {
  const [tela, setTela] = useState('carregando') // carregando | login | app
  const [cadastro, setCadastro] = useState(false)
  const [msg, setMsg] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const iniciou = useRef(false)
  const abriu = useRef(false)

  async function abrir(user) {
    if (abriu.current) return
    const { data, error } = await supabase().from('espacos').select('dados').eq('user_id', user.id).maybeSingle()
    if (error) {
      setTela('login')
      setMsg('Erro ao carregar seus modelos. Recarregue a página.')
      return
    }
    abriu.current = true
    if (data) localStorage.setItem('gc1', JSON.stringify(data.dados))
    else localStorage.removeItem('gc1')

    // Grava em fila, para um salvamento antigo não passar por cima de um novo
    let fila = Promise.resolve()
    window.salvarNuvem = dados => {
      const copia = structuredClone(dados)
      fila = fila.then(async () => {
        const { error } = await supabase().from('espacos').upsert({ user_id: user.id, dados: copia })
        if (error) alert('Os modelos não foram salvos na nuvem: ' + error.message)
      })
    }

    setTela('app')
    const s = document.createElement('script')
    s.src = '/app.js'
    document.body.append(s)
  }

  useEffect(() => {
    if (iniciou.current) return
    iniciou.current = true
    supabase().auth.getSession().then(({ data }) => {
      if (data.session) abrir(data.session.user)
      else setTela('login')
    })
  }, [])

  async function enviar(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = f.get('email').trim(), password = f.get('senha')
    setOcupado(true)
    setMsg('Aguarde…')
    const { data, error } = cadastro
      ? await supabase().auth.signUp({ email, password, options: { data: { nome: f.get('nome').trim() }, emailRedirectTo: location.origin } })
      : await supabase().auth.signInWithPassword({ email, password })
    setOcupado(false)
    if (error) setMsg('Não foi possível continuar: ' + error.message)
    else if (!data.session) setMsg('Confira seu e-mail para confirmar a conta.')
    else abrir(data.session.user)
  }

  async function sair() {
    await supabase().auth.signOut()
    localStorage.removeItem('gc1')
    location.reload()
  }

  const modo = novo => { setCadastro(novo); setMsg('') }

  return (
    <>
      <section id="auth" hidden={tela !== 'login'}>
        <h1>DocMaker</h1>
        <form className="card" onSubmit={enviar}>
          <div className="seg">
            <button type="button" aria-pressed={!cadastro} onClick={() => modo(false)}>Entrar</button>
            <button type="button" aria-pressed={cadastro} onClick={() => modo(true)}>Criar conta</button>
          </div>
          {cadastro && <label>Nome<input name="nome" autoComplete="name" /></label>}
          <label>E-mail<input name="email" type="email" autoComplete="email" required /></label>
          <label>Senha (mínimo 8 caracteres)<input name="senha" type="password" minLength={8} autoComplete={cadastro ? 'new-password' : 'current-password'} required /></label>
          <button className="b" disabled={ocupado}>{cadastro ? 'Criar conta' : 'Entrar'}</button>
          <p id="msg" role="status">{msg}</p>
        </form>
      </section>

      <div hidden={tela !== 'app'}>
        <header>
          <h1>DocMaker</h1>
          <nav role="tablist">
            <button role="tab" data-tab="tpl">Modelos de contrato</button>
            <button role="tab" data-tab="doc">Gerar documento</button>
          </nav>
          <button className="b s" id="sair" onClick={sair}>Sair</button>
        </header>
        <main id="app" />
        <div id="toast" role="status" />
        <datalist id="roles">
          {['contratante', 'prestadora', 'testemunha1', 'testemunha2', 'fiador'].map(r => <option key={r} value={r} />)}
        </datalist>
      </div>
    </>
  )
}
