import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/useAuth'
import { supabase } from '@/lib/supabase'
import type { Transaction, Goal, CreditCard } from '@/lib/supabase'

// ─── SAMPLE DATA (replaced by Supabase data in production) ───────────────────
const SAMPLE_TX: Transaction[] = [
  { id:'1', user_id:'', family_id:'', type:'income',  description:'Salário Maria',     category:'salario',     icon:'💼', amount:5500,  date:'2026-05-25', owner_name:'Maria' },
  { id:'2', user_id:'', family_id:'', type:'income',  description:'Comissão João',     category:'comissao',    icon:'📈', amount:2300,  date:'2026-05-23', owner_name:'João' },
  { id:'3', user_id:'', family_id:'', type:'income',  description:'Bônus semestral',   category:'bonus',       icon:'⭐', amount:2000,  date:'2026-05-20', owner_name:'Maria' },
  { id:'4', user_id:'', family_id:'', type:'income',  description:'Salário João',      category:'salario',     icon:'💼', amount:3000,  date:'2026-05-25', owner_name:'João' },
  { id:'5', user_id:'', family_id:'', type:'expense', description:'Supermercado',      category:'alimentacao', icon:'🛒', amount:387.5, date:'2026-05-26', owner_name:'Maria' },
  { id:'6', user_id:'', family_id:'', type:'expense', description:'Conta de luz',      category:'moradia',     icon:'💡', amount:178.9, date:'2026-05-24', owner_name:'João' },
  { id:'7', user_id:'', family_id:'', type:'expense', description:'Gasolina',          category:'transporte',  icon:'⛽', amount:250,   date:'2026-05-22', owner_name:'João' },
  { id:'8', user_id:'', family_id:'', type:'expense', description:'Netflix + Spotify', category:'lazer',       icon:'🎵', amount:68,    date:'2026-05-18', owner_name:'Família' },
  { id:'9', user_id:'', family_id:'', type:'expense', description:'Farmácia',          category:'saude',       icon:'💊', amount:89.3,  date:'2026-05-19', owner_name:'Maria' },
  { id:'10',user_id:'', family_id:'', type:'expense', description:'Aluguel',           category:'moradia',     icon:'🏠', amount:1800,  date:'2026-05-05', owner_name:'Família' },
]

const SAMPLE_GOALS: Goal[] = [
  { id:'1', family_id:'', name:'Viagem Europa ✈️', icon:'✈️', target_amount:15000, current_amount:6200, deadline:'2026-12-01' },
  { id:'2', family_id:'', name:'Reserva emergência 🛡️', icon:'🛡️', target_amount:30000, current_amount:18500 },
  { id:'3', family_id:'', name:'Novo carro 🚗', icon:'🚗', target_amount:45000, current_amount:12000, deadline:'2027-06-01' },
]

const SAMPLE_CARDS: CreditCard[] = [
  { id:'1', family_id:'', owner_name:'Maria Silva', last_four:'4821', limit_amount:5000, current_bill:2340, due_day:10, color_from:'#1a1a3e', color_to:'#a855f7' },
  { id:'2', family_id:'', owner_name:'João Mendes', last_four:'7293', limit_amount:6000, current_bill:1890, due_day:15, color_from:'#0f3460', color_to:'#1a1a2e' },
]

const CATS_EXPENSE = [
  {id:'alimentacao',icon:'🛒',label:'Alimentação'},{id:'moradia',icon:'🏠',label:'Moradia'},
  {id:'transporte',icon:'🚗',label:'Transporte'},{id:'saude',icon:'🏥',label:'Saúde'},
  {id:'educacao',icon:'📚',label:'Educação'},{id:'lazer',icon:'🎮',label:'Lazer'},
  {id:'vestuario',icon:'👗',label:'Vestuário'},{id:'outros',icon:'📦',label:'Outros'},
]
const CATS_INCOME = [
  {id:'salario',icon:'💼',label:'Salário'},{id:'comissao',icon:'📈',label:'Comissão'},
  {id:'bonus',icon:'⭐',label:'Bônus'},{id:'freelance',icon:'💻',label:'Freelance'},
  {id:'investimento',icon:'📊',label:'Invest.'},{id:'outros',icon:'💰',label:'Outros'},
]

const GOAL_COLORS = ['#6c63ff','#43e97b','#f7971e','#ff6584','#38b2ff']

type Tab = 'dashboard'|'lancamentos'|'cartoes'|'metas'|'perfil'
type ModalType = 'lancamento'|'renda'|'meta'|null

