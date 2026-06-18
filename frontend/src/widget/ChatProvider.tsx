import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ChatConfig } from './types'
import { ERROR_PREFIX, useChat, type UseChat } from './hooks/useChat'

interface ChatContextValue extends UseChat {
  config: ChatConfig
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
  /** A completed reply arrived while the panel was closed. */
  unread: boolean
}

const ChatContext = createContext<ChatContextValue | null>(null)

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChatContext must be used within <ChatProvider>')
  return ctx
}

export function ChatProvider({ config, children }: { config: ChatConfig; children: ReactNode }) {
  const chat = useChat(config)
  const [isOpen, setIsOpen] = useState(false)
  const [unread, setUnread] = useState(false)

  // Count completed (non-empty, non-error) assistant replies. When it grows
  // while the panel is closed, light the unread dot on the launcher.
  const completedReplies = chat.messages.filter(
    (m) => m.role === 'assistant' && m.content !== '' && !m.content.startsWith(ERROR_PREFIX),
  ).length
  const prevReplies = useRef(completedReplies)
  useEffect(() => {
    if (completedReplies > prevReplies.current && !isOpen) setUnread(true)
    prevReplies.current = completedReplies
  }, [completedReplies, isOpen])

  // Opening always clears the unread indicator.
  useEffect(() => {
    if (isOpen) setUnread(false)
  }, [isOpen])

  const value = useMemo<ChatContextValue>(
    () => ({
      ...chat,
      config,
      isOpen,
      unread,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((v) => !v),
    }),
    [chat, config, isOpen, unread],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
