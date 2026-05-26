# finFamília 💰

App de gestão financeira familiar — PWA (funciona como app no celular)

---

## 🚀 Como colocar no ar em 4 passos

---

### PASSO 1 — Criar conta no Supabase (banco de dados gratuito)

1. Acesse **https://supabase.com** e clique em "Start your project"
2. Crie uma conta (pode usar Google)
3. Clique em **"New project"**
4. Preencha:
   - **Name:** finfamilia
   - **Database Password:** crie uma senha forte (anote!)
   - **Region:** South America (São Paulo)
5. Clique em **"Create new project"** e aguarde ~2 min

6. No menu lateral, clique em **"SQL Editor"**
7. Cole TODO o conteúdo do arquivo `supabase_schema.sql` e clique em **"Run"**

8. Ainda no Supabase, vá em **Settings → API**
9. Copie e salve:
   - **Project URL** (ex: https://xxxx.supabase.co)
   - **anon public key** (começa com eyJ...)

---

### PASSO 2 — Criar conta no GitHub e subir o código

1. Acesse **https://github.com** e crie uma conta gratuita
2. Clique em **"New repository"**
3. Nome: `finfamilia` → clique em **"Create repository"**
4. Instale o **GitHub Desktop**: https://desktop.github.com
5. No GitHub Desktop:
   - Clone o repositório criado
   - Copie todos os arquivos desta pasta para dentro
   - Clique em **"Commit to main"**
   - Clique em **"Push origin"**

---

### PASSO 3 — Deploy na Vercel (hospedagem gratuita)

1. Acesse **https://vercel.com** e crie conta com GitHub
2. Clique em **"Add New Project"**
3. Selecione o repositório `finfamilia`
4. Antes de clicar em Deploy, vá em **"Environment Variables"** e adicione:

   | Nome | Valor |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | (URL copiada do Supabase) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (chave copiada do Supabase) |

5. Clique em **"Deploy"** e aguarde ~2 min
6. Ao final, a Vercel exibe seu link: `https://finfamilia.vercel.app`

---

### PASSO 4 — Criar os usuários da família

1. No Supabase, vá em **Authentication → Users**
2. Clique em **"Invite user"**
3. Digite o e-mail do primeiro usuário (Maria) → "Send invite"
4. Repita para o segundo usuário (João)
5. Cada um recebe um e-mail para definir a senha

---

## 📱 Instalar como app no celular

### Android:
1. Abra o Chrome e acesse seu link da Vercel
2. Toque nos 3 pontinhos → **"Adicionar à tela inicial"**
3. Pronto! O app aparece na tela igual a qualquer app

### iPhone (iOS):
1. Abra o Safari e acesse seu link da Vercel
2. Toque no botão de compartilhar (quadrado com seta)
3. Toque em **"Adicionar à Tela de Início"**
4. Pronto!

---

## 🔧 Estrutura do projeto

```
finfamilia/
├── src/
│   ├── pages/
│   │   ├── _app.tsx        # Configuração global + PWA
│   │   ├── index.tsx       # App principal (todas as telas)
│   │   └── login.tsx       # Tela de login
│   ├── lib/
│   │   ├── supabase.ts     # Cliente do banco de dados
│   │   └── useAuth.ts      # Hook de autenticação
│   └── styles/
│       └── globals.css     # Estilos globais
├── public/
│   └── manifest.json       # Configuração PWA
├── supabase_schema.sql     # Script do banco de dados
└── package.json
```

---

## 💡 Funcionalidades

- ✅ Login seguro por e-mail e senha
- ✅ Compartilhado entre 2 usuários em tempo real
- ✅ Dashboard com saldo, entradas e saídas
- ✅ Gráfico de fluxo mensal
- ✅ Lançamento de receitas e despesas com categorias
- ✅ Salário, comissão e bônus separados
- ✅ Seleção de data em todos os lançamentos
- ✅ Cartões de crédito com limite e fatura
- ✅ Metas com barra de progresso
- ✅ Orçamento por categoria
- ✅ Filtros por usuário e período
- ✅ PWA — instala como app no Android e iPhone
- ✅ Design responsivo mobile-first

---

## ❓ Dúvidas

Abra uma nova conversa no Claude e envie sua dúvida!
