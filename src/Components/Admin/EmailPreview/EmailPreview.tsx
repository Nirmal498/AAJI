import { useMemo } from 'react'

import type React from 'react'

import { sanitizeHtml } from '@project/Utils/htmlUtils'

interface EmailPreviewProps {
  /** Accessible name of the preview frame */
  title: string
  html: string
  height?: number
}

const FRAME_STYLE =
  'body{margin:16px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#111827}p{margin:0 0 12px}'

/**
 * Shows email HTML the way a mail client would. The HTML is sanitized and
 * rendered in a sandboxed iframe (no scripts), so it cannot touch the app
 * or be affected by the app's styles.
 */
const EmailPreview: React.FC<EmailPreviewProps> = ({
  title,
  html,
  height = 320,
}) => {
  const srcDoc = useMemo(
    () =>
      `<!doctype html><html><head><meta charset="utf-8"><style>${FRAME_STYLE}</style></head><body>${sanitizeHtml(html)}</body></html>`,
    [html]
  )

  return (
    <iframe
      title={title}
      sandbox=""
      srcDoc={srcDoc}
      style={{ height }}
      className="w-full rounded-lg border border-gray-200 bg-white"
    />
  )
}

export default EmailPreview
