-- =====================================================
-- finFamília — Script SQL para o Supabase
-- Cole este script no SQL Editor do Supabase
-- =====================================================

-- 1. Tabela de famílias
CREATE TABLE families (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Perfis de usuário (vinculados ao auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  family_id UUID REFERENCES families(id),
  full_name TEXT NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin','member')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Lançamentos financeiros
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  type TEXT CHECK (type IN ('income','expense')) NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  category TEXT NOT NULL,
  icon TEXT DEFAULT '📦',
  date DATE NOT NULL,
  income_type TEXT,
  card_id UUID,
  notes TEXT,
  owner_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Cartões de crédito
CREATE TABLE credit_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  owner_name TEXT NOT NULL,
  last_four TEXT NOT NULL,
  limit_amount NUMERIC(12,2) NOT NULL,
  current_bill NUMERIC(12,2) DEFAULT 0,
  due_day INTEGER NOT NULL,
  color_from TEXT DEFAULT '#1a1a3e',
  color_to TEXT DEFAULT '#6c63ff',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Metas financeiras
CREATE TABLE goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '🎯',
  target_amount NUMERIC(12,2) NOT NULL,
  current_amount NUMERIC(12,2) DEFAULT 0,
  deadline DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE families     ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals        ENABLE ROW LEVEL SECURITY;

-- Profiles: usuário vê apenas seu próprio perfil
CREATE POLICY "Ver próprio perfil" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Transactions: todos da mesma família veem
CREATE POLICY "Família vê transações" ON transactions
  FOR ALL USING (
    family_id IN (SELECT family_id FROM profiles WHERE id = auth.uid())
  );

-- Credit cards: todos da mesma família
CREATE POLICY "Família vê cartões" ON credit_cards
  FOR ALL USING (
    family_id IN (SELECT family_id FROM profiles WHERE id = auth.uid())
  );

-- Goals: todos da mesma família
CREATE POLICY "Família vê metas" ON goals
  FOR ALL USING (
    family_id IN (SELECT family_id FROM profiles WHERE id = auth.uid())
  );

-- =====================================================
-- TRIGGER: cria perfil automaticamente ao cadastrar
-- =====================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email), 'member');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
