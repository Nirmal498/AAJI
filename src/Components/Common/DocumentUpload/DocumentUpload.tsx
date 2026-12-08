/* eslint-disable no-console */
import { useRef, useState } from 'react'

import { useAppTranslation } from '@project/i18n'
import {
  type DocumentValidationResult,
  fileToDataURL,
  validateDocumentFile,
} from '@project/Utils/documentUtils'

export interface DocumentUploadProps {
  label?: string
  accept?: string
  maxSize?: number
  onUpload?: (file: File, dataUrl: string) => void
  onValidation?: (result: DocumentValidationResult) => void
  disabled?: boolean
  error?: string
  className?: string
  previewUrl?: string | null
  showPreview?: boolean
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  label,
  accept = 'image/*',
  onUpload,
  onValidation,
  disabled = false,
  error,
  className = '',
  previewUrl,
  showPreview = true,
}) => {
  const { t } = useAppTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(previewUrl ?? null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const handleFileSelect = async (file: File | null) => {
    if (!file) {
      setLocalError(null)
      return
    }

    setIsProcessing(true)
    setLocalError(null)

    try {
      // Validate file
      const validationResult = validateDocumentFile(file)
      onValidation?.(validationResult)

      if (!validationResult.isValid) {
        setLocalError(
          validationResult.errorCode
            ? t(
                `common.documentUpload.errors.${validationResult.errorCode}`,
                validationResult.errorParams
              )
            : t('common.documentUpload.errors.invalid')
        )
        setIsProcessing(false)
        return
      }

      // Convert to data URL
      const dataUrl = await fileToDataURL(file)
      setPreview(dataUrl)
      onUpload?.(file, dataUrl)
    } catch (err) {
      const message = t('common.documentUpload.errors.uploadFailed')
      setLocalError(message)
      console.error('Document upload error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    void handleFileSelect(file ?? null)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.classList.add('border-primary-500', 'bg-primary-50')
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const file = e.dataTransfer.files?.[0]
    if (file) {
      void handleFileSelect(file)
    }
  }

  const handleRemove = () => {
    setPreview(null)
    setLocalError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const displayError = error ?? localError

  return (
    <div className={className}>
      {(label ?? t('common.documentUpload.label')) && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label ?? t('common.documentUpload.label')}
        </label>
      )}

      {/* Upload Area */}
      {!preview ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg bg-white p-6 transition-colors cursor-pointer ${
            disabled
              ? 'opacity-50 cursor-not-allowed border-gray-200'
              : 'border-gray-300 hover:border-primary-500 hover:bg-primary-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            id="document-upload-input"
            accept={accept}
            className="sr-only"
            onChange={handleInputChange}
            disabled={disabled || isProcessing}
          />

          <label
            className="flex flex-col items-center gap-2 cursor-pointer"
            htmlFor="document-upload-input"
          >
            {isProcessing ? (
              <>
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                <span className="text-sm text-gray-600 font-medium">
                  {t('common.documentUpload.processing')}
                </span>
              </>
            ) : (
              <>
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12M3 21h18z"
                  />
                </svg>
                <div className="text-center">
                  <span className="text-sm text-gray-600 font-medium">
                    {t('common.documentUpload.dropzone')}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('common.documentUpload.hint')}
                  </p>
                </div>
              </>
            )}
          </label>
        </div>
      ) : showPreview ? (
        // Preview
        <div className="flex flex-col gap-3">
          <div className="relative bg-gray-100 rounded-lg border border-gray-200 overflow-hidden">
            <img
              src={preview}
              alt={t('common.documentUpload.previewAlt')}
              className="w-full h-auto max-h-64 object-cover"
            />
            {/* Uploaded Badge */}
            <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {t('common.documentUpload.uploaded')}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleRemove}
              disabled={disabled || isProcessing}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {t('common.documentUpload.remove')}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isProcessing}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {t('common.documentUpload.replace')}
            </button>
          </div>
        </div>
      ) : null}

      {/* Error Message */}
      {displayError && (
        <div className="mt-3 px-3 py-2 bg-danger-50 border border-danger-200 rounded-lg">
          <p className="text-sm text-danger-700 font-medium flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {displayError}
          </p>
        </div>
      )}
    </div>
  )
}

export default DocumentUpload
