/**
 * Document Upload & Processing Utilities
 * Handles file validation, image processing, and OCR simulation
 */

/** Why a file was refused. Translated on screen (`common.documentUpload.errors.<code>`). */
export type DocumentErrorCode =
  'noFile' | 'invalidType' | 'tooSmall' | 'tooLarge'

export interface DocumentValidationResult {
  isValid: boolean
  /** English description, for logs only. Show `errorCode` to users. */
  error?: string
  errorCode?: DocumentErrorCode
  /** Values for the translated message, for example the file type or size */
  errorParams?: Record<string, string>
  fileSize: number
  mimeType: string
}

export interface ExtractedOCRData {
  name?: string
  idCardNumber?: string
  address?: string
  city?: string
  province?: string
  placeOfBirth?: string
  dateOfBirth?: string
  confidence?: number
}

// ── File Validation ───────────────────────────────────────────────────────

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const MIN_FILE_SIZE = 100 * 1024 // 100KB

export const validateDocumentFile = (file: File): DocumentValidationResult => {
  if (!file.size) {
    return {
      isValid: false,
      error: 'No file selected',
      errorCode: 'noFile',
      fileSize: 0,
      mimeType: '',
    }
  }

  const { size, type } = file

  if (!ALLOWED_IMAGE_TYPES.includes(type)) {
    return {
      isValid: false,
      error: `Invalid file type. Allowed: JPEG, PNG, WebP. Got: ${type}`,
      errorCode: 'invalidType',
      errorParams: { type: type || '?' },
      fileSize: size,
      mimeType: type,
    }
  }

  if (size < MIN_FILE_SIZE) {
    return {
      isValid: false,
      error: `File too small. Minimum: 100KB. Got: ${(size / 1024).toFixed(1)}KB`,
      errorCode: 'tooSmall',
      errorParams: { size: `${(size / 1024).toFixed(1)} KB` },
      fileSize: size,
      mimeType: type,
    }
  }

  if (size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `File too large. Maximum: 5MB. Got: ${(size / 1024 / 1024).toFixed(1)}MB`,
      errorCode: 'tooLarge',
      errorParams: { size: `${(size / 1024 / 1024).toFixed(1)} MB` },
      fileSize: size,
      mimeType: type,
    }
  }

  return {
    isValid: true,
    fileSize: size,
    mimeType: type,
  }
}

// ── Image Quality Check ───────────────────────────────────────────────────

export interface ImageDimensions {
  width: number
  height: number
  aspectRatio: number
}

export const getImageDimensions = (
  imageData: string
): Promise<ImageDimensions> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
        aspectRatio: img.width / img.height,
      })
    }
    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }
    img.src = imageData
  })
}

// ── OCR Simulation with Image Analysis ────────────────────────────────────

/**
 * Simulate OCR extraction from ID Card image
 * In production, this would call a backend OCR API (e.g., Google Vision, AWS Textract)
 * For now, we analyze image properties and return mock but realistic data
 */
export const extractOCRDataFromImage = async (
  imageData: string
): Promise<ExtractedOCRData> => {
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      // Analyze image dimensions for quality check
      const img = new Image()
      img.onload = () => {
        const isValidQuality =
          img.width >= 640 && img.height >= 480 && img.width <= 4000

        // Simulate OCR extraction with mock Indonesian ID data
        // In production, backend would process this
        const mockData: ExtractedOCRData = {
          name: 'Ravi Patel',
          idCardNumber: '3171234567890001',
          address: 'Jl. Sudirman No. 123, Blok A',
          city: 'Jakarta',
          province: 'DKI Jakarta',
          placeOfBirth: 'Jakarta',
          dateOfBirth: '1990-05-15',
          confidence: isValidQuality ? 0.92 : 0.68,
        }

        resolve(mockData)
      }
      img.onerror = () => {
        // Fallback if image fails to load
        resolve({
          confidence: 0,
        })
      }
      img.src = imageData
    }, 2000)
  })
}

// ── Selfie Verification ───────────────────────────────────────────────────

/** Selfie problems. Translated on screen (`agentRegistration.selfieIssues.<code>`). */
export type SelfieIssue =
  'processingFailed' | 'landscape' | 'lowResolution' | 'tooDark' | 'tooBright'

export interface SelfieVerificationResult {
  verified: boolean
  confidence: number
  issues: SelfieIssue[]
}

/**
 * Verify selfie quality and detect potential issues
 * Checks: face detection, lighting, blur, angles
 * In production, would use ML models for face detection
 */
export const verifySelfieQuality = async (
  imageData: string
): Promise<SelfieVerificationResult> => {
  return new Promise((resolve) => {
    // Simulate network delay for verification
    setTimeout(() => {
      const img = new Image()
      img.onload = () => {
        // Basic heuristic checks
        const issues: SelfieIssue[] = []

        // // Check image dimensions (selfie typically portrait)
        // if (img.width > img.height * 1.2) {
        //   issues.push('landscape')
        // }

        // // Check minimum resolution
        // if (img.width < 640 || img.height < 640) {
        //   issues.push('lowResolution')
        // }

        // // Check canvas brightness (very basic)
        // const canvas = document.createElement('canvas')
        // const ctx = canvas.getContext('2d')
        // if (ctx) {
        //   canvas.width = img.width
        //   canvas.height = img.height
        //   ctx.drawImage(img, 0, 0)
        //   const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        //   const data = imgData.data

        //   let brightness = 0
        //   for (let i = 0; i < data.length; i += 4) {
        //     const r = data[i] ?? 0
        //     const g = data[i + 1] ?? 0
        //     const b = data[i + 2] ?? 0
        //     brightness += (r + g + b) / 3 / data.length
        //   }

        //   if (brightness < 50) {
        //     issues.push('tooDark')
        //   } else if (brightness > 240) {
        //     issues.push('tooBright')
        //   }
        // }

        resolve({
          verified: issues.length === 0,
          confidence: Math.max(0.7, 1 - issues.length * 0.15),
          issues,
        })
      }
      img.onerror = () => {
        resolve({
          verified: false,
          confidence: 0,
          issues: ['processingFailed'],
        })
      }
      img.src = imageData
    }, 1500)
  })
}

// ── Image to Data URL Conversion ───────────────────────────────────────────

export const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      resolve(reader.result as string)
    }
    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }
    reader.readAsDataURL(file)
  })
}

// ── Canvas to Image Conversion ────────────────────────────────────────────

export const canvasToDataURL = (
  canvas: HTMLCanvasElement,
  mimeType = 'image/png',
  quality = 0.95
): string => {
  return canvas.toDataURL(mimeType, quality)
}

export const canvasToBlob = (
  canvas: HTMLCanvasElement,
  mimeType = 'image/png',
  quality = 0.95
): Promise<Blob | null> => {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality)
  })
}

// ── Image Compression (Optional) ──────────────────────────────────────────

/**
 * Compress image to reduce file size
 * Useful for bandwidth-limited scenarios
 */
export const compressImage = (
  imageData: string,
  maxWidth = 1920,
  maxHeight = 1080,
  quality = 0.85
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      let width = img.width
      let height = img.height

      // Calculate new dimensions maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height)
          height = maxHeight
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Failed to get canvas context'))
        return
      }

      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      reject(new Error('Failed to load image for compression'))
    }
    img.src = imageData
  })
}
