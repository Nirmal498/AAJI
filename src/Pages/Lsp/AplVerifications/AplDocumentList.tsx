import { useState } from 'react'

import { Download, Eye } from 'lucide-react'
import type React from 'react'

import IconButton from '@project/Components/Admin/IconButton'
import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import type {
  LspAplDocument,
  LspAplDocumentState,
} from '@project/Types/Features/lsp'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_APL_DOCUMENT_STATE_LABELS,
  LSP_APL_DOCUMENT_TYPE_LABELS,
  lspLabel,
  lspOptions,
} from '@project/Utils/lspLookups'
import { showWarningToast } from '@project/Utils/notificationPopup'

const KEY = 'lsp.aplVerifications.documents'

export type DocumentReview = Pick<LspAplDocument, 'id' | 'state' | 'comment'>

interface AplDocumentListProps {
  documents: LspAplDocument[]
  review: DocumentReview[]
  /** `true` while the LSP Admin can still change the verification state */
  editable: boolean
  onChange: (id: string, patch: Partial<Omit<DocumentReview, 'id'>>) => void
}

/** Supporting documents with a verification state and comment per document. */
const AplDocumentList: React.FC<AplDocumentListProps> = ({
  documents,
  review,
  editable,
  onChange,
}) => {
  const { t } = useAppTranslation()
  const [previewing, setPreviewing] = useState<LspAplDocument | null>(null)
  const stateOptions = lspOptions(t, LSP_APL_DOCUMENT_STATE_LABELS)

  return (
    <div>
      <ul className="divide-y divide-gray-100">
        {documents.map((doc) => {
          const current = review.find((item) => item.id === doc.id) ?? doc
          const typeLabel = lspLabel(t, LSP_APL_DOCUMENT_TYPE_LABELS, doc.type)
          return (
            <li key={doc.id} className="py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {typeLabel}
                    {doc.mandatory && (
                      <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs font-normal text-gray-600">
                        {t(`${KEY}.mandatory`)}
                      </span>
                    )}
                  </p>
                  {doc.fileName ? (
                    <p className="mt-0.5 text-xs break-all text-gray-600">
                      {doc.fileName}
                      {doc.uploadedAt &&
                        ` · ${formatDisplayDateTime(doc.uploadedAt)}`}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs font-semibold text-danger-700">
                      {t(`${KEY}.notUploaded`)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <IconButton
                    label={t(`${KEY}.preview`, { type: typeLabel })}
                    icon={Eye}
                    disabled={!doc.fileName}
                    onClick={() => {
                      setPreviewing(doc)
                    }}
                  />
                  <IconButton
                    label={t(`${KEY}.download`, { type: typeLabel })}
                    icon={Download}
                    disabled={!doc.fileName}
                    onClick={() => {
                      showWarningToast(t(`${KEY}.downloadUnavailable`))
                    }}
                  />
                </div>
              </div>

              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="text-xs font-medium text-gray-600">
                  {t(`${KEY}.state`)}
                  <select
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
                    value={current.state}
                    disabled={!editable || !doc.fileName}
                    onChange={(event) => {
                      onChange(doc.id, {
                        state: event.target.value as LspAplDocumentState,
                      })
                    }}
                  >
                    {stateOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-gray-600 sm:col-span-2">
                  {t(`${KEY}.comment`)}
                  <input
                    type="text"
                    maxLength={300}
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
                    value={current.comment}
                    disabled={!editable}
                    onChange={(event) => {
                      onChange(doc.id, { comment: event.target.value })
                    }}
                  />
                </label>
              </div>
            </li>
          )
        })}
      </ul>

      <Modal
        isOpen={previewing !== null}
        onClose={() => {
          setPreviewing(null)
        }}
        title={t(`${KEY}.previewTitle`)}
        footer={
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setPreviewing(null)
              }}
            >
              {t('admin.common.close')}
            </Button>
          </div>
        }
      >
        {previewing && (
          <div className="space-y-2 text-sm text-gray-700">
            <p className="font-medium break-all text-gray-900">
              {previewing.fileName}
            </p>
            <p>{t(`${KEY}.previewUnavailable`)}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AplDocumentList
