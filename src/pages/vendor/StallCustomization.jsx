import { useEffect, useState } from 'react'
import { checkPhoto, MAX_BANNER_MB } from '../../services/vendorService.js'
import { CheckIcon, PaletteIcon, UploadIcon } from '../../components/vendor/Icons.jsx'
import ShopCard from '../../components/customer/ShopCard.jsx'
import StallCover from '../../components/customer/StallCover.jsx'
import { useImageCrop } from '../../hooks/useImageCrop.jsx'
import { stallThemes } from '../../components/vendor/stallThemes.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Stall name, description, theme color, logo and banner, with a live preview
// built from the same parts the customer pages use. Saved to the stalls table.
export default function StallCustomization() {
  const vendor = useVendor()
  const [draft, setDraft] = useState(vendor.stall)
  const [logo, setLogo] = useState(null) // { file, url } once a new logo is picked
  const [banner, setBanner] = useState(null) // same, for the banner
  const [qr, setQr] = useState(null) // same, for the payment QR code (not cropped, so it stays scannable)
  const cropper = useImageCrop()
  const [tool, setTool] = useState('theme') // 'theme' | 'color'
  const [status, setStatus] = useState('idle') // 'idle' | 'saving' | 'saved'
  const [error, setError] = useState('')

  // Free the local preview URLs.
  useEffect(() => () => logo && URL.revokeObjectURL(logo.url), [logo])
  useEffect(() => () => banner && URL.revokeObjectURL(banner.url), [banner])
  useEffect(() => () => qr && URL.revokeObjectURL(qr.url), [qr])

  const preview = { ...draft, logoUrl: logo?.url ?? draft.logoUrl, bannerUrl: banner?.url ?? draft.bannerUrl }

  function update(changes) {
    setDraft((current) => ({ ...current, ...changes }))
    setStatus('idle')
  }

  const pickImage = (setImage, preset, maxMb) => (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const problem = cropper.open(file, preset, (cropped) => {
      const tooBig = checkPhoto(cropped, maxMb)
      if (tooBig) return setError(tooBig)
      setImage({ file: cropped, url: URL.createObjectURL(cropped) })
      setStatus('idle')
    })
    setError(problem)
  }

  function pickQr(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const problem = checkPhoto(file)
    setError(problem)
    if (problem) return
    setQr({ file, url: URL.createObjectURL(file) })
    setStatus('idle')
  }

  function removeBanner() {
    setBanner(null)
    update({ bannerUrl: null })
  }

  async function handleSave() {
    const name = draft.name.trim()
    if (!name) return setError('Enter your stall name.')
    setStatus('saving')
    setError('')
    try {
      const logoUrl = logo ? await vendor.uploadImage('logo', logo.file) : draft.logoUrl
      const bannerUrl = banner ? await vendor.uploadImage('banner', banner.file) : draft.bannerUrl
      const paymentQrUrl = qr ? await vendor.uploadImage('payment-qr', qr.file) : draft.paymentQrUrl
      await vendor.saveStall({ name, description: draft.description.trim(), color: draft.color, logoUrl, bannerUrl, paymentQrUrl })
      setDraft((current) => ({ ...current, name, description: current.description.trim(), logoUrl, bannerUrl, paymentQrUrl }))
      setLogo(null)
      setBanner(null)
      setQr(null)
      setStatus('saved')
    } catch (err) {
      console.error(err)
      setError("We couldn't save your stall. Check your connection and try again.")
      setStatus('idle')
    }
  }

  const toolBase =
    'flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border-[1.5px] p-2 text-center text-xs font-medium transition sm:text-sm'
  const toolClasses = (active) =>
    `${toolBase} ${active ? 'border-lto-primary-line bg-lto-primary-soft text-lto-black' : 'border-neutral-300 bg-lto-surface text-neutral-500 hover:border-lto-primary-line'}`
  const fieldClasses =
    'w-full rounded-xl border-[1.5px] border-lto-primary-line/60 bg-lto-primary-soft px-4 py-2.5 text-lto-black focus:border-lto-primary-line focus:outline-none'

  return (
    <VendorPage title="Digital Stall Customization">
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <section aria-label="Preview" className="lg:sticky lg:top-6">
          <StallCover stall={preview} className="aspect-[2/1] rounded-2xl" />
          <p className="mt-6 mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">How customers see it</p>
          <div className="w-40">
            <ShopCard shop={preview} onSelect={() => {}} />
          </div>
        </section>

        <section className="mt-8 lg:mt-0">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-neutral-600">Stall Name</span>
            <input value={draft.name} onChange={(event) => update({ name: event.target.value })} maxLength={40} className={fieldClasses} />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-neutral-600">
              Short Description <span className="font-normal text-neutral-500">(optional)</span>
            </span>
            <input
              value={draft.description}
              onChange={(event) => update({ description: event.target.value })}
              maxLength={60}
              placeholder=""
              className={fieldClasses}
            />
          </label>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button type="button" onClick={() => setTool('theme')} aria-pressed={tool === 'theme'} className={toolClasses(tool === 'theme')}>
              <PaletteIcon className="h-10 w-10 text-lto-primary-ink sm:h-12 sm:w-12" />
              Choose Theme
            </button>
            <button type="button" onClick={() => setTool('color')} aria-pressed={tool === 'color'} className={toolClasses(tool === 'color')}>
              <span className="h-10 w-10 rounded-full blur-[2px] sm:h-12 sm:w-12" style={{ backgroundColor: draft.color }} />
              Edit Color
            </button>
            <label className={`${toolBase} cursor-pointer border-neutral-300 bg-neutral-300 text-lto-black hover:border-lto-primary-line`}>
              <UploadIcon className="h-10 w-10 sm:h-12 sm:w-12" />
              {preview.logoUrl ? 'Change Logo' : 'Upload Logo'}
              <input type="file" accept="image/*" onChange={pickImage(setLogo, 'logo')} className="sr-only" />
            </label>
            <label className={`${toolBase} cursor-pointer border-neutral-300 bg-neutral-300 text-lto-black hover:border-lto-primary-line`}>
              <UploadIcon className="h-10 w-10 sm:h-12 sm:w-12" />
              {preview.bannerUrl ? 'Change Banner' : 'Upload Banner'}
              <input type="file" accept="image/*" onChange={pickImage(setBanner, 'banner', MAX_BANNER_MB)} className="sr-only" />
            </label>
          </div>
          {preview.bannerUrl && (
            <button type="button" onClick={removeBanner} className="mt-2 text-sm font-semibold text-lto-primary-ink hover:underline">
              Remove banner
            </button>
          )}

          <div className="mt-4 rounded-xl border-[1.5px] border-neutral-200 bg-lto-surface p-4">
            {tool === 'theme' ? (
              <fieldset>
                <legend className="mb-3 text-sm font-semibold text-neutral-600">Theme</legend>
                <div className="flex flex-wrap gap-3">
                  {stallThemes.map((theme) => {
                    const selected = draft.color.toLowerCase() === theme.color.toLowerCase()
                    return (
                      <button
                        key={theme.color}
                        type="button"
                        onClick={() => update({ color: theme.color })}
                        aria-pressed={selected}
                        className="flex flex-col items-center gap-1 text-xs text-neutral-600"
                      >
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm ${selected ? 'ring-2 ring-lto-black ring-offset-2' : ''}`}
                          style={{ backgroundColor: theme.color }}
                        >
                          {selected && <CheckIcon className="h-5 w-5" />}
                        </span>
                        {theme.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ) : (
              <label className="flex items-center gap-4">
                <input
                  type="color"
                  value={draft.color}
                  onChange={(event) => update({ color: event.target.value })}
                  className="h-12 w-16 cursor-pointer rounded-lg border border-neutral-300 bg-lto-surface"
                />
                <span className="text-sm text-neutral-600">
                  Custom color <span className="font-mono font-semibold text-lto-black uppercase">{draft.color}</span>
                </span>
              </label>
            )}
          </div>

          <div className="mt-4 rounded-xl border-[1.5px] border-neutral-200 bg-lto-surface p-4">
            <p className="text-sm font-semibold text-neutral-600">Payment QR code</p>
            <p className="mt-0.5 text-xs text-neutral-500">
              Your GCash or bank QR. Customers who choose “Online via QR code” scan it and send you a screenshot.
            </p>
            <div className="mt-3 flex items-center gap-4">
              {(qr?.url ?? draft.paymentQrUrl) ? (
                <img src={qr?.url ?? draft.paymentQrUrl} alt="Your payment QR code" className="h-28 w-28 rounded-lg border border-neutral-200 object-contain" />
              ) : (
                <span className="flex h-28 w-28 items-center justify-center rounded-lg border-[1.5px] border-dashed border-neutral-300 text-center text-xs text-neutral-400">
                  No QR yet: cash only
                </span>
              )}
              <div className="flex flex-col items-start gap-2">
                <label className="cursor-pointer rounded-lg bg-neutral-200 px-3 py-2 text-sm font-semibold text-lto-black hover:bg-neutral-300">
                  {(qr?.url ?? draft.paymentQrUrl) ? 'Change QR' : 'Upload QR'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickQr} className="sr-only" />
                </label>
                {(qr?.url ?? draft.paymentQrUrl) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQr(null)
                      update({ paymentQrUrl: null })
                    }}
                    className="text-sm font-semibold text-lto-primary-ink hover:underline"
                  >
                    Remove QR
                  </button>
                )}
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={status === 'saving'}
            className="mt-8 w-full rounded-full bg-lto-primary px-6 py-4 text-xl font-bold tracking-wide text-lto-on-primary uppercase shadow-lg hover:brightness-95 disabled:opacity-60"
          >
            {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved!' : 'Save Changes'}
          </button>
        </section>
      </div>
      {cropper.element}
    </VendorPage>
  )
}
