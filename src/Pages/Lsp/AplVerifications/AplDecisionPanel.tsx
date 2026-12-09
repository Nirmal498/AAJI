import { useState } from 'react'

import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import ConfirmationDialog from '@project/Components/Common/ConfirmationDialog'
import { Input } from '@project/Components/Common/Input'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import type {
  LspAplChecklistKey,
  LspAplChecklistResult,
  LspAplDecision,
  LspAplVerificationOutcome,
} from '@project/Types/Features/lsp'
import { LSP_APL_DECISIONS } from '@project/Types/Features/lsp'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  LSP_APL_CHECKLIST_LABELS,
  LSP_APL_DECISION_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

import {
  failedChecklistKeys,
  isChecklistComplete,
  missingDecisionFields,
} from './aplRules'

const KEY = 'lsp.aplVerifications.decision'
const MAX_TEXT_LENGTH = 1000

export interface DecisionValues {
  decision: LspAplDecision
  comment: string
  returnReasons: LspAplChecklistKey[]
  sectionsToCorrect: string[]
  clarificationText: string
  clarificationDueDate: string | null
}

export interface CorrectableSection {
  id: string
  label: string
}

interface AplDecisionPanelProps {
  checklist: LspAplChecklistResult[]
  sections: CorrectableSection[]
  /** Set once decided. The panel then shows the outcome and no form. */
  outcome: LspAplVerificationOutcome | null
  /** `true` when the status does not allow a decision (e.g. waiting for the agent) */
  locked: boolean
  isSubmitting: boolean
  onSubmit: (values: DecisionValues) => void
}

const toggle = <T extends string>(list: T[], value: T): T[] =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value]

const OutcomeSummary: React.FC<{
  outcome: LspAplVerificationOutcome
  sections: CorrectableSection[]
}> = ({ outcome, sections }) => {
  const { t } = useAppTranslation()
  const row = (label: string, value: string | null) =>
    value ? (
      <div>
        <dt className="text-xs font-medium text-gray-500">{label}</dt>
        <dd className="mt-0.5 text-sm break-words text-gray-900">{value}</dd>
      </div>
    ) : null

  return (
    <dl className="space-y-3">
      {row(
        t(`${KEY}.title`),
        lspLabel(t, LSP_APL_DECISION_LABELS, outcome.decision)
      )}
      {row(t(`${KEY}.comment`), outcome.comment)}
      {row(
        t(`${KEY}.returnReasons`),
        outcome.returnReasons
          .map((key) => lspLabel(t, LSP_APL_CHECKLIST_LABELS, key))
          .join('; ')
      )}
      {row(
        t(`${KEY}.sectionsToCorrect`),
        outcome.sectionsToCorrect
          .map(
            (id) => sections.find((section) => section.id === id)?.label ?? id
          )
          .join('; ')
      )}
      {row(t(`${KEY}.clarificationText`), outcome.clarificationText)}
      {row(
        t(`${KEY}.clarificationDueDate`),
        outcome.clarificationDueDate
          ? formatDisplayDate(outcome.clarificationDueDate)
          : null
      )}
      {row(
        t(`${KEY}.decidedBy`),
        `${outcome.decidedBy}, ${formatDisplayDateTime(outcome.decidedAt)}`
      )}
    </dl>
  )
}

