import { useState } from 'react'
import { PencilIcon, PlusIcon, TrashIcon } from '../../components/vendor/Icons.jsx'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

const inputClasses =
  'rounded-lg border-[1.5px] border-neutral-300 bg-lto-surface px-3 py-2 text-sm text-lto-black focus:border-lto-primary-line focus:outline-none'

// "17:00" -> "5 PM", "08:30" -> "8:30 AM"
function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number)
  const suffix = hours < 12 ? 'AM' : 'PM'
  const hour12 = hours % 12 || 12
  return minutes ? `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}` : `${hour12} ${suffix}`
}

// "2026-12-23" -> "December 23, 2026"
const formatDate = (value) =>
  new Date(`${value}T00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

function closureStatus({ startDate, endDate }) {
  const now = today()
  if (endDate < now) return 'past'
  return startDate <= now ? 'ongoing' : 'upcoming'
}

// Weekly opening hours and temporary closures. Edits stay local until
// "Save changes" writes them to the database.
export default function BusinessHours() {
  const vendor = useVendor()
  const [hours, setHours] = useState(vendor.businessHours)
  const [closures, setClosures] = useState(vendor.closures)
  const [editingDay, setEditingDay] = useState(null)
  const [closureForm, setClosureForm] = useState(null) // null when closed; holds the closure being added or edited
  const [showPast, setShowPast] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isDirty = hours !== vendor.businessHours || closures !== vendor.closures

  function updateDay(day, changes) {
    setHours((current) => current.map((entry) => (entry.day === day ? { ...entry, ...changes } : entry)))
  }

  function saveClosure(event) {
    event.preventDefault()
    const closure = { ...closureForm, name: closureForm.name.trim() }
    setClosures((current) =>
      current.some((entry) => entry.id === closure.id)
        ? current.map((entry) => (entry.id === closure.id ? closure : entry))
        : [...current, closure]
    )
    setClosureForm(null)
  }

  async function handleSave() {
    const badDay = hours.find((entry) => entry.isOpen && entry.closesAt <= entry.opensAt)
    if (badDay) {
      setEditingDay(badDay.day)
      return setError(`${badDay.day}: the closing time must be after the opening time.`)
    }
    setSaving(true)
    setError('')
    try {
      const saved = await vendor.saveSchedule({ businessHours: hours, closures })
      setHours(saved.businessHours)
      setClosures(saved.closures)
      setEditingDay(null)
    } catch (err) {
      console.error(err)
      setError("We couldn't save your changes. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setHours(vendor.businessHours)
    setClosures(vendor.closures)
    setEditingDay(null)
    setClosureForm(null)
    setError('')
  }

  const sorted = closures.toSorted((a, b) => a.startDate.localeCompare(b.startDate))
  const current = sorted.filter((closure) => closureStatus(closure) !== 'past')
  const past = sorted.filter((closure) => closureStatus(closure) === 'past').reverse()

  return (
    <VendorPage title="Business Hours and Closures">
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <section>
          <SectionTitle>Weekly Business Hours</SectionTitle>
          <ul className="divide-y divide-neutral-100 rounded-2xl border-[1.5px] border-neutral-400 bg-lto-surface px-4 py-2 sm:px-6">
            {hours.map((entry) => (
              <li key={entry.day} className="py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-semibold text-neutral-600">{entry.day}</span>
                  <span className="flex items-center gap-3">
                    <span className={entry.isOpen ? 'text-neutral-600' : 'font-semibold text-red-600'}>
                      {entry.isOpen ? `${formatTime(entry.opensAt)} - ${formatTime(entry.closesAt)}` : 'Closed'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingDay(editingDay === entry.day ? null : entry.day)}
                      aria-label={`Edit ${entry.day} hours`}
                      aria-expanded={editingDay === entry.day}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 hover:bg-lto-primary-soft hover:text-lto-primary-ink"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                  </span>
                </div>

                {editingDay === entry.day && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl bg-lto-primary-soft p-3">
                    <label className="flex items-center gap-2 text-sm font-semibold text-lto-black">
                      <input
                        type="checkbox"
                        checked={entry.isOpen}
                        onChange={(event) => updateDay(entry.day, { isOpen: event.target.checked })}
                        className="h-4 w-4 accent-lto-primary-ink"
                      />
                      Open
                    </label>
                    {entry.isOpen && (
                      <>
                        <input
                          type="time"
                          aria-label="Opens at"
                          value={entry.opensAt}
                          onChange={(event) => updateDay(entry.day, { opensAt: event.target.value })}
                          className={inputClasses}
                        />
                        <span className="text-sm text-neutral-500">to</span>
                        <input
                          type="time"
                          aria-label="Closes at"
                          value={entry.closesAt}
                          onChange={(event) => updateDay(entry.day, { closesAt: event.target.value })}
                          className={inputClasses}
                        />
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 lg:mt-0">
          <SectionTitle>Schedule Temporary Closure</SectionTitle>
          {closureForm ? (
            <form onSubmit={saveClosure} className="grid gap-3 rounded-2xl border-[1.5px] border-lto-primary-line bg-lto-surface p-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block text-sm font-semibold text-neutral-600">Reason</span>
                <input
                  required
                  autoFocus
                  value={closureForm.name}
                  onChange={(event) => setClosureForm({ ...closureForm, name: event.target.value })}
                  placeholder="e.g. Christmas Break"
                  className={`${inputClasses} w-full`}
                />
              </label>
              <label>
                <span className="mb-1 block text-sm font-semibold text-neutral-600">Start date</span>
                <input
                  type="date"
                  required
                  value={closureForm.startDate}
                  onChange={(event) => setClosureForm({ ...closureForm, startDate: event.target.value })}
                  className={`${inputClasses} w-full`}
                />
              </label>
              <label>
                <span className="mb-1 block text-sm font-semibold text-neutral-600">End date</span>
                <input
                  type="date"
                  required
                  min={closureForm.startDate}
                  value={closureForm.endDate}
                  onChange={(event) => setClosureForm({ ...closureForm, endDate: event.target.value })}
                  className={`${inputClasses} w-full`}
                />
              </label>
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setClosureForm(null)}
                  className="flex-1 rounded-xl border-[1.5px] border-neutral-400 px-4 py-2 font-semibold text-neutral-600 hover:bg-neutral-100"
                >
                  Discard
                </button>
                <button type="submit" className="flex-1 rounded-xl bg-lto-black px-4 py-2 font-semibold text-lto-cream hover:bg-neutral-800">
                  {closures.some((entry) => entry.id === closureForm.id) ? 'Update Closure' : 'Add Closure'}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setClosureForm({ id: `new-${Date.now()}`, name: '', startDate: today(), endDate: today() })}
              className="flex w-full items-center gap-3 rounded-xl bg-lto-black px-5 py-3 text-lg font-bold text-lto-cream hover:bg-neutral-800"
            >
              <PlusIcon className="h-5 w-5" />
              Add Closure
            </button>
          )}

          <ul className="mt-4 grid gap-3">
            {current.map((closure) => (
              <ClosureCard
                key={closure.id}
                closure={closure}
                onEdit={() => setClosureForm(closure)}
                onDelete={() => setClosures((entries) => entries.filter((entry) => entry.id !== closure.id))}
              />
            ))}
            {current.length === 0 && <p className="text-sm text-neutral-500">No upcoming closures.</p>}
          </ul>

          {past.length > 0 && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowPast((open) => !open)}
                aria-expanded={showPast}
                className="text-xs font-semibold tracking-wide text-neutral-500 uppercase hover:text-lto-primary-ink"
              >
                {showPast ? 'Hide' : 'Show'} past closures ({past.length})
              </button>
              {showPast && (
                <ul className="mt-2 grid gap-3">
                  {past.map((closure) => (
                    <ClosureCard
                      key={closure.id}
                      closure={closure}
                      onDelete={() => setClosures((entries) => entries.filter((entry) => entry.id !== closure.id))}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>

      {error && (
        <p role="alert" className="mt-6 text-sm text-red-700 lg:text-right">
          {error}
        </p>
      )}

      <div className="mt-8 flex gap-3 lg:justify-end">
        <button
          type="button"
          onClick={handleCancel}
          disabled={!isDirty || saving}
          className="flex-1 rounded-full border-[1.5px] border-lto-primary-line px-6 py-3 text-lg font-semibold text-lto-primary-ink hover:bg-lto-primary-soft disabled:opacity-50 lg:flex-none lg:px-12"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || saving}
          className="flex-[1.5] rounded-full bg-lto-primary px-6 py-3 text-lg font-bold text-lto-on-primary uppercase shadow-md hover:brightness-95 disabled:opacity-50 lg:flex-none lg:px-12"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </VendorPage>
  )
}

const statusStyles = {
  upcoming: 'bg-neutral-400 text-white',
  ongoing: 'bg-lto-primary text-lto-on-primary',
  past: 'bg-neutral-200 text-neutral-500',
}

function ClosureCard({ closure, onEdit, onDelete }) {
  const status = closureStatus(closure)
  return (
    <li className="rounded-2xl border-[1.5px] border-neutral-400 bg-lto-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-xl font-bold tracking-normal text-neutral-600">{closure.name}</h3>
        <span className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-bold capitalize ${statusStyles[status]}`}>{status}</span>
      </div>
      <p className="mt-1 text-neutral-600">Start Date: {formatDate(closure.startDate)}</p>
      <p className="text-neutral-600">End Date: {formatDate(closure.endDate)}</p>
      <div className="mt-2 flex gap-1">
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${closure.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-lto-black hover:bg-red-50 hover:text-red-600"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${closure.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-lto-black hover:bg-lto-primary-soft hover:text-lto-primary-ink"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </li>
  )
}

function SectionTitle({ children }) {
  return <h2 className="mb-3 font-sans text-xl font-bold tracking-normal text-lto-primary-ink lg:text-2xl">{children}</h2>
}
