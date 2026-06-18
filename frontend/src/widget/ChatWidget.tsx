import { ChatProvider } from './ChatProvider'
import { Launcher } from './components/Launcher'
import { ChatPanel } from './components/ChatPanel'
import type { ChatConfig } from './types'

const DEFAULT_PROMPTS = [
  'What can you help me with?',
  'Explain how this chat widget works',
  'Write a haiku about TypeScript',
  'Show me an example markdown table',
]

const DEFAULTS: Required<Omit<ChatConfig, 'getAuthHeader'>> = {
  apiBaseUrl: '',
  showThemeToggle: true,
  suggestedPrompts: DEFAULT_PROMPTS,
  title: 'AI Assistant',
  stream: true,
  position: 'bottom-right',
}

/**
 * ChatWidget — the single public entry point. Drop `<ChatWidget />` once near
 * the root of an app. All configuration is optional; a host app injects auth,
 * branding, and prompts through `config`.
 */
export function ChatWidget({ config = {} }: { config?: ChatConfig }) {
  const resolved: ChatConfig = { ...DEFAULTS, ...config }
  return (
    <ChatProvider config={resolved}>
      <Launcher />
      <ChatPanel />
    </ChatProvider>
  )
}
