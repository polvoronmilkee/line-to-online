import { useRef } from 'react'

// One box per digit. Typing moves forward, Backspace moves back, and pasting
// (or autofilling) the whole code fills every box.
export default function OtpInput({ length, value, onChange, disabled }) {
  const inputs = useRef([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  function setDigits(next, focusIndex) {
    onChange(next.join(''))
    inputs.current[Math.min(focusIndex, length - 1)]?.focus()
  }

  function handleChange(index, event) {
    const typed = event.target.value.replace(/\D/g, '')
    if (!typed) return
    const next = [...digits]
    typed.split('').forEach((digit, offset) => {
      if (index + offset < length) next[index + offset] = digit
    })
    setDigits(next, index + typed.length)
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      const next = [...digits]
      if (next[index]) {
        next[index] = ''
        setDigits(next, index)
      } else if (index > 0) {
        next[index - 1] = ''
        setDigits(next, index - 1)
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < length - 1) {
      inputs.current[index + 1]?.focus()
    }
  }

  return (
    <div className="flex justify-between gap-1.5 sm:gap-2" role="group" aria-label="Verification code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputs.current[i] = el
          }}
          value={digit}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          disabled={disabled}
          className="aspect-square w-full min-w-0 max-w-12 rounded-lg border-[1.5px] border-lto-primary-line/50 bg-transparent text-center font-display text-xl text-lto-primary-ink transition focus:border-lto-primary-line focus:outline-none focus:ring-2 focus:ring-lto-primary-line/20 disabled:opacity-60 sm:rounded-xl sm:text-2xl"
        />
      ))}
    </div>
  )
}