/** Decision of the LSP Admin: approve, return for correction, reject or request clarification. */
const AplDecisionPanel: React.FC<AplDecisionPanelProps> = ({
  checklist,
  sections,
  outcome,
  locked,
  isSubmitting,
  onSubmit,
}) => {
  const { t } = useAppTranslation()
  const [decision, setDecision] = useState<LspAplDecision | null>(null)
  const [comment, setComment] = useState('')
  const [returnReasons, setReturnReasons] = useState<LspAplChecklistKey[]>([])
  const [sectionsToCorrect, setSectionsToCorrect] = useState<string[]>([])
  const [clarificationText, setClarificationText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (outcome) {
    return <OutcomeSummary outcome={outcome} sections={sections} />
  }
  if (locked) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.locked`)}</p>
  }

  const failed = failedChecklistKeys(checklist)
  // A return reason must still be a failed item after the checklist changes
  const reasons = returnReasons.filter((key) => failed.includes(key))
  const input = {
    decision: decision ?? 'APPROVE',
    comment,
    returnReasons: reasons,
    sectionsToCorrect,
    clarificationText,
  }
  const missing = decision ? missingDecisionFields(input, checklist) : []
  const canSubmit = decision !== null && missing.length === 0

  const hint = (field: (typeof missing)[number], text: string) =>
    missing.includes(field) ? (
      <p className="mt-1 text-xs text-danger-700">{text}</p>
    ) : null

  const handleConfirm = () => {
    if (!decision || !canSubmit) return
    onSubmit({
      decision,
      comment: comment.trim(),
      returnReasons: reasons,
      sectionsToCorrect,
      clarificationText: clarificationText.trim(),
      clarificationDueDate: decision === 'CLARIFY' && dueDate ? dueDate : null,
    })
    setConfirmOpen(false)
  }

  return (
    <div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-gray-700">
          {t(`${KEY}.title`)} *
        </legend>
        <div className="space-y-1.5">
          {LSP_APL_DECISIONS.map((value) => (
            <label
              key={value}
              className="flex items-center gap-2 text-sm text-gray-800"
            >
              <input
                type="radio"
                name="apl-decision"
                value={value}
                checked={decision === value}
                className="text-primary-600 focus:ring-primary-500"
                onChange={() => {
                  setDecision(value)
                }}
              />
              {lspLabel(t, LSP_APL_DECISION_LABELS, value)}
            </label>
          ))}
        </div>
      </fieldset>

      {decision === 'APPROVE' && !isChecklistComplete(checklist) && (
        <p role="status" className="mt-3 text-xs text-danger-700">
          {t(`${KEY}.checklistIncomplete`)}
        </p>
      )}

      {decision === 'RETURN' && (
        <>
          <fieldset className="mt-4">
            <legend className="mb-1 text-sm font-medium text-gray-700">
              {t(`${KEY}.returnReasons`)} *
            </legend>
            {failed.length === 0 ? (
              <p className="text-xs text-gray-600">
                {t(`${KEY}.noFailedItems`)}
              </p>
            ) : (
              failed.map((key) => (
                <label
                  key={key}
                  className="flex items-start gap-2 py-0.5 text-sm text-gray-800"
                >
                  <input
                    type="checkbox"
                    checked={reasons.includes(key)}
                    className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    onChange={() => {
                      setReturnReasons(toggle(reasons, key))
                    }}
                  />
                  {lspLabel(t, LSP_APL_CHECKLIST_LABELS, key)}
                </label>
              ))
            )}
            {hint('returnReasons', t(`${KEY}.returnReasonsRequired`))}
          </fieldset>
          <fieldset className="mt-4">
            <legend className="mb-1 text-sm font-medium text-gray-700">
              {t(`${KEY}.sectionsToCorrect`)} *
            </legend>
            <div className="max-h-48 overflow-y-auto">
              {sections.map((section) => (
                <label
                  key={section.id}
                  className="flex items-start gap-2 py-0.5 text-sm text-gray-800"
                >
                  <input
                    type="checkbox"
                    checked={sectionsToCorrect.includes(section.id)}
                    className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    onChange={() => {
                      setSectionsToCorrect(
                        toggle(sectionsToCorrect, section.id)
                      )
                    }}
                  />
                  {section.label}
                </label>
              ))}
            </div>
            {hint('sectionsToCorrect', t(`${KEY}.sectionsRequired`))}
          </fieldset>
        </>
      )}

      {decision === 'CLARIFY' && (
        <div className="mt-4 space-y-3">
          <div>
            <Textarea
              label={`${t(`${KEY}.clarificationText`)} *`}
              rows={3}
              fullWidth
              maxLength={MAX_TEXT_LENGTH}
              value={clarificationText}
              onChange={(event) => {
                setClarificationText(event.target.value)
              }}
            />
            {hint('clarificationText', t(`${KEY}.clarificationRequired`))}
          </div>
          <Input
            label={t(`${KEY}.clarificationDueDate`)}
            type="date"
            fullWidth
            value={dueDate}
            onChange={(event) => {
              setDueDate(event.target.value)
            }}
          />
        </div>
      )}

      {decision !== null && (
        <div className="mt-4">
          <Textarea
            label={
              decision === 'RETURN' || decision === 'REJECT'
                ? `${t(`${KEY}.comment`)} *`
                : `${t(`${KEY}.comment`)} (${t(`${KEY}.optional`)})`
            }
            rows={3}
            fullWidth
            maxLength={MAX_TEXT_LENGTH}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value)
            }}
          />
          {hint('comment', t(`${KEY}.commentRequired`))}
        </div>
      )}

      <Button
        className="mt-4"
        fullWidth
        variant={decision === 'REJECT' ? 'danger' : 'primary'}
        isDisabled={!canSubmit}
        isLoading={isSubmitting}
        onClick={() => {
          setConfirmOpen(true)
        }}
      >
        {t(`${KEY}.submit`)}
      </Button>

      <ConfirmationDialog
        isOpen={confirmOpen}
        onClose={() => {
          setConfirmOpen(false)
        }}
        onConfirm={handleConfirm}
        title={t(`${KEY}.confirmTitle`)}
        message={decision ? t(`${KEY}.confirmMessage.${decision}`) : ''}
        confirmLabel={t(`${KEY}.confirm`)}
        cancelLabel={t('admin.common.cancel')}
        confirmVariant={decision === 'REJECT' ? 'danger' : 'primary'}
      />
    </div>
  )
}

export default AplDecisionPanel