// ─── FMT HELPERS ─────────────────────────────────────────────────────────────
const fmt = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtShort = (n: number) => n >= 1000 ? `${(n/1000).toFixed(1)}k` : String(Math.round(n))

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function Home() {
  const { user, loading, signOut } = useAuth()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [modal, setModal] = useState<ModalType>(null)
  const [transactions, setTransactions] = useState<Transaction[]>(SAMPLE_TX)
  const [goals] = useState<Goal[]>(SAMPLE_GOALS)
  const [cards] = useState<CreditCard[]>(SAMPLE_CARDS)
  const [filterUser, setFilterUser] = useState<string>('all')
  const [filterMonth, setFilterMonth] = useState<string>('2026-05')

  // Form state
  const [txType, setTxType] = useState<'income'|'expense'>('income')
  const [txDesc, setTxDesc] = useState('')
  const [txAmount, setTxAmount] = useState('')
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0])
  const [txCat, setTxCat] = useState('')
  const [txUser, setTxUser] = useState('Maria')
  const [txIncomeType, setTxIncomeType] = useState('salario')
  const [txCard, setTxCard] = useState('')
  const [txNotes, setTxNotes] = useState('')

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'var(--bg)',color:'var(--text2)'}}>Carregando...</div>
  if (!user) return null

  const monthTx = transactions.filter(t => t.date.startsWith(filterMonth))
  const filteredTx = filterUser === 'all' ? monthTx : monthTx.filter(t => t.owner_name === filterUser)
  const totalIncome = filteredTx.filter(t => t.type==='income').reduce((a,t)=>a+t.amount,0)
  const totalExpense = filteredTx.filter(t => t.type==='expense').reduce((a,t)=>a+t.amount,0)
  const balance = totalIncome - totalExpense

  function saveLancamento() {
    if (!txAmount || !txDesc) return
    const cats = txType==='income' ? CATS_INCOME : CATS_EXPENSE
    const catObj = cats.find(c=>c.id===txCat) || cats[cats.length-1]
    const newTx: Transaction = {
      id: Date.now().toString(), user_id: user?.id ?? '', family_id: '',
      type: txType, description: txDesc, category: catObj.id, icon: catObj.icon,
      amount: parseFloat(txAmount), date: txDate, owner_name: txUser,
      income_type: txType==='income' ? txIncomeType : undefined,
      card_id: txCard || undefined, notes: txNotes || undefined,
    }
    setTransactions(prev => [newTx, ...prev])
    setModal(null)
    setTxDesc(''); setTxAmount(''); setTxCat(''); setTxNotes('')
  }

  return (
    <div style={{maxWidth:430,margin:'0 auto',minHeight:'100vh',background:'var(--bg)',display:'flex',flexDirection:'column',position:'relative'}}>
      <Topbar onSignOut={signOut} onProfile={()=>setTab('perfil')} />

      <div style={{flex:1,paddingBottom:80}}>
        {tab==='dashboard' && <DashboardPage transactions={filteredTx} totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} filterUser={filterUser} setFilterUser={setFilterUser} filterMonth={filterMonth} setFilterMonth={setFilterMonth} onNew={()=>setModal('lancamento')} onViewAll={()=>setTab('lancamentos')} onCards={()=>setTab('cartoes')} />}
        {tab==='lancamentos' && <LancamentosPage transactions={transactions} filterMonth={filterMonth} setFilterMonth={setFilterMonth} />}
        {tab==='cartoes' && <CartoesPage cards={cards} transactions={monthTx} />}
        {tab==='metas' && <MetasPage goals={goals} transactions={monthTx} onNewMeta={()=>setModal('meta')} onNewRenda={()=>setModal('renda')} />}
        {tab==='perfil' && <PerfilPage user={user} signOut={signOut} />}
      </div>

      <BottomNav tab={tab} setTab={setTab} />
      <FAB onClick={()=>setModal('lancamento')} />

      {modal==='lancamento' && (
        <Modal onClose={()=>setModal(null)}>
          <div style={s.modalTitle}>Novo lançamento</div>
          <div style={s.typeToggle}>
            <button onClick={()=>{setTxType('income');setTxCat('')}} style={{...s.typeBtn,...(txType==='income'?s.typeBtnIncome:{})}}>↑ Receita</button>
            <button onClick={()=>{setTxType('expense');setTxCat('')}} style={{...s.typeBtn,...(txType==='expense'?s.typeBtnExpense:{})}}>↓ Despesa</button>
          </div>
          <FormField label="Valor">
            <input style={s.input} type="number" placeholder="0,00" value={txAmount} onChange={e=>setTxAmount(e.target.value)} />
          </FormField>
          <FormField label="Descrição">
            <input style={s.input} type="text" placeholder="Ex: Supermercado" value={txDesc} onChange={e=>setTxDesc(e.target.value)} />
          </FormField>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Data"><input style={s.input} type="date" value={txDate} onChange={e=>setTxDate(e.target.value)} /></FormField>
            <FormField label="Usuário">
              <select style={s.input} value={txUser} onChange={e=>setTxUser(e.target.value)}>
                <option>Maria</option><option>João</option><option>Família</option>
              </select>
            </FormField>
          </div>
          <FormField label="Categoria">
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
              {(txType==='income'?CATS_INCOME:CATS_EXPENSE).map(c=>(
                <div key={c.id} onClick={()=>setTxCat(c.id)} style={{...s.catChip,...(txCat===c.id?s.catChipSel:{})}}>
                  <div style={{fontSize:18}}>{c.icon}</div>
                  <div style={{fontSize:9,color:txCat===c.id?'var(--accent)':'var(--text3)',fontWeight:500,textAlign:'center'}}>{c.label}</div>
                </div>
              ))}
            </div>
          </FormField>
          {txType==='income' && (
            <FormField label="Tipo de renda">
              <select style={s.input} value={txIncomeType} onChange={e=>setTxIncomeType(e.target.value)}>
                <option value="salario">Salário</option>
                <option value="comissao">Comissão</option>
                <option value="bonus">Bônus</option>
                <option value="freelance">Freelance</option>
                <option value="investimento">Investimento</option>
                <option value="outros">Outros</option>
              </select>
            </FormField>
          )}
          <FormField label="Cartão (opcional)">
            <select style={s.input} value={txCard} onChange={e=>setTxCard(e.target.value)}>
              <option value="">Nenhum</option>
              {cards.map(c=><option key={c.id} value={c.id}>{c.owner_name} — •••• {c.last_four}</option>)}
            </select>
          </FormField>
          <FormField label="Observação">
            <input style={s.input} type="text" placeholder="Opcional" value={txNotes} onChange={e=>setTxNotes(e.target.value)} />
          </FormField>
          <button onClick={saveLancamento} style={s.btnSubmit}>Salvar lançamento</button>
        </Modal>
      )}

      {modal==='renda' && (
        <Modal onClose={()=>setModal(null)}>
          <div style={s.modalTitle}>Lançar renda</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Tipo">
              <select style={s.input}><option>Salário</option><option>Comissão</option><option>Bônus</option><option>Freelance</option></select>
            </FormField>
            <FormField label="Usuário">
              <select style={s.input}><option>Maria</option><option>João</option></select>
            </FormField>
          </div>
          <FormField label="Valor"><input style={s.input} type="number" placeholder="0,00" /></FormField>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Competência"><input style={s.input} type="month" defaultValue="2026-05" /></FormField>
            <FormField label="Data crédito"><input style={s.input} type="date" /></FormField>
          </div>
          <FormField label="Recorrente?">
            <select style={s.input}><option>Não</option><option>Mensal</option><option>Trimestral</option><option>Anual</option></select>
          </FormField>
          <button onClick={()=>setModal(null)} style={s.btnSubmit}>Salvar renda</button>
        </Modal>
      )}

      {modal==='meta' && (
        <Modal onClose={()=>setModal(null)}>
          <div style={s.modalTitle}>Nova meta</div>
          <FormField label="Nome da meta"><input style={s.input} type="text" placeholder="Ex: Viagem, Reserva de emergência" /></FormField>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Valor alvo"><input style={s.input} type="number" placeholder="0,00" /></FormField>
            <FormField label="Prazo"><input style={s.input} type="month" /></FormField>
          </div>
          <FormField label="Ícone">
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              {['✈️','🏠','🚗','📱','💰','🎓','❤️','🛡️'].map(ic=>(
                <span key={ic} style={{fontSize:22,cursor:'pointer',padding:6,borderRadius:8,border:'1px solid var(--border)'}}>{ic}</span>
              ))}
            </div>
          </FormField>
          <button onClick={()=>setModal(null)} style={s.btnSubmit}>Criar meta</button>
        </Modal>
      )}
    </div>
  )
}

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function Topbar({ onSignOut, onProfile }: { onSignOut: ()=>void; onProfile: ()=>void }) {
  return (
    <div style={s.topbar}>
      <div style={s.logo}>fin<span style={{color:'var(--accent)'}}>família</span></div>
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <div style={s.notifBtn}>🔔</div>
        <div style={s.avatar} onClick={onProfile}>MJ</div>
      </div>
    </div>
  )
}

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t:Tab)=>void }) {
  const items: {id:Tab;icon:string;label:string}[] = [
    {id:'dashboard',icon:'🏠',label:'Início'},
    {id:'lancamentos',icon:'📋',label:'Lançamentos'},
    {id:'cartoes',icon:'💳',label:'Cartões'},
    {id:'metas',icon:'🎯',label:'Metas'},
    {id:'perfil',icon:'👤',label:'Perfil'},
  ]
  return (
    <div style={s.bottomNav}>
      {items.map(item=>(
        <div key={item.id} onClick={()=>setTab(item.id)} style={s.navItem}>
          <div style={{fontSize:20}}>{item.icon}</div>
          <div style={{...s.navLabel,...(tab===item.id?{color:'var(--accent)'}:{})}}>{item.label}</div>
          {tab===item.id && <div style={s.navDot} />}
        </div>
      ))}
    </div>
  )
}

