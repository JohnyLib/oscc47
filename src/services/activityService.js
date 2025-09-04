import { supabase } from './supabaseClient'

export const logActivity = async ({ userId, actionType, payload }) => {
  const { data, error } = await supabase.from('activities').insert({
    user_id: userId,
    action_type: actionType,
    payload,
  }).select().single()
  if (error) throw error
  return data
}

export const getAllActivities = async () => {
  const { data, error } = await supabase.from('activities').select('id, created_at, action_type, payload, user:profiles(email, full_name, provider)')
  if (error) throw error
  return data
}

export const getActivityCountsByUser = async () => {
  const { data, error } = await supabase.rpc('activity_counts_by_user')
  if (error) throw error
  return data
}
