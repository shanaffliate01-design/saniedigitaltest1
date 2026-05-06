import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function generateTicketId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = 'SD-'
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function useReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchAll() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error) setReports(data || [])
    } catch {}
    setLoading(false)
  }

useEffect(() => {
  fetchAll()
}, [])

  async function createReport({ username, platform, email, product, message }) {
    if (email) {
      try {
        const { data: existing } = await supabase
          .from('reports')
          .select('id, ticket_id, status, product')
          .ilike('email', email.trim())
          .in('status', ['pending', 'in_progress'])
          .limit(1)
        if (existing && existing.length > 0) {
          const err = new Error('OPEN_REPORT_EXISTS')
          err.ticket = existing[0]
          throw err
        }
      } catch (e) {
        if (e.message === 'OPEN_REPORT_EXISTS') throw e
      }
    }

    let customer_id = null
    if (email) {
      try {
        const { data: found } = await supabase
          .from('customers')
          .select('id')
          .ilike('email', email.trim())
          .limit(1)
        if (found && found.length > 0) customer_id = found[0].id
      } catch {}
    }

    let ticket_id = generateTicketId()
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await supabase
        .from('reports').select('id').eq('ticket_id', ticket_id).limit(1)
      if (!existing || existing.length === 0) break
      ticket_id = generateTicketId()
    }

    const payload = {
      ticket_id,
      username,
      platform,
      product: product || null,
      email: email?.trim().toLowerCase() || null,
      message,
      status: 'pending',
      customer_id
    }

    let { data, error } = await supabase.from('reports').insert(payload).select().single()

    // If product column doesn't exist yet, retry without it
    if (error && error.message?.includes('product')) {
      const { product: _p, ...payloadWithoutProduct } = payload
      const retry = await supabase.from('reports').insert(payloadWithoutProduct).select().single()
      data = retry.data
      error = retry.error
    }

    if (error) throw error
    setReports(prev => [data, ...prev])
    return data
  }

  async function updateStatus(id, status, reply = {}) {
    const update = { status }
    update.support_updated_at = new Date().toISOString()
    if (status === 'solved') update.resolved_at = new Date().toISOString()
    if (reply.reply_email    !== undefined) update.reply_email    = reply.reply_email    || null
    if (reply.reply_password !== undefined) update.reply_password = reply.reply_password || null
    if (reply.reply_note     !== undefined) update.reply_note     = reply.reply_note     || null

    let { data, error } = await supabase
      .from('reports').update(update).eq('id', id).select().single()

    // If reply columns don't exist yet, retry with status only
    if (error && error.message && error.message.includes('schema cache')) {
      const fallback = { status }
      if (status === 'solved') fallback.resolved_at = new Date().toISOString()
      const res = await supabase.from('reports').update(fallback).eq('id', id).select().single()
      if (res.error) return { error: res.error.message || 'Save failed' }
      setReports(prev => prev.map(r => r.id === id ? res.data : r))
      return { error: 'Reply columns missing — run the SQL first, then try again.' }
    }

    if (error) return { error: error.message || 'Save failed' }
    setReports(prev => prev.map(r => r.id === id ? data : r))
    return { error: null }
  }

  async function fetchByEmail(email) {
    if (!email) return []
    try {
      const { data } = await supabase
        .from('reports')
        .select('*')
        .ilike('email', email.trim())
        .order('created_at', { ascending: false })
      return data || []
    } catch {
      return []
    }
  }

  async function fetchByTicketId(ticketId) {
    if (!ticketId) return null
    try {
      const { data } = await supabase
        .from('reports')
        .select('*')
        .ilike('ticket_id', ticketId.trim())
        .single()
      return data || null
    } catch {
      return null
    }
  }

  return { reports, loading, createReport, updateStatus, fetchByEmail, fetchByTicketId, refresh: fetchAll }
}
