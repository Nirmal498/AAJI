/**
 * Electronic Signature Canvas Utilities
 * Provides drawing, validation, and serialization for signature capture
 */

export interface SignaturePoint {
  x: number
  y: number
  pressure?: number
  timestamp?: number
}

export interface SignatureStroke {
  points: SignaturePoint[]
  startTime: number
  endTime: number
}

export interface SignatureData {
  strokes: SignatureStroke[]
  width: number
  height: number
  timestamp: number
  isEmpty: boolean
}

// ── Signature Canvas Manager ──────────────────────────────────────────────

export class SignatureCanvas {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null
  private isDrawing = false
  private strokes: SignatureStroke[] = []
  private currentStroke: SignaturePoint[] = []
  private currentStrokeStart = 0

  // Drawing settings
  private lineWidth = 2
  private strokeColor = '#1f2937'
  private lineCap: CanvasLineCap = 'round'
  private lineJoin: CanvasLineJoin = 'round'

  constructor(canvasElement: HTMLCanvasElement) {
    this.canvas = canvasElement
    this.ctx = canvasElement.getContext('2d')

    if (!this.ctx) {
      throw new Error('Failed to get canvas 2D context')
    }

    // Set canvas size to match display size
    this.resizeCanvas()

    // Bind event listeners
    this.setupEventListeners()
    this.drawGridBackground()
  }

  // ── Setup ──────────────────────────────────────────────────────────────

