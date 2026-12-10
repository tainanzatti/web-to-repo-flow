export type ChatTextPart = { type: 'text'; text: string }
export type ChatRole = 'user' | 'assistant'

export type ChatUIMessage = {
  id: string
  role: ChatRole
  parts: ChatTextPart[]
  createdAt?: string
}

export type ChatThread = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

export type ChatThreadDetail = {
  thread: ChatThread
  messages: ChatUIMessage[]
}

export function messageText(message: ChatUIMessage): string {
  return message.parts.filter((part) => part.type === 'text').map((part) => part.text).join('')
}
