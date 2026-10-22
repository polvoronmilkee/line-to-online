import { useEffect, useState } from 'react'
import Cropper from 'react-easy-crop'

// Crop dialog for one picked photo, opened through useImageCrop.
export default function CropDialog({ job, onCancel, onDone }) {
  const { preset } = job
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState(null)
  const [status, setStatus] = useState('idle') // 'idle' | 'working' | 'failed'

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  async function handleDone() {
    setStatus('working')
    try {
      onDone(await cropToFile(job.url, area, preset, job.name))
    } catch (err) {
      console.error(err)
      setStatus('failed')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-label={preset.title} className="w-full max-w-lg overflow-hidden rounded-t-2xl bg-lto-surface sm:rounded-2xl">
        <p className="px-5 pt-4 pb-3 text-lg font-bold text-lto-black">{preset.title}</p>
        <div className="relative h-72 bg-neutral-900 sm:h-96">
          <Cropper
            image={job.url}
            crop={crop}
            zoom={zoom}
            maxZoom={4}
            aspect={preset.aspect}
            cropShape={preset.round ? 'round' : 'rect'}
            showGrid={!preset.round}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>
        <div className="px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <label className="flex items-center gap-3 text-sm text-neutral-600">
            Zoom
            <input
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="flex-1 accent-lto-primary-ink"
            />
          </label>
          <p className="mt-1 text-xs text-neutral-500">Drag to move the photo. Pinch or use the slider to zoom.</p>
          {status === 'failed' && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              We couldn't crop this photo. Try another one.
            </p>
          )}
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border-[1.5px] border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDone}
              disabled={!area || status === 'working'}
              className="flex-1 rounded-xl bg-lto-primary px-4 py-2.5 text-sm font-semibold text-lto-on-primary hover:brightness-95 disabled:opacity-60"
            >
              {status === 'working' ? 'Cropping…' : 'Use Photo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

// Draws the chosen area at the preset's size and saves it as a JPEG.
async function cropToFile(src, area, { width, height }, name) {
  const image = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  // JPEG has no transparency, so see-through parts of a PNG become white, not black.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, width, height)
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Could not crop the photo'))), 'image/jpeg', 0.85)
  )
  return new File([blob], `${name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' })
}