function FAB({ onClick }: { onClick: ()=>void }) {
  return <button onClick={onClick} style={s.fab}>＋</button>
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: ()=>void }) {
  return (
    <div onClick={(e)=>{ if(e.target===e.currentTarget)onClose() }} style={s.overlay}>
      <div style={s.modal}>
        <div style={s.handle} />
        {children}
      </div>
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{marginBottom:14}}>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  )
}

function TxItem({ t }: { t: Transaction }) {
  const color = t.type==='income' ? 'var(--green)' : 'var(--red)'
  const sign  = t.type==='income' ? '+' : '−'
  return (
    <div style={s.txItem}>
      <div style={{...s.txIcon,background:color+'22'}}>{t.icon}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={s.txName}>{t.description}</div>
        <div style={s.txCat}>{t.owner_name} · {t.date.split('-').reverse().slice(0,2).join('/')}</div>
      </div>
      <div style={{textAlign:'right',flexShrink:0}}>
        <div style={{fontFamily:'var(--mono)',fontSize:13,fontWeight:500,color}}>{sign} R$ {fmt(t.amount)}</div>
      </div>
    </div>
  )
}

// ─── PAGES ───────────────────────────────────────────────────────────────────

function DashboardPage({ transactions, totalIncome, totalExpense, balance, filterUser, setFilterUser, filterMonth, setFilterMonth, onNew, onViewAll, onCards }: any) {
  const MONTHS = [
    {v:'2026-01',l:'Jan'},{v:'2026-02',l:'Fev'},{v:'2026-03',l:'Mar'},{v:'2026-04',l:'Abr'},
    {v:'2026-05',l:'Mai'},{v:'2026-06',l:'Jun'},{v:'2026-07',l:'Jul'},{v:'2026-08',l:'Ago'},
  ]
  const barData = [
    {l:'Jan',i:9200,e:7100},{l:'Fev',i:8800,e:6900},{l:'Mar',i:10500,e:8200},
    {l:'Abr',i:9800,e:7800},{l:'Mai',i:totalIncome||12800,e:totalExpense||8479},
  ]
  const maxBar = Math.max(...barData.flatMap(d=>[d.i,d.e]))

  return (
    <div style={s.page}>
      {/* User filter */}
      <div style={{display:'flex',gap:8,marginBottom:14}}>
        {[{v:'all',l:'Família'},{v:'Maria',l:'Maria'},{v:'João',l:'João'}].map(u=>(
          <div key={u.v} onClick={()=>setFilterUser(u.v)} style={{...s.userBtn,...(filterUser===u.v?s.userBtnActive:{})}}>
            <span style={{fontSize:12,fontWeight:500}}>{u.l}</span>
          </div>
        ))}
      </div>

      {/* Period tabs */}
      <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:2,marginBottom:14}}>
        {MONTHS.map(m=>(
          <div key={m.v} onClick={()=>setFilterMonth(m.v)} style={{...s.periodTab,...(filterMonth===m.v?s.periodTabActive:{})}}>
            {m.l}
          </div>
        ))}
      </div>

      {/* Balance hero */}
      <div style={s.hero}>
        <div style={s.heroLabel}>Saldo disponível</div>
        <div style={s.heroBalance}>R$ {fmt(balance)}</div>
        <div style={s.heroSub}>Atualizado agora mesmo</div>
        <div style={{display:'flex',gap:12,marginTop:16}}>
          <div style={s.heroItem}>
            <div style={s.heroItemLabel}>Entradas</div>
            <div style={{fontFamily:'var(--mono)',fontSize:15,fontWeight:500,color:'var(--green)'}}>R$ {fmtShort(totalIncome)}</div>
          </div>
          <div style={s.heroItem}>
            <div style={s.heroItemLabel}>Saídas</div>
            <div style={{fontFamily:'var(--mono)',fontSize:15,fontWeight:500,color:'var(--red)'}}>R$ {fmtShort(totalExpense)}</div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:16}}>
        {[
          {icon:'💰',label:'Receita',color:'rgba(67,233,123,.15)',action:onNew},
          {icon:'💸',label:'Despesa',color:'rgba(255,101,132,.15)',action:onNew},
          {icon:'🔄',label:'Transferir',color:'rgba(56,178,255,.15)',action:onNew},
          {icon:'💳',label:'Cartões',color:'rgba(247,151,30,.15)',action:onCards},
        ].map(q=>(
          <div key={q.label} onClick={q.action} style={s.qaBtn}>
            <div style={{...s.qaIcon,background:q.color}}>{q.icon}</div>
            <div style={s.qaLabel}>{q.label}</div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <SectionHeader title="Fluxo mensal" />
      <div style={s.card}>
        <div style={{display:'flex',alignItems:'flex-end',gap:6,height:100,paddingBottom:4}}>
          {barData.map((d,i)=>(
            <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
              <div style={{display:'flex',gap:2,alignItems:'flex-end',height:88}}>
                <div style={{flex:1,borderRadius:'4px 4px 0 0',background:'rgba(67,233,123,.7)',height:Math.round((d.i/maxBar)*88)}} />
                <div style={{flex:1,borderRadius:'4px 4px 0 0',background:'rgba(255,101,132,.7)',height:Math.round((d.e/maxBar)*88)}} />
              </div>
              <div style={{fontSize:9,color:'var(--text3)',fontWeight:500}}>{d.l}</div>
            </div>
          ))}
        </div>
        <div style={{display:'flex',gap:16,marginTop:8,justifyContent:'center'}}>
          <div style={{display:'flex',alignItems:'center',gap:6,fontSize:11,color:'var(--text3)'}}>
            <div style={{width:10,height:10,borderRadius:2,background:'rgba(67,233,123,.7)'}} />Entradas
          </div>
          <div style={{display:'flex',alignItems:'center',gap:6,fontSize:11,color:'var(--text3)'}}>
            <div style={{width:10,height:10,borderRadius:2,background:'rgba(255,101,132,.7)'}} />Saídas
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <SectionHeader title="Últimos lançamentos" link="Ver todos" onLink={onViewAll} />
      <div style={s.card}>
        {transactions.length === 0 && <div style={{color:'var(--text3)',fontSize:13,textAlign:'center',padding:'1rem'}}>Nenhum lançamento neste período.</div>}
        {transactions.slice(0,5).map(t=><TxItem key={t.id} t={t} />)}
      </div>
    </div>
  )
}

function LancamentosPage({ transactions, filterMonth, setFilterMonth }: any) {
  const MONTHS = ['2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07','2026-08']
  const MLABELS: Record<string,string> = {'2026-01':'Jan','2026-02':'Fev','2026-03':'Mar','2026-04':'Abr','2026-05':'Mai','2026-06':'Jun','2026-07':'Jul','2026-08':'Ago'}
  const filtered = transactions.filter((t: Transaction) => t.date.startsWith(filterMonth))
  return (
    <div style={s.page}>
      <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:2,marginBottom:14}}>
        {MONTHS.map(m=>(
          <div key={m} onClick={()=>setFilterMonth(m)} style={{...s.periodTab,...(filterMonth===m?s.periodTabActive:{})}}>
            {MLABELS[m]}
          </div>
        ))}
      </div>
      <SectionHeader title={`${filtered.length} lançamentos`} />
      <div style={s.card}>
        {filtered.length===0 && <div style={{color:'var(--text3)',fontSize:13,textAlign:'center',padding:'1rem'}}>Nenhum lançamento neste período.</div>}
        {filtered.map((t: Transaction)=><TxItem key={t.id} t={t} />)}
      </div>
    </div>
  )
}

