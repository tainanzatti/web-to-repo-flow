import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import type { ChatThread, ChatThreadDetail, ChatUIMessage } from './chat'

function mapThread(row: { id: string; title: string; created_at: string; updated_at: string }): ChatThread {
  return { id: row.id, title: row.title, createdAt: row.created_at, updatedAt: row.updated_at }
}

function mapMessage(row: { id: string; role: string; parts: unknown; created_at: string }): ChatUIMessage {
  return {
    id: row.id,
    role: row.role === 'user' ? 'user' : 'assistant',
    parts: Array.isArray(row.parts) ? row.parts as ChatUIMessage['parts'] : [],
    createdAt: row.created_at,
  }
}

export const listChatThreads = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ChatThread[]> => {
    const { data, error } = await context.supabase
      .from('chat_threads')
      .select('id, title, created_at, updated_at')
      .eq('user_id', context.userId)
      .order('updated_at', { ascending: false })
      .limit(100)
    if (error) throw error
    return (data ?? []).map(mapThread)
  })

export const createChatThread = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ title: z.string().trim().min(1).max(80).optional() }).parse(data ?? {}))
  .handler(async ({ data, context }): Promise<ChatThread> => {
    const { data: row, error } = await context.supabase
      .from('chat_threads')
      .insert({ user_id: context.userId, title: data.title ?? 'Nova conversa' })
      .select('id, title, created_at, updated_at')
      .single()
    if (error) throw error
    return mapThread(row)
  })

export const getChatThread = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ threadId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }): Promise<ChatThreadDetail> => {
    const { data: thread, error: threadError } = await context.supabase
      .from('chat_threads')
      .select('id, title, created_at, updated_at')
      .eq('id', data.threadId)
      .eq('user_id', context.userId)
      .maybeSingle()
    if (threadError) throw threadError
    if (!thread) throw new Error('Conversa não encontrada.')
    const { data: messages, error: messagesError } = await context.supabase
      .from('chat_messages')
      .select('id, role, parts, created_at')
      .eq('thread_id', data.threadId)
      .eq('user_id', context.userId)
      .order('created_at', { ascending: true })
      .limit(500)
    if (messagesError) throw messagesError
    return { thread: mapThread(thread), messages: (messages ?? []).map(mapMessage) }
  })

export const deleteChatThread = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ threadId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { error } = await context.supabase
      .from('chat_threads')
      .delete()
      .eq('id', data.threadId)
      .eq('user_id', context.userId)
    if (error) throw error
    return { ok: true }
  })

export const chatThreadsQueryOptions = queryOptions({
  queryKey: ['chat-threads'],
  queryFn: () => listChatThreads(),
})

export const chatThreadQueryOptions = (threadId: string) => queryOptions({
  queryKey: ['chat-thread', threadId],
  queryFn: () => getChatThread({ data: { threadId } }),
})
