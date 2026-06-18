import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AiStatus, ChatConfig, ChatUsage, Message } from '../types'
import { getHealth, sendChat } from '../lib/api'

/** Assistant messages whose content starts with this are rendered as errors. */
export const ERROR_PREFIX = '__ERROR__'

export interface UseChat {
  messages: Message[]
  input: string
  setInput: (v: string) => void
  loading: boolean
  status: AiStatus
  model: string
  usage: ChatUsage | null
  send: (text?: string) => void
  stop: () => void
}

/**
 * Owns the conversation: health check on mount, send (streaming or single
 * response), stop via AbortController, and error handling. Mirrors the state
 * model of a full-page chat view so it ports cleanly.
 */
export function useChat(config: ChatConfig): UseChat {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<AiStatus>('checking')
  const [model, setModel] = useState('')
  const [usage, setUsage] = useState<ChatUsage | null>(null)

  // Refs let the stable `send` callback read the latest values without
  // re-binding on every keystroke, and let async handlers bail after unmount.
  const abortRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)
  const configRef = useRef(config)
  configRef.current = config
  const inputRef = useRef(input)
  inputRef.current = input
  const loadingRef = useRef(loading)
  loadingRef.current = loading
  const statusRef = useRef(status)
  statusRef.current = status
  const messagesRef = useRef(messages)
  messagesRef.current = messages

  useEffect(() => {
    mountedRef.current = true
    const ctrl = new AbortController()
    getHealth(configRef.current, ctrl.signal)
      .then((h) => {
        if (!mountedRef.current) return
        setStatus(h.status === 'available' ? 'available' : 'not_configured')
        setModel(h.model || '')
      })
      .catch(() => {
        // AbortError on unmount is expected; only surface real failures.
        if (mountedRef.current && !ctrl.signal.aborted) setStatus('offline')
      })
    return () => {
      mountedRef.current = false
      ctrl.abort()
      abortRef.current?.abort()
    }
  }, [])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const send = useCallback(async (overrideText?: string) => {
    const text = (overrideText ?? inputRef.current).trim()
    if (!text || loadingRef.current || statusRef.current !== 'available') return

    // Prior turns become the conversation context. Read the ref BEFORE the
    // setMessages below so the just-sent message and placeholder are excluded.
    // Error sentinels are stripped so the model never sees its own failures.
    const conversation = messagesRef.current
      .filter((m) => !(m.role === 'assistant' && m.content.startsWith(ERROR_PREFIX)))
      .map((m) => ({ role: m.role, content: m.content }))

    setInput('')
    setLoading(true)
    // Append the user message + an empty assistant placeholder we fill in.
    setMessages((prev) => [...prev, { role: 'user', content: text }, { role: 'assistant', content: '' }])

    const controller = new AbortController()
    abortRef.current = controller
    const cfg = configRef.current
    const stream = cfg.stream !== false

    // Replace the trailing assistant placeholder with an absolute value.
    // Absolute (not append) keeps it idempotent under React's dev double-invoke.
    const setLastAssistant = (content: string) =>
      setMessages((prev) => {
        const next = prev.slice()
        for (let i = next.length - 1; i >= 0; i--) {
          if (next[i].role === 'assistant') {
            next[i] = { role: 'assistant', content }
            break
          }
        }
        return next
      })

    try {
      const result = await sendChat(
        cfg,
        { message: text, conversation },
        { stream, signal: controller.signal, onDelta: (full) => { if (mountedRef.current) setLastAssistant(full) } },
      )
      if (mountedRef.current) {
        setLastAssistant(result.response)
        setUsage(result.usage)
      }
    } catch (e) {
      const aborted = (e as Error)?.name === 'AbortError' || controller.signal.aborted
      if (mountedRef.current) {
        if (aborted) {
          // Keep any partial streamed text; only flag "stopped" if nothing arrived.
          setMessages((prev) => {
            const next = prev.slice()
            for (let i = next.length - 1; i >= 0; i--) {
              if (next[i].role === 'assistant') {
                if (!next[i].content) next[i] = { role: 'assistant', content: `${ERROR_PREFIX}Request stopped` }
                break
              }
            }
            return next
          })
        } else {
          setLastAssistant(`${ERROR_PREFIX}${(e as Error)?.message || 'Connection error'}`)
        }
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null
      if (mountedRef.current) setLoading(false)
    }
  }, [])

  return useMemo(
    () => ({ messages, input, setInput, loading, status, model, usage, send, stop }),
    [messages, input, loading, status, model, usage, send, stop],
  )
}
