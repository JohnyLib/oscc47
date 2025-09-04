import { supabase } from './supabaseClient'

// Helper to ensure a row exists in public.users matching auth user
export const ensureUserRow = async ({ authId, email, fullName, raion, ipAddress }) => {
  const { data: existing, error: selErr } = await supabase
    .from('users')
    .select('id')
    .eq('auth_id', authId)
    .maybeSingle()
  if (selErr) throw selErr

  if (existing) return existing.id

  const { data, error } = await supabase
    .from('users')
    .insert({ auth_id: authId, email, full_name: fullName, raion, ip_address: ipAddress })
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

export const logAction = async ({ userId, actionType, inputData, ipAddress }) => {
  const { data, error } = await supabase
    .from('actions')
    .insert({ user_id: userId, action_type: actionType, input_data: inputData, ip_address: ipAddress })
    .select('id')
    .single()
  if (error) throw error
  return data
}

export const saveCereriData = async ({ userId, cerereNr, data, ipAddress }) => {
  const { data: row, error } = await supabase
    .from('cereri_data')
    .insert({ user_id: userId, cerere_nr: cerereNr, data })
    .select('id')
    .single()
  if (error) throw error
  return row
}

export const saveContestatieData = async ({ userId, data }) => {
  const { data: row, error } = await supabase
    .from('contestatii_data')
    .insert({ user_id: userId, data })
    .select('id')
    .single()
  if (error) throw error
  return row
}

export const saveRecursData = async ({ userId, data }) => {
  const { data: row, error } = await supabase
    .from('recurs_data')
    .insert({ user_id: userId, data })
    .select('id')
    .single()
  if (error) throw error
  return row
}
