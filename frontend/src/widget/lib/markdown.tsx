/**
 * Markdown — renders assistant content as GitHub-flavored markdown.
 * Visual styling lives in the `.ai-md` rules injected once by ChatPanel.
 */
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function Markdown({ children }: { children: string }) {
  return (
    <div className="ai-md">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
}
