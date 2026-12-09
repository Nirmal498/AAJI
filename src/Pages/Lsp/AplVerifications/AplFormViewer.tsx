import { useState } from 'react'

import { MessageSquarePlus, Trash2 } from 'lucide-react'
import type React from 'react'

import IconButton from '@project/Components/Admin/IconButton'
import { Button } from '@project/Components/Common/Button'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import type {
  LspAplForm,
  LspAplFormCode,
  LspAplVerificationNote,
} from '@project/Types/Features/lsp'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

const KEY = 'lsp.aplVerifications.forms'
const MAX_NOTE_LENGTH = 500

interface AplFormViewerProps {
  forms: LspAplForm[]
  notes: LspAplVerificationNote[]
  /** `true` while the LSP Admin can still add comments */
  canComment: boolean
  onAddNote: (formCode: LspAplFormCode, sectionId: string, text: string) => void
  onRemoveNote: (id: string) => void
}

/**
 * The submitted APL forms, read-only (SOW Module 10). Sections and field
 * labels are shown as submitted. Comments are added per section.
 */
const AplFormViewer: React.FC<AplFormViewerProps> = ({
  forms,
  notes,
  canComment,
  onAddNote,
  onRemoveNote,
}) => {
  const { t } = useAppTranslation()
  const [activeCode, setActiveCode] = useState<LspAplFormCode>(
    forms[0]?.code ?? 'APL-01'
  )
  // Selected version per form. Absent = the latest one.
  const [versionByForm, setVersionByForm] = useState<
    Partial<Record<LspAplFormCode, number>>
  >({})
  const [commentingId, setCommentingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const form = forms.find((item) => item.code === activeCode) ?? forms[0]
  if (!form) return null

  const latest = form.versions[form.versions.length - 1]
  const selected =
    form.versions.find((item) => item.version === versionByForm[form.code]) ??
    latest
  if (!selected) return null

  const closeComment = () => {
    setCommentingId(null)
    setDraft('')
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t(`${KEY}.tabsLabel`)}
          className="flex gap-1 border-b border-gray-200"
        >
          {forms.map((item) => (
            <button
              key={item.code}
              type="button"
              role="tab"
              aria-selected={item.code === form.code}
              onClick={() => {
                setActiveCode(item.code)
                closeComment()
              }}
              className={`-mb-px border-b-2 px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                item.code === form.code
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {item.code}
            </button>
          ))}
        </div>

        {form.versions.length > 1 && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            {t(`${KEY}.version`)}
            <select
              className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
              value={selected.version}
              onChange={(event) => {
                setVersionByForm((prev) => ({
                  ...prev,
                  [form.code]: Number(event.target.value),
                }))
              }}
            >
              {form.versions.map((item) => (
                <option key={item.version} value={item.version}>
                  {t(`${KEY}.versionOption`, {
                    version: item.version,
                    date: formatDisplayDateTime(item.submittedAt),
                  })}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <p className="mb-1 text-sm font-semibold text-gray-900">{form.name}</p>
      <p className="mb-3 text-xs text-gray-500">{t(`${KEY}.readOnly`)}</p>

      <div className="space-y-4">
        {selected.sections.map((section) => {
          const sectionNotes = notes.filter(
            (note) =>
              note.formCode === form.code && note.sectionId === section.id
          )
          const noteKey = `${form.code}:${section.id}`
          // Comments belong to the version under review
          const isLatest = selected.version === latest?.version
          return (
            <section
              key={section.id}
              className="rounded-lg border border-gray-200"
            >
              <h3 className="border-b border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900">
                {section.title}
              </h3>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-2 p-3 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <div key={field.label}>
                    <dt className="text-xs font-medium text-gray-500">
                      {field.label}
                    </dt>
                    <dd className="mt-0.5 text-sm break-words text-gray-900">
                      {field.value || '–'}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-gray-100 px-3 py-2">
                {sectionNotes.length > 0 && (
                  <ul className="mb-2 space-y-1">
                    {sectionNotes.map((note) => (
                      <li
                        key={note.id}
                        className="flex items-start justify-between gap-2 rounded bg-warning-50 px-2 py-1 text-sm text-gray-800"
                      >
                        <span>{note.text}</span>
                        {canComment && (
                          <IconButton
                            label={t(`${KEY}.removeComment`)}
                            icon={Trash2}
                            tone="danger"
                            onClick={() => {
                              onRemoveNote(note.id)
                            }}
                          />
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {canComment && isLatest && commentingId === noteKey && (
                  <div className="space-y-2">
                    <Textarea
                      label={t(`${KEY}.commentLabel`)}
                      rows={2}
                      fullWidth
                      maxLength={MAX_NOTE_LENGTH}
                      value={draft}
                      onChange={(event) => {
                        setDraft(event.target.value)
                      }}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={!draft.trim()}
                        onClick={() => {
                          onAddNote(form.code, section.id, draft.trim())
                          closeComment()
                        }}
                      >
                        {t(`${KEY}.saveComment`)}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={closeComment}
                      >
                        {t('admin.common.cancel')}
                      </Button>
                    </div>
                  </div>
                )}

                {canComment && isLatest && commentingId !== noteKey && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setCommentingId(noteKey)
                      setDraft('')
                    }}
                  >
                    <MessageSquarePlus
                      className="mr-1.5 h-4 w-4"
                      aria-hidden="true"
                    />
                    {t(`${KEY}.addComment`)}
                  </Button>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default AplFormViewer
