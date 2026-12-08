import { useEffect, useRef, useState } from 'react'

import { useAppTranslation } from '@project/i18n'
import {
  isSignatureValid,
  SignatureCanvas,
  type SignatureData,
} from '@project/Utils/signatureUtils'

export interface SignaturePadProps {
  onSignatureChange?: (data: SignatureData) => void
  onSignatureCapture?: (dataUrl: string) => void
  disabled?: boolean
  lineWidth?: number
  lineColor?: string
  className?: string
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  onSignatureChange,
  onSignatureCapture,
  disabled = false,
  lineWidth = 2,
  lineColor = '#1f2937',
  className = '',
}) => {
  const { t } = useAppTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const signatureCanvasRef = useRef<SignatureCanvas | null>(null)
  const [isValid, setIsValid] = useState(false)
  const [isEmpty, setIsEmpty] = useState(true)

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return

    try {
      const sigCanvas = new SignatureCanvas(canvasRef.current)
      sigCanvas.setLineWidth(lineWidth)
      sigCanvas.setStrokeColor(lineColor)
      signatureCanvasRef.current = sigCanvas

      return () => {
        sigCanvas.destroy()
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to initialize SignatureCanvas:', error)
    }
  }, [lineWidth, lineColor])

  // Monitor signature validity
  useEffect(() => {
    if (!signatureCanvasRef.current) return

    const interval = setInterval(() => {
      const data = signatureCanvasRef.current?.getSignatureData()
      if (!data) return

      const valid = isSignatureValid(data)
      const empty = data.isEmpty

      if (valid !== isValid || empty !== isEmpty) {
        setIsValid(valid)
        setIsEmpty(empty)
        onSignatureChange?.(data)
      }
    }, 500)

    return () => {
      clearInterval(interval)
    }
  }, [isValid, isEmpty, onSignatureChange])

  const handleClear = () => {
    signatureCanvasRef.current?.clear()
    setIsValid(false)
    setIsEmpty(true)
    const emptyData: SignatureData = {
      strokes: [],
      width: canvasRef.current?.width ?? 0,
      height: canvasRef.current?.height ?? 0,
      timestamp: Date.now(),
      isEmpty: true,
    }
    onSignatureChange?.(emptyData)
  }

  const handleUndo = () => {
    signatureCanvasRef.current?.undo()
  }

  const handleConfirm = (): void => {
    const data = signatureCanvasRef.current?.getSignatureData()
    if (!data || !isSignatureValid(data)) {
      // eslint-disable-next-line no-console
      console.warn('Invalid signature')
      return
    }

    const dataUrl = signatureCanvasRef.current?.toDataURL()
    if (dataUrl) {
      onSignatureCapture?.(dataUrl)
    }
  }

  return (
    <div className={className}>
      {/* Canvas */}
      <div className="mb-4 border-2 border-dashed border-gray-300 rounded-lg bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          className={`w-full h-48 cursor-crosshair block ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          style={{
            touchAction: 'none',
          }}
        />
      </div>

      {/* Status & Feedback */}
      {!isEmpty && (
        <div
          className={`mb-4 px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2 ${
            isValid
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isValid ? 'bg-green-600' : 'bg-yellow-600'
            }`}
          />
          {isValid
            ? t('common.signaturePad.valid')
            : t('common.signaturePad.keepDrawing')}
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={handleUndo}
          disabled={disabled || isEmpty}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          title={t('common.signaturePad.undoTitle')}
        >
          {t('common.signaturePad.undo')}
        </button>
        <button
          onClick={handleClear}
          disabled={disabled || isEmpty}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          title={t('common.signaturePad.clearTitle')}
        >
          {t('common.signaturePad.clear')}
        </button>
        <button
          onClick={() => {
            handleConfirm()
          }}
          disabled={disabled || !isValid}
          className="ml-auto px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          title={t('common.signaturePad.confirmTitle')}
        >
          {isValid
            ? t('common.signaturePad.confirm')
            : t('common.signaturePad.draw')}
        </button>
      </div>

      {/* Instructions */}
      {isEmpty && (
        <p className="mt-3 text-xs text-gray-500 text-center">
          {t('common.signaturePad.instructions')}
        </p>
      )}
    </div>
  )
}

export default SignaturePad
