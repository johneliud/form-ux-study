import { useRef, useState, type FormEvent } from 'react'

const ENGLISH_LETTERS_AND_SPACES_PATTERN = /^[A-Za-z ]+$/
const REJECTED_NAME_EXAMPLES = [
  "Amara O'Brien-Nakamura",
  "O'Connor",
  'Anne-Marie',
  'José',
] as const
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
      className="demo-section h-full border-slate-300"
    >
      <div>
        <p className="demo-eyebrow text-amber-800">Poor UX demonstration 2</p>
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
        <a href="#baseline-application" className="demo-link mt-4">
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 @3xl:grid-cols-2">
        <section aria-labelledby="name-rule-heading" className="demo-panel">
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

        <section aria-labelledby="name-attempt-heading" className="demo-panel">
          <h3 id="name-attempt-heading" className="text-lg font-bold text-slate-950">
            Name validation
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Choose a test example, then validate the name.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-5">
              <label htmlFor="name" className="form-label">
                Full name (required)
              </label>
              <p id="name-help" className="form-help">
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
                className="form-control mt-2"
              />
              {showNameError && (
                <p id="name-error" className="form-error">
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
                    className="button-secondary"
                  >
                    Try {example}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => selectExample(ACCEPTED_NAME_EXAMPLE)}
                  className="button-secondary"
                >
                  Try {ACCEPTED_NAME_EXAMPLE}
                </button>
              </div>
            </div>

            <button type="submit" className="button-primary mt-6 w-full sm:w-auto">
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
