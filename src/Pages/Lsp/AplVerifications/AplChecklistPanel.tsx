import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type {
  LspAplChecklistResult,
  LspAplChecklistResultValue,
} from '@project/Types/Features/lsp'
import {
  LSP_APL_CHECKLIST_LABELS,
  LSP_APL_CHECKLIST_RESULT_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

import { isChecklistItemSatisfied } from './aplRules'

const KEY = 'lsp.aplVerifications.checklist'
const RESULTS: LspAplChecklistResultValue[] = ['YES', 'NO', 'NA']

interface AplChecklistPanelProps {
  checklist: LspAplChecklistResult[]
  editable: boolean
  onChange: (
    key: LspAplChecklistResult['key'],
    patch: Partial<Omit<LspAplChecklistResult, 'key'>>
  ) => void
}

/** Verification checklist: Yes / No / N/A per item, with a comment. */
const AplChecklistPanel: React.FC<AplChecklistPanelProps> = ({
  checklist,
  editable,
  onChange,
}) => {
  const { t } = useAppTranslation()
  const answered = checklist.filter(isChecklistItemSatisfied).length

  return (
    <div>
      <p className="mb-3 text-xs text-gray-600">
        {t(`${KEY}.progress`, { done: answered, total: checklist.length })}
      </p>
      <ol className="space-y-3">
        {checklist.map((item, index) => {
          const name = `checklist-${item.key}`
          const needsReason = item.result === 'NA' && !item.comment.trim()
          return (
            <li
              key={item.key}
              className="rounded-lg border border-gray-200 p-3"
            >
              <p className="text-sm font-medium text-gray-900">
                {index + 1}. {lspLabel(t, LSP_APL_CHECKLIST_LABELS, item.key)}
              </p>
              <div
                role="radiogroup"
                aria-label={lspLabel(t, LSP_APL_CHECKLIST_LABELS, item.key)}
                className="mt-2 flex flex-wrap gap-4"
              >
                {RESULTS.map((result) => (
                  <label
                    key={result}
                    className="flex items-center gap-1.5 text-sm text-gray-700"
                  >
                    <input
                      type="radio"
                      name={name}
                      value={result}
                      checked={item.result === result}
                      disabled={!editable}
                      className="text-primary-600 focus:ring-primary-500"
                      onChange={() => {
                        onChange(item.key, { result })
                      }}
                    />
                    {lspLabel(t, LSP_APL_CHECKLIST_RESULT_LABELS, result)}
                  </label>
                ))}
              </div>
              <label className="mt-2 block text-xs font-medium text-gray-600">
                {item.result === 'NA'
                  ? `${t(`${KEY}.reason`)} *`
                  : t(`${KEY}.comment`)}
                <input
                  type="text"
                  maxLength={300}
                  value={item.comment}
                  disabled={!editable}
                  aria-invalid={needsReason}
                  className={`mt-1 block w-full rounded-lg border bg-white px-2 py-1.5 text-sm text-gray-900 focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 ${
                    needsReason
                      ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500'
                      : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                  }`}
                  onChange={(event) => {
                    onChange(item.key, { comment: event.target.value })
                  }}
                />
              </label>
              {needsReason && (
                <p className="mt-1 text-xs text-danger-700">
                  {t(`${KEY}.reasonRequired`)}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default AplChecklistPanel
