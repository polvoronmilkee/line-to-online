import { useEffect, useState } from 'react'
import CropDialog from '../components/CropDialog.jsx'

// Every upload is cropped to its slot's shape and saved at one fixed size, so
// photos line up across the app with no empty edges.
const PRESETS = {
  logo: { title: 'Crop your logo', aspect: 1, width: 512, height: 512 },
  banner: { title: 'Crop your banner', aspect: 2, width: 1600, height: 800 },
  dish: { title: 'Crop the dish photo', aspect: 4 / 3, width: 1200, height: 900 },
  avatar: { title: 'Crop your photo', aspect: 1, width: 512, height: 512, round: true },
}

// Opens the crop dialog for a picked file. `open(file, preset, onDone)`
// returns an error message for a non-image file, otherwise '' and later
// calls onDone with the cropped JPEG file. Render `element` in the page.
export function useImageCrop() {
  const [job, setJob] = useState(null) // { url, name, preset, onDone }

  useEffect(() => () => job && URL.revokeObjectURL(job.url), [job])

  function open(file, preset, onDone) {
    if (!file.type.startsWith('image/')) return 'Choose an image file (PNG, JPG or WebP).'
    setJob({ url: URL.createObjectURL(file), name: file.name, preset: PRESETS[preset], onDone })
    return ''
  }

  const element = job && (
    <CropDialog
      key={job.url}
      job={job}
      onCancel={() => setJob(null)}
      onDone={(file) => {
        job.onDone(file)
        setJob(null)
      }}
    />
  )

  return { open, element }
}
