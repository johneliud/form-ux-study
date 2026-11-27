import { useRef, useState, type FormEvent } from 'react'

const NAME_EXAMPLES = ["O'Connor", 'Anne-Marie', 'José', 'Amina Otieno'] as const

function ImprovedNameValidation() {
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [validationOutcome, setValidationOutcome] = useState<'idle' | 'passed'>('idle')
  const nameInput = useRef<HTMLInputElement>(null)
  const showNameError = nameTouched && name.trim().length === 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (name.trim().length === 0) {
      setNameTouched(true)
      setValidationOutcome('idle')
      setTimeout(() => nameInput.current?.focus())
      return
    }

    setValidationOutcome('passed')
  }

  function selectExample(example: string) {
    setName(example)
    setNameTouched(false)
    setValidationOutcome('idle')
    nameInput.current?.focus()
  }

  function handleNameChange(value: string) {
    setName(value)
    setValidationOutcome('idle')
  }

  return (
    <section
      id="improved-name-validation"
      aria-labelledby="improved-name-validation-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 2
        </p>
        <h2
          id="improved-name-validation-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Names accept the characters applicants actually use
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> validation checks only that a
          name is present and contains more than whitespace. Apostrophes, hyphens, spaces, and
          non-English characters remain valid.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> the applicant can enter their
          legitimate name and continue without changing how their identity is written.
        </p>
        <a
          href="#restrictive-name-validation"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor name validation demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-name-rule-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-name-rule-heading" className="text-lg font-bold text-slate-950">
            Reasonable validation rule
          </h3>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            The required field rejects a name only when it is empty or contains only whitespace.
          </p>
          <p className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-900">
            Required after trimming whitespace
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            There is no word-count minimum, character allowlist, or alphabet restriction, so names
            such as O'Connor, Anne-Marie, and José remain valid.
          </p>
        </section>

        <section
          aria-labelledby="improved-name-attempt-heading"
          className="rounded-xl border border-slate-200 p-5"
        >
          <h3 id="improved-name-attempt-heading" className="text-lg font-bold text-slate-950">
            Name validation
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Choose a test example, then validate the name.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-5">
              <label htmlFor="improved-name" className="block text-sm font-semibold text-slate-800">
                Full name (required)
              </label>
              <p id="improved-name-help" className="mt-1 text-sm text-slate-600">
                Enter your full name as you would like it to appear on the application.
              </p>
              <input
                id="improved-name"
                type="text"
                ref={nameInput}
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                required
                autoComplete="name"
                aria-describedby="improved-name-help improved-name-error"
                aria-invalid={showNameError ? 'true' : undefined}
                className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700 aria-[invalid=true]:ring-red-700/20"
              />
              {showNameError && (
                <p id="improved-name-error" className="mt-2 text-sm font-medium text-red-800">
                  Enter your full name.
                </p>
              )}
            </div>

            <div role="group" aria-label="Test name examples" className="mt-5">
              <p className="text-sm font-semibold text-slate-700">Test examples</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {NAME_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => selectExample(example)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
                  >
                    Try {example}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 sm:w-auto"
            >
              Validate name
            </button>
          </form>

          {validationOutcome === 'passed' && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-green-300 bg-green-50 p-4 text-sm leading-6 text-green-900"
            >
              The form accepts “{name}” and can continue with an accurate application.
            </p>
          )}
        </section>
      </div>
    </section>
  )
}

export default ImprovedNameValidation