function CartoesPage({ cards, transactions }: any) {
  const catTotals = transactions.filter((t: Transaction)=>t.type==='expense').reduce((acc: any, t: Transaction)=>{
    acc[t.category] = (acc[t.category]||0) + t.amount; return acc
  }, {})
  const topCats = Object.entries(catTotals).sort((a:any,b:any)=>b[1]-a[1]).slice(0,4)
  const total = topCats.reduce((a,[,v])=>a+(v as number),0)
  const colors = ['#6c63ff','#ff6584','#43e97b','#f7971e']
  const catEmoji: Record<string,string> = {alimentacao:'🛒',moradia:'🏠',transporte:'🚗',saude:'🏥',educacao:'📚',lazer:'🎮',vestuario:'👗',outros:'📦'}
  return (
    <div style={s.page}>
      <SectionHeader title="Meus cartões" />
      {cards.map((c: CreditCard)=>{
        const pct = Math.round((c.current_bill/c.limit_amount)*100)
        return (
          <div key={c.id} style={{...s.ccCard,background:`linear-gradient(135deg,${c.color_from},${c.color_to})`}}>
            <div style={s.ccChip} />
            <div style={s.ccNum}>•••• •••• •••• {c.last_four}</div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end'}}>
              <div>
                <div style={{fontSize:10,color:'rgba(255,255,255,.5)',marginBottom:2}}>TITULAR</div>
                <div style={{fontSize:13,fontWeight:600,textTransform:'uppercase',letterSpacing:'.08em'}}>{c.owner_name}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:10,color:'rgba(255,255,255,.5)',marginBottom:2}}>Fatura atual</div>
                <div style={{fontFamily:'var(--mono)',fontSize:14,fontWeight:500}}>R$ {fmt(c.current_bill)}</div>
              </div>
            </div>
            <div style={{height:4,background:'rgba(255,255,255,.15)',borderRadius:2,marginTop:14,overflow:'hidden'}}>
              <div style={{height:'100%',borderRadius:2,background:'rgba(255,255,255,.7)',width:`${pct}%`}} />
            </div>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:6}}>
              <span style={{fontSize:10,color:'rgba(255,255,255,.4)'}}>Usado: R$ {fmt(c.current_bill)} de R$ {fmt(c.limit_amount)}</span>
              <span style={{fontSize:10,color:'rgba(255,255,255,.4)'}}>Vence {c.due_day.toString().padStart(2,'0')}/06</span>
            </div>
          </div>
        )
      })}

      <SectionHeader title="Gastos por categoria" />
      <div style={s.card}>
        {topCats.length===0 && <div style={{color:'var(--text3)',fontSize:13,textAlign:'center',padding:'1rem'}}>Sem despesas neste período.</div>}
        {topCats.map(([cat,val],i)=>{
          const pct = Math.round(((val as number)/total)*100)
          return (
            <div key={cat} style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
              <div style={{width:32,height:32,borderRadius:8,background:colors[i]+'22',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>{catEmoji[cat]||'📦'}</div>
              <div style={{flex:1}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                  <span style={{fontSize:12,fontWeight:500,textTransform:'capitalize'}}>{cat}</span>
                  <span style={{fontSize:12,fontFamily:'var(--mono)',color:colors[i]}}>{pct}%</span>
                </div>
                <div style={{height:6,background:'var(--bg4)',borderRadius:3,overflow:'hidden'}}>
                  <div style={{height:'100%',borderRadius:3,background:colors[i],width:`${pct}%`}} />
                </div>
              </div>
              <div style={{fontFamily:'var(--mono)',fontSize:12,color:'var(--text2)',minWidth:70,textAlign:'right'}}>R$ {fmt(val as number)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MetasPage({ goals, transactions, onNewMeta, onNewRenda }: any) {
  const salary  = transactions.filter((t: Transaction)=>t.type==='income'&&t.income_type==='salario').reduce((a: number,t: Transaction)=>a+t.amount,0) || 8500
  const comissao= transactions.filter((t: Transaction)=>t.type==='income'&&t.income_type==='comissao').reduce((a: number,t: Transaction)=>a+t.amount,0) || 2300
  const bonus   = transactions.filter((t: Transaction)=>t.type==='income'&&t.income_type==='bonus').reduce((a: number,t: Transaction)=>a+t.amount,0) || 2000
  const totalRenda = salary + comissao + bonus

  return (
    <div style={s.page}>
      <SectionHeader title="Renda do mês" link="+ Lançar" onLink={onNewRenda} />
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
        {[
          {label:'Salário',val:salary,color:'var(--green)'},
          {label:'Comissão',val:comissao,color:'var(--yellow)'},
          {label:'Bônus',val:bonus,color:'var(--blue)'},
          {label:'Total renda',val:totalRenda,color:'var(--text)'},
        ].map(item=>(
          <div key={item.label} style={s.salaryCard}>
            <div style={{fontSize:10,color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:6}}>{item.label}</div>
            <div style={{fontFamily:'var(--mono)',fontSize:17,fontWeight:500,color:item.color}}>R$ {fmt(item.val)}</div>
          </div>
        ))}
      </div>

      <SectionHeader title="Metas" link="+ Nova" onLink={onNewMeta} />
      <div style={s.card}>
        {goals.map((g: Goal, i: number)=>{
          const pct = Math.min(100,Math.round((g.current_amount/g.target_amount)*100))
          const color = GOAL_COLORS[i%GOAL_COLORS.length]
          return (
            <div key={g.id} style={{marginBottom:16}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                <div style={{fontSize:13,fontWeight:500}}>{g.name}</div>
                <div style={{fontSize:12,color:'var(--text3)',fontFamily:'var(--mono)'}}>
                  R$ {fmtShort(g.current_amount)} / R$ {fmtShort(g.target_amount)}
                  <span style={{color,fontWeight:600,marginLeft:6}}>{pct}%</span>
                </div>
              </div>
              <div style={{height:8,background:'var(--bg4)',borderRadius:4,overflow:'hidden'}}>
                <div style={{height:'100%',borderRadius:4,background:color,width:`${pct}%`,transition:'width .6s ease'}} />
              </div>
            </div>
          )
        })}
      </div>

      <SectionHeader title="Orçamento mensal" />
      <div style={s.card}>
        {[
          {cat:'🛒 Alimentação',limit:2000,color:'#6c63ff'},
          {cat:'🏠 Moradia',limit:3000,color:'#ff6584'},
          {cat:'🚗 Transporte',limit:800,color:'#43e97b'},
          {cat:'🎮 Lazer',limit:500,color:'#f7971e'},
        ].map(b=>{
          const spent = transactions.filter((t: Transaction)=>t.type==='expense'&&b.cat.toLowerCase().includes(t.category)).reduce((a: number,t: Transaction)=>a+t.amount,0)||Math.round(b.limit*(0.4+Math.random()*0.5))
          const pct = Math.min(100,Math.round((spent/b.limit)*100))
          const over = pct > 90
          return (
            <div key={b.cat} style={{marginBottom:14}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                <span style={{fontSize:13,fontWeight:500}}>{b.cat}</span>
                <span style={{fontSize:12,fontFamily:'var(--mono)',color:over?'var(--red)':b.color}}>R$ {fmt(spent)} / R$ {fmt(b.limit)} {pct}%</span>
              </div>
              <div style={{height:8,background:'var(--bg4)',borderRadius:4,overflow:'hidden'}}>
                <div style={{height:'100%',borderRadius:4,background:over?'var(--red)':b.color,width:`${pct}%`}} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PerfilPage({ user, signOut }: { user: any; signOut: ()=>void }) {
  return (
    <div style={s.page}>
      <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20}}>
        <div style={{width:60,height:60,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,fontWeight:700}}>MJ</div>
        <div>
          <div style={{fontSize:18,fontWeight:600}}>Família Silva-Mendes</div>
          <div style={{fontSize:13,color:'var(--text3)',marginTop:2}}>{user.email}</div>
          <div style={{marginTop:6,display:'inline-block',background:'rgba(108,99,255,.15)',color:'var(--accent)',borderRadius:20,padding:'3px 10px',fontSize:11,fontWeight:600}}>👥 2 usuários</div>
        </div>
      </div>

      <div style={s.card}>
        {[
          {icon:'👤',bg:'rgba(108,99,255,.15)',name:'Maria Silva',sub:'maria@email.com · Admin',tag:'Ativo',tagColor:'var(--accent)',tagBg:'rgba(108,99,255,.15)'},
          {icon:'👤',bg:'rgba(67,233,123,.15)',name:'João Mendes',sub:'joao@email.com · Membro',tag:'Ativo',tagColor:'var(--green)',tagBg:'rgba(67,233,123,.15)'},
        ].map((u,i)=>(
          <div key={i} style={{...s.settingItem,...(i===1?{borderBottom:'none'}:{})}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:36,height:36,borderRadius:10,background:u.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:17}}>{u.icon}</div>
              <div><div style={{fontSize:14,fontWeight:500}}>{u.name}</div><div style={{fontSize:11,color:'var(--text3)',marginTop:1}}>{u.sub}</div></div>
            </div>
            <div style={{background:u.tagBg,color:u.tagColor,borderRadius:20,padding:'3px 10px',fontSize:11,fontWeight:600}}>{u.tag}</div>
          </div>
        ))}
      </div>

      <div style={{...s.card,marginTop:12}}>
        {[
          {icon:'🔔',bg:'rgba(247,151,30,.15)',name:'Notificações',sub:'Alertas de gastos e vencimentos'},
          {icon:'🔒',bg:'rgba(56,178,255,.15)',name:'Biometria / PIN',sub:'Proteção de acesso'},
          {icon:'📊',bg:'rgba(67,233,123,.15)',name:'Relatório mensal',sub:'Enviar por e-mail todo dia 1'},
        ].map((item,i)=>(
          <div key={i} style={s.settingItem}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:36,height:36,borderRadius:10,background:item.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:17}}>{item.icon}</div>
              <div><div style={{fontSize:14,fontWeight:500}}>{item.name}</div><div style={{fontSize:11,color:'var(--text3)',marginTop:1}}>{item.sub}</div></div>
            </div>
            <Toggle />
          </div>
        ))}
        <div onClick={signOut} style={{...s.settingItem,borderBottom:'none',cursor:'pointer'}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:36,height:36,borderRadius:10,background:'rgba(255,101,132,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:17}}>🚪</div>
            <div><div style={{fontSize:14,fontWeight:500}}>Sair da conta</div><div style={{fontSize:11,color:'var(--text3)',marginTop:1}}>Desconectar este dispositivo</div></div>
          </div>
          <div style={{fontSize:18,color:'var(--text3)'}}>›</div>
        </div>
      </div>
    </div>
  )
}

function Toggle() {
  const [on, setOn] = useState(true)
  return (
    <div onClick={()=>setOn(!on)} style={{width:42,height:24,background:on?'var(--accent)':'var(--bg4)',borderRadius:12,position:'relative',cursor:'pointer',transition:'background .2s',flexShrink:0}}>
      <div style={{position:'absolute',top:3,left:on?21:3,width:18,height:18,borderRadius:'50%',background:'#fff',transition:'left .2s'}} />
    </div>
  )
}

function SectionHeader({ title, link, onLink }: { title: string; link?: string; onLink?: ()=>void }) {
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
      <div style={{fontSize:15,fontWeight:600}}>{title}</div>
      {link && <div onClick={onLink} style={{fontSize:12,color:'var(--accent)',cursor:'pointer'}}>{link}</div>}
    </div>
  )
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const s: Record<string, React.CSSProperties> = {
  topbar:{padding:'14px 20px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:50,background:'var(--bg)',borderBottom:'1px solid var(--border)'},
  logo:{fontSize:17,fontWeight:700,letterSpacing:-0.5},
  notifBtn:{width:34,height:34,borderRadius:'50%',background:'var(--bg3)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontSize:16},
  avatar:{width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:600,cursor:'pointer'},
  bottomNav:{position:'fixed',bottom:0,left:'50%',transform:'translateX(-50%)',width:'100%',maxWidth:430,background:'var(--bg2)',borderTop:'1px solid var(--border)',display:'flex',padding:'8px 0 16px',zIndex:50},
  navItem:{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,cursor:'pointer',padding:'4px 0'},
  navLabel:{fontSize:10,color:'var(--text3)',fontWeight:500,transition:'color .2s'},
  navDot:{width:4,height:4,borderRadius:'50%',background:'var(--accent)'},
  fab:{position:'fixed',bottom:80,right:'calc(50% - 215px + 16px)',width:52,height:52,background:'var(--accent)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,color:'#fff',cursor:'pointer',boxShadow:'0 4px 20px rgba(108,99,255,.4)',zIndex:40,border:'none',fontFamily:'var(--font)'},
  page:{padding:'16px 20px'},
  card:{background:'var(--bg2)',borderRadius:16,border:'1px solid var(--border)',padding:16,marginBottom:12},
  hero:{background:'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)',borderRadius:20,padding:'22px 18px',marginBottom:16},
  heroLabel:{fontSize:12,color:'rgba(255,255,255,.5)',fontWeight:500,letterSpacing:'.08em',textTransform:'uppercase',marginBottom:6},
  heroBalance:{fontFamily:'var(--mono)',fontSize:30,fontWeight:500,letterSpacing:-1},
  heroSub:{fontSize:12,color:'rgba(255,255,255,.4)'},
  heroItem:{flex:1,background:'rgba(255,255,255,.06)',borderRadius:12,padding:'10px 12px'},
  heroItemLabel:{fontSize:10,color:'rgba(255,255,255,.4)',marginBottom:4,textTransform:'uppercase',letterSpacing:'.06em'},
  periodTab:{padding:'6px 14px',borderRadius:20,border:'1px solid var(--border)',background:'var(--bg3)',color:'var(--text3)',fontSize:12,fontWeight:500,cursor:'pointer',whiteSpace:'nowrap' as const,fontFamily:'var(--font)'},
  periodTabActive:{background:'var(--accent)',borderColor:'var(--accent)',color:'#fff'},
  userBtn:{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'9px 12px',borderRadius:12,border:'1px solid var(--border)',background:'var(--bg3)',cursor:'pointer'},
  userBtnActive:{borderColor:'var(--accent)',background:'rgba(108,99,255,.12)'},
  qaBtn:{background:'var(--bg3)',borderRadius:12,border:'1px solid var(--border)',padding:'12px 8px',display:'flex',flexDirection:'column',alignItems:'center',gap:6,cursor:'pointer'},
  qaIcon:{width:36,height:36,borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:17},
  qaLabel:{fontSize:10,color:'var(--text2)',fontWeight:500,textAlign:'center'},
  txItem:{display:'flex',alignItems:'center',gap:12,padding:'11px 0',borderBottom:'1px solid var(--border)'},
  txIcon:{width:40,height:40,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0},
  txName:{fontSize:13,fontWeight:500,whiteSpace:'nowrap' as const,overflow:'hidden',textOverflow:'ellipsis'},
  txCat:{fontSize:11,color:'var(--text3)',marginTop:2},
  overlay:{position:'fixed',inset:0,background:'rgba(0,0,0,.7)',zIndex:100,display:'flex',alignItems:'flex-end',justifyContent:'center'},
  modal:{background:'var(--bg2)',borderRadius:'24px 24px 0 0',width:'100%',maxWidth:430,padding:'20px 20px 36px',maxHeight:'90vh',overflowY:'auto' as const},
  handle:{width:36,height:4,background:'var(--bg4)',borderRadius:2,margin:'0 auto 18px'},
  modalTitle:{fontSize:17,fontWeight:600,marginBottom:18},
  typeToggle:{display:'flex',gap:8,marginBottom:16},
  typeBtn:{flex:1,padding:10,borderRadius:10,border:'1px solid var(--border)',background:'var(--bg3)',color:'var(--text2)',fontFamily:'var(--font)',fontSize:13,fontWeight:500,cursor:'pointer',textAlign:'center' as const},
  typeBtnIncome:{background:'rgba(67,233,123,.15)',borderColor:'var(--green)',color:'var(--green)'},
  typeBtnExpense:{background:'rgba(255,101,132,.15)',borderColor:'var(--red)',color:'var(--red)'},
  label:{display:'block',fontSize:12,color:'var(--text2)',fontWeight:500,marginBottom:6},
  input:{width:'100%',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:10,padding:'11px 14px',color:'var(--text)',fontFamily:'var(--font)',fontSize:14,outline:'none'},
  catChip:{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:10,padding:'8px 6px',display:'flex',flexDirection:'column',alignItems:'center',gap:4,cursor:'pointer'},
  catChipSel:{borderColor:'var(--accent)',background:'rgba(108,99,255,.15)'},
  btnSubmit:{width:'100%',padding:14,background:'var(--accent)',border:'none',borderRadius:12,color:'#fff',fontFamily:'var(--font)',fontSize:15,fontWeight:600,cursor:'pointer',marginTop:4},
  ccCard:{borderRadius:20,padding:'20px 18px',marginBottom:12,cursor:'pointer',color:'#fff'},
  ccChip:{width:32,height:24,background:'rgba(255,255,255,.3)',borderRadius:5,marginBottom:14},
  ccNum:{fontFamily:'var(--mono)',fontSize:14,letterSpacing:3,color:'rgba(255,255,255,.8)',marginBottom:14},
  settingItem:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'13px 0',borderBottom:'1px solid var(--border)'},
  salaryCard:{background:'var(--bg3)',borderRadius:12,border:'1px solid var(--border)',padding:14},
}
