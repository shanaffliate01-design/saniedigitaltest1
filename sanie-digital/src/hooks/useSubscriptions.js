import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useSubscriptions() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCustomers() {
      setLoading(true)
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) {
        console.error('Failed to load customers:', error.message)
      } else {
        setCustomers(data || [])
      }
      setLoading(false)
    }
    fetchCustomers()
  }, [])

  const addCustomer = useCallback(async (customer) => {
    const row = {
      ...customer,
      created_at: new Date().toISOString()
    }
    const { data, error } = await supabase
      .from('customers')
      .insert([row])
      .select()
      .single()
    if (error) {
      console.error('Failed to add customer:', error.message)
      return null
    }
    setCustomers(prev => [data, ...prev])
    return data
  }, [])

  const updateCustomer = useCallback(async (id, updates) => {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) {
      console.error('Failed to update customer:', error.message)
      return
    }
    setCustomers(prev => prev.map(c => c.id === id ? data : c))
  }, [])

  const deleteCustomer = useCallback(async (id) => {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)
    if (error) {
      console.error('Failed to delete customer:', error.message)
      return
    }
    setCustomers(prev => prev.filter(c => c.id !== id))
  }, [])

  return { customers, loading, addCustomer, updateCustomer, deleteCustomer }
}
