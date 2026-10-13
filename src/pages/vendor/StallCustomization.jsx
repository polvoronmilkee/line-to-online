import { useEffect, useState } from 'react'
import { checkPhoto } from '../../services/vendorService.js'
import { CheckIcon, PaletteIcon, UploadIcon, UtensilsIcon } from '../../components/vendor/Icons.jsx'
import { stallThemes } from '../../components/vendor/stallThemes.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Stall name, description, theme color and logo, with a live preview of how
// the stall looks to customers. Saved to the stalls table.
export default function StallCustomization() {
  const vendor = useVendor()
  const [draft, setDraft] = useState(vendor.stall)
  const [logo, setLogo] = useState(null) // { file, url } once a new logo is picked
  const [tool, setTool] = useState('theme') // 'theme' | 'color'
  const [status, setStatus] = useState('idle') // 'idle' | 'saving' | 'saved'
  const [error, setError] = useState('')

  // Free the local preview URL.
  useEffect(() => () => logo && URL.revokeObjectURL(logo.url), [logo])

  const preview = { ...draft, logoUrl: logo?.url ?? draft.logoUrl }

  function update(changes) {
    setDraft((current) => ({ ...current, ...changes }))
    setStatus('idle')
  }

  function pickLogo(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const problem = checkPhoto(file)
    if (problem) return setError(problem)
    setError('')
    setLogo({ file, url: URL.createObjectURL(file) })
    setStatus('idle')
  }

  async function handleSave() {
    const name = draft.name.trim()
    if (!name) return setError('Enter your stall name.')
    setStatus('saving')
    setError('')
    try {
      const logoUrl = logo ? await vendor.uploadImage('logo', logo.file) : draft.logoUrl
      await vendor.saveStall({ name, description: draft.description.trim(), color: draft.color, logoUrl })
      setDraft((current) => ({ ...current, name, description: current.description.trim(), logoUrl }))
      setLogo(null)
      setStatus('saved')
    } catch (err) {
      console.error(err)
      setError("We couldn't save your stall. Check your connection and try again.")
      setStatus('idle')
    }
  }

  const toolBase =
    'flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-[1.5px] p-2 text-center text-xs font-medium transition sm:text-sm'
  const toolClasses = (active) =>
    `${toolBase} ${active ? 'border-lto-orange bg-lto-peach text-lto-black' : 'border-neutral-300 bg-white text-neutral-500 hover:border-lto-orange'}`
  const fieldClasses =
    'w-full rounded-xl border-[1.5px] border-lto-orange/60 bg-lto-peach px-4 py-2.5 text-lto-black focus:border-lto-orange focus:outline-none'

  return (
    <VendorPage title="Digital Stall Customization">
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <section aria-label="Preview" className="lg:sticky lg:top-6">
          <StallBanner stall={preview} />
          <p className="mt-6 mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">How customers see it</p>
          <StallCardPreview stall={preview} />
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
              placeholder="Burgers and grill"
              className={fieldClasses}
            />
          </label>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <button type="button" onClick={() => setTool('theme')} aria-pressed={tool === 'theme'} className={toolClasses(tool === 'theme')}>
              <PaletteIcon className="h-10 w-10 text-lto-orange sm:h-12 sm:w-12" />
              Choose Theme
            </button>
            <button type="button" onClick={() => setTool('color')} aria-pressed={tool === 'color'} className={toolClasses(tool === 'color')}>
              <span className="h-10 w-10 rounded-full blur-[2px] sm:h-12 sm:w-12" style={{ backgroundColor: draft.color }} />
              Edit Color
            </button>
            <label className={`${toolBase} cursor-pointer border-neutral-300 bg-neutral-300 text-lto-black hover:border-lto-orange`}>
              <UploadIcon className="h-10 w-10 sm:h-12 sm:w-12" />
              {preview.logoUrl ? 'Change Logo' : 'Upload Logo'}
              <input type="file" accept="image/*" onChange={pickLogo} className="sr-only" />
            </label>
          </div>

          <div className="mt-4 rounded-xl border-[1.5px] border-neutral-200 bg-white p-4">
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
                  className="h-12 w-16 cursor-pointer rounded-lg border border-neutral-300 bg-white"
                />
                <span className="text-sm text-neutral-600">
                  Custom color <span className="font-mono font-semibold text-lto-black uppercase">{draft.color}</span>
                </span>
              </label>
            )}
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
            className="mt-8 w-full rounded-full bg-lto-orange px-6 py-4 text-xl font-bold tracking-wide text-white uppercase shadow-lg hover:brightness-95 disabled:opacity-60"
          >
            {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved!' : 'Save Changes'}
          </button>
        </section>
      </div>
    </VendorPage>
  )
}

function Logo({ stall, className }) {
  return stall.logoUrl ? (
    <img src={stall.logoUrl} alt="" className={`shrink-0 rounded-xl bg-white object-cover ${className}`} />
  ) : (
    <span className={`flex shrink-0 items-center justify-center rounded-xl bg-white/20 text-white ${className}`}>
      <UtensilsIcon className="h-1/2 w-1/2" />
    </span>
  )
}

function StallBanner({ stall }) {
  return (
    <div className="relative flex aspect-[2/1] items-center justify-center gap-4 overflow-hidden rounded-2xl px-6 shadow-md" style={{ backgroundColor: stall.color }}>
      {stall.bannerUrl && (
        <>
          <img src={stall.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-black/35" />
        </>
      )}
      <Logo stall={stall} className="relative h-20 w-20 sm:h-28 sm:w-28" />
      <span className="relative min-w-0 truncate font-display text-4xl tracking-wider text-lto-cream uppercase drop-shadow sm:text-6xl">
        {stall.name || 'Stall Name'}
      </span>
    </div>
  )
}

// Mirrors the stall card on the customer home page.
function StallCardPreview({ stall }) {
  return (
    <div className="w-40 overflow-hidden rounded-2xl border-[1.5px] border-lto-navy bg-white shadow-sm">
      <span className="flex aspect-[4/3] items-center justify-center" style={{ backgroundColor: stall.color }}>
        <Logo stall={stall} className="h-14 w-14" />
      </span>
      <span className="block px-2 pt-1.5 pb-2">
        <span className="flex items-baseline justify-between gap-1">
          <span className="truncate text-sm font-bold text-lto-black">{stall.name || 'Stall Name'}</span>
          <span className="shrink-0 text-[0.5rem] font-medium tracking-wide text-neutral-500 uppercase">{stall.isOpen ? 'Open' : 'Closed'}</span>
        </span>
        <span className="block truncate text-[0.6rem] text-neutral-600">{stall.description || 'Add a short description'}</span>
      </span>
    </div>
  )
}
