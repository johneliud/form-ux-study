import { useRef, useState, type FormEvent } from 'react'

const ENGLISH_LETTERS_AND_SPACES_PATTERN = /^[A-Za-z ]+$/
const REJECTED_NAME_EXAMPLES = ["O'Connor", 'Anne-Marie', 'José'] as const
const ACCEPTED_NAME_EXAMPLE = 'Amina Otieno'

function RestrictiveNameValidation() {
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [validationOutcome, setValidationOutcome] = useState<'idle' | 'passed'>('idle')
  const nameInput = useRef<HTMLInputElement>(null)
  const showNameError = nameTouched && (!name || !ENGLISH_LETTERS_AND_SPACES_PATTERN.test(name))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!name || !ENGLISH_LETTERS_AND_SPACES_PATTERN.test(name)) {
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
      id="restrictive-name-validation"
      aria-labelledby="restrictive-name-validation-heading"
      className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-amber-800 uppercase">
          Poor UX demonstration 2
        </p>
        <h2
          id="restrictive-name-validation-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Name validation rejects legitimate names
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the validator accepts only unaccented
          English letters and spaces.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> apostrophes, hyphens, and non-English
          characters are treated as invalid, so applicants cannot use their legitimate names.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          This creates an inclusion barrier and an accessibility problem: people are blocked by the
          way their names are written, and assistive technology cannot overcome a validation rule
          that rejects legitimate input.
        </p>
        <a
          href="#baseline-application"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="name-rule-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="name-rule-heading" className="text-lg font-bold text-slate-950">
            Broken validation rule
          </h3>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            The form checks the name against this intentionally restrictive pattern:
          </p>
          <p className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-900">
            /^[A-Za-z ]+$/
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            It looks like a simple way to catch typing mistakes, but it encodes an incorrect
            assumption about what a legitimate name can contain.
          </p>
        </section>

        <section
          aria-labelledby="name-attempt-heading"
          className="rounded-xl border border-slate-200 p-5"
        >
          <h3 id="name-attempt-heading" className="text-lg font-bold text-slate-950">
            Name validation
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Choose a test example, then validate the name.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-5">
              <label htmlFor="name" className="block text-sm font-semibold text-slate-800">
                Full name (required)
              </label>
              <p id="name-help" className="mt-1 text-sm text-slate-600">
                Enter your full name as you would like it to appear on the application.
              </p>
              <input
                id="name"
                type="text"
                ref={nameInput}
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                required
                autoComplete="name"
                aria-describedby="name-help name-error"
                aria-invalid={showNameError ? 'true' : undefined}
                className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700 aria-[invalid=true]:ring-red-700/20"
              />
              {showNameError && (
                <p id="name-error" className="mt-2 text-sm font-medium text-red-800">
                  Use only letters A-Z and spaces.
                </p>
              )}
            </div>

            <div role="group" aria-label="Test name examples" className="mt-5">
              <p className="text-sm font-semibold text-slate-700">Test examples</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {REJECTED_NAME_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => selectExample(example)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
                  >
                    Try {example}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => selectExample(ACCEPTED_NAME_EXAMPLE)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
                >
                  Try {ACCEPTED_NAME_EXAMPLE}
                </button>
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
              This name passes the restrictive validation rule.
            </p>
          )}
        </section>
      </div>
    </section>
  )
}

export default RestrictiveNameValidation
