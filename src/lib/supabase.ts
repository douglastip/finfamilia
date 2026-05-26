import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id?: string
  user_id: string
  family_id: string
  type: TransactionType
  description: string
  amount: number
  category: string
  icon: string
  date: string
  income_type?: string
  card_id?: string
  notes?: string
  created_at?: string
  owner_name?: string
}

export interface Goal {
  id?: string
  family_id: string
  name: string
  icon: string
  target_amount: number
  current_amount: number
  deadline?: string
  created_at?: string
}

export interface CreditCard {
  id?: string
  family_id: string
  owner_name: string
  last_four: string
  limit_amount: number
  current_bill: number
  due_day: number
  color_from: string
  color_to: string
}

export interface Profile {
  id: string
  family_id: string
  full_name: string
  email: string
  role: 'admin' | 'member'
}