  private setupEventListeners = () => {
    // Mouse events
    this.canvas.addEventListener('mousedown', this.handleMouseDown)
    this.canvas.addEventListener('mousemove', this.handleMouseMove)
    this.canvas.addEventListener('mouseup', this.handleMouseUp)
    this.canvas.addEventListener('mouseleave', this.handleMouseUp)

    // Touch events
    this.canvas.addEventListener('touchstart', this.handleTouchStart, false)
    this.canvas.addEventListener('touchmove', this.handleTouchMove, false)
    this.canvas.addEventListener('touchend', this.handleTouchEnd, false)
    this.canvas.addEventListener('touchcancel', this.handleTouchEnd, false)

    // Prevent scrolling on touch
    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault()
      },
      {
        passive: false,
      }
    )
    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault()
      },
      {
        passive: false,
      }
    )
  }

  private removeEventListeners = () => {
    this.canvas.removeEventListener('mousedown', this.handleMouseDown)
    this.canvas.removeEventListener('mousemove', this.handleMouseMove)
    this.canvas.removeEventListener('mouseup', this.handleMouseUp)
    this.canvas.removeEventListener('mouseleave', this.handleMouseUp)

    this.canvas.removeEventListener('touchstart', this.handleTouchStart)
    this.canvas.removeEventListener('touchmove', this.handleTouchMove)
    this.canvas.removeEventListener('touchend', this.handleTouchEnd)
    this.canvas.removeEventListener('touchcancel', this.handleTouchEnd)
  }

  private resizeCanvas = () => {
    const rect = this.canvas.getBoundingClientRect()
    this.canvas.width = rect.width * window.devicePixelRatio
    this.canvas.height = rect.height * window.devicePixelRatio

    if (this.ctx) {
      this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
      this.ctx.lineWidth = this.lineWidth
      this.ctx.strokeStyle = this.strokeColor
      this.ctx.lineCap = this.lineCap
      this.ctx.lineJoin = this.lineJoin
    }

    this.drawGridBackground()
    this.redraw()
  }

  // ── Drawing ────────────────────────────────────────────────────────────

  private drawGridBackground = () => {
    if (!this.ctx) return

    const rect = this.canvas.getBoundingClientRect()
    this.ctx.fillStyle = '#ffffff'
    this.ctx.fillRect(0, 0, rect.width, rect.height)

    // Draw subtle grid for guidance
    this.ctx.strokeStyle = '#f3f4f6'
    this.ctx.lineWidth = 1
    const gridSize = 20

    for (let x = 0; x < rect.width; x += gridSize) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, rect.height)
      this.ctx.stroke()
    }

    for (let y = 0; y < rect.height; y += gridSize) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(rect.width, y)
      this.ctx.stroke()
    }

    // Reset context
    this.ctx.lineWidth = this.lineWidth
    this.ctx.strokeStyle = this.strokeColor
  }

  private redraw = () => {
    if (!this.ctx) return

    this.drawGridBackground()

    // Redraw all strokes
    this.strokes.forEach((stroke) => {
      this.drawStroke(stroke.points)
    })
  }

  private drawStroke = (points: SignaturePoint[]) => {
    if (!this.ctx || points.length === 0) return

    this.ctx.beginPath()
    const firstPoint = points[0]
    if (!firstPoint) return

    this.ctx.moveTo(firstPoint.x, firstPoint.y)

    for (let i = 1; i < points.length; i++) {
      const prevPoint = points[i - 1]
      const currentPoint = points[i]

      if (!prevPoint || !currentPoint) continue

      // Use quadratic curve for smoother lines
      const midX = (prevPoint.x + currentPoint.x) / 2
      const midY = (prevPoint.y + currentPoint.y) / 2

      this.ctx.quadraticCurveTo(prevPoint.x, prevPoint.y, midX, midY)
    }

    this.ctx.stroke()
  }

  // ── Mouse Event Handlers ───────────────────────────────────────────────

  private handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return // Only left mouse button

    const point = this.getPoint(e.clientX, e.clientY)
    this.startStroke(point)
  }

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.isDrawing) return

    const point = this.getPoint(e.clientX, e.clientY)
    this.addPointToStroke(point)
  }

  private handleMouseUp = () => {
    this.endStroke()
  }

  // ── Touch Event Handlers ───────────────────────────────────────────────

  private handleTouchStart = (e: TouchEvent) => {
    e.preventDefault()
    if (e.touches.length !== 1) return

    const touch = e.touches[0]
    if (!touch) return
    const point = this.getPoint(touch.clientX, touch.clientY, touch.force)
    this.startStroke(point)
  }

  private handleTouchMove = (e: TouchEvent) => {
    e.preventDefault()
    if (!this.isDrawing || e.touches.length !== 1) return

    const touch = e.touches[0]
    if (!touch) return
    const point = this.getPoint(touch.clientX, touch.clientY, touch.force)
    this.addPointToStroke(point)
  }

  private handleTouchEnd = (e: TouchEvent) => {
    e.preventDefault()
    if (e.touches.length > 0) return

    this.endStroke()
  }

  // ── Stroke Management ──────────────────────────────────────────────────

  private getPoint = (
    clientX: number,
    clientY: number,
    pressure = 1
  ): SignaturePoint => {
    const rect = this.canvas.getBoundingClientRect()
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      pressure: Math.max(0, Math.min(1, pressure)),
      timestamp: Date.now(),
    }
  }

  private startStroke = (point: SignaturePoint) => {
    this.isDrawing = true
    this.currentStroke = [point]
    this.currentStrokeStart = Date.now()
  }

  private addPointToStroke = (point: SignaturePoint) => {
    if (!this.ctx) return

    this.currentStroke.push(point)

    // Draw line from last point to current point
    if (this.currentStroke.length > 1) {
      const prevPoint = this.currentStroke[this.currentStroke.length - 2]
      if (!prevPoint) return

      this.ctx.beginPath()
      this.ctx.moveTo(prevPoint.x, prevPoint.y)
      this.ctx.lineTo(point.x, point.y)
      this.ctx.stroke()
    }
  }

  private endStroke = () => {
    if (!this.isDrawing || this.currentStroke.length === 0) return

    this.isDrawing = false

    // Add stroke to history
    this.strokes.push({
      points: this.currentStroke,
      startTime: this.currentStrokeStart,
      endTime: Date.now(),
    })

    this.currentStroke = []
  }

  // ── Public Methods ────────────────────────────────────────────────────

  public clear = () => {
    this.strokes = []
    this.currentStroke = []
    this.isDrawing = false
    this.drawGridBackground()
  }

  public undo = () => {
    if (this.strokes.length > 0) {
      this.strokes.pop()
      this.redraw()
    }
  }

  public redo = () => {
    // Implement redo if needed
  }

  public isEmpty = (): boolean => {
    return this.strokes.length === 0 && this.currentStroke.length === 0
  }

  public getSignatureData = (): SignatureData => {
    const rect = this.canvas.getBoundingClientRect()
    return {
      strokes: this.strokes,
      width: rect.width,
      height: rect.height,
      timestamp: Date.now(),
      isEmpty: this.isEmpty(),
    }
  }

  public toDataURL = (mimeType = 'image/png', quality = 0.95): string => {
    return this.canvas.toDataURL(mimeType, quality)
  }

  public toBlob = (
    mimeType = 'image/png',
    quality = 0.95
  ): Promise<Blob | null> => {
    return new Promise((resolve) => {
      this.canvas.toBlob(resolve, mimeType, quality)
    })
  }

  public setLineWidth = (width: number) => {
    this.lineWidth = Math.max(1, Math.min(10, width))
    if (this.ctx) {
      this.ctx.lineWidth = this.lineWidth
    }
  }

  public setStrokeColor = (color: string) => {
    this.strokeColor = color
    if (this.ctx) {
      this.ctx.strokeStyle = this.strokeColor
    }
  }

  public destroy = () => {
    this.removeEventListeners()
    this.clear()
  }
}

// ── Validation ─────────────────────────────────────────────────────────────

export const isSignatureValid = (data: SignatureData): boolean => {
  if (data.isEmpty) return false

  // Check if signature has reasonable length (not just a dot)
  const totalPoints = data.strokes.reduce(
    (sum, stroke) => sum + stroke.points.length,
    0
  )
  if (totalPoints < 10) return false

  // Check if signature spans reasonable area
  if (data.strokes.length === 0) return false

  const allPoints = data.strokes.flatMap((s) => s.points)
  const xs = allPoints.map((p) => p.x)
  const ys = allPoints.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const width = maxX - minX
  const height = maxY - minY

  // Signature should cover at least 10% of canvas in one dimension
  const coverageX = width / data.width
  const coverageY = height / data.height
  return coverageX > 0.1 || coverageY > 0.1
}

// ── Serialization ──────────────────────────────────────────────────────────

export const serializeSignature = (data: SignatureData): string => {
  return JSON.stringify(data)
}

export const deserializeSignature = (json: string): SignatureData => {
  return JSON.parse(json) as SignatureData
}
