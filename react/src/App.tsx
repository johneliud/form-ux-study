import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import AmbiguousSubmissionState from './demonstrations/AmbiguousSubmissionState'
import GenericSubmissionError from './demonstrations/GenericSubmissionError'
import ImprovedAmbiguousSubmissionState from './demonstrations/ImprovedAmbiguousSubmissionState'
import ImprovedKeyboardAccessibleControl from './demonstrations/ImprovedKeyboardAccessibleControl'
import ImprovedLostProgress from './demonstrations/ImprovedLostProgress'
import ImprovedNameValidation from './demonstrations/ImprovedNameValidation'
import ImprovedRequiredDropdown from './demonstrations/ImprovedRequiredDropdown'
import ImprovedSubmissionError from './demonstrations/ImprovedSubmissionError'
import IncompleteRequiredDropdown from './demonstrations/IncompleteRequiredDropdown'
import KeyboardInaccessibleControl from './demonstrations/KeyboardInaccessibleControl'
import LostProgress from './demonstrations/LostProgress'
import RestrictiveNameValidation from './demonstrations/RestrictiveNameValidation'
import './App.css'

const MAX_RESUME_SIZE = 5 * 1024 * 1024

const EXPERIENCE_OPTIONS = ['Less than 1 year', '1-3 years', '4-6 years', '7-9 years', '10+ years']

const ROLE_OPTIONS = [
  'Frontend Engineer',
  'Senior Frontend Engineer',
  'Backend Engineer',
  'Senior Backend Engineer',
  'Full-Stack Engineer',
  'Mobile Engineer',
  'Platform Engineer',
  'Data Engineer',
  'Engineering Manager',
]

const EMAIL_PATTERN =
  /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

const CONTROL_CLASS =
  'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700 aria-[invalid=true]:ring-red-700/20'

const FILE_CONTROL_CLASS =
  'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-200 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700'

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error'

type ApplicationValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof ApplicationValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: ApplicationValues = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  yearsExperience: '',
  role: '',
  resume: null,
  applicationStatement: '',
}

const ALL_FIELDS: FieldName[] = [
  'fullName',
  'email',
  'phone',
  'location',
  'yearsExperience',
  'role',
  'resume',
  'applicationStatement',
]

function validateField(field: FieldName, value: ApplicationValues[FieldName]): string | undefined {
  switch (field) {
    case 'fullName':
      return typeof value === 'string' && value.trim().length === 0
        ? 'Enter your full name.'
        : undefined
    case 'email':
      return typeof value !== 'string' || !EMAIL_PATTERN.test(value)
        ? 'Enter a valid email address.'
        : undefined
    case 'phone': {
      if (typeof value !== 'string') {
        return 'Enter a phone number with at least 7 digits.'
      }

      const digitCount = value.replace(/\D/g, '').length
      return digitCount < 7 ? 'Enter a phone number with at least 7 digits.' : undefined
    }
    case 'location':
      return typeof value === 'string' && value.trim().length === 0
        ? 'Enter your city and country.'
        : undefined
    case 'yearsExperience':
      return value ? undefined : 'Select your years of relevant experience.'
    case 'role':
      return value ? undefined : 'Select the role.'
    case 'resume': {
      if (!value) {
        return 'Choose a resume to continue.'
      }

      const file = value as File
      const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf')
      const hasAllowedType = !file.type || file.type === 'application/pdf'

      if (!hasPdfExtension || !hasAllowedType) {
        return 'Choose a PDF resume.'
      }

      return file.size > MAX_RESUME_SIZE ? 'Choose a resume no larger than 5 MB.' : undefined
    }
    case 'applicationStatement':
      return typeof value !== 'string' || value.length === 0
        ? 'Enter a statement of 1500 characters or fewer.'
        : value.length > 1500
          ? 'Enter a statement of 1500 characters or fewer.'
          : undefined
  }
}

function validateForm(values: ApplicationValues): FieldErrors {
  const errors: FieldErrors = {}

  for (const field of ALL_FIELDS) {
    const message = validateField(field, values[field])
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

function submitToMockService(): Promise<{ reference: string }> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ reference: 'KSTL-TEST-0001' }), 500)
  })
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-800">
      {message}
    </p>
  ) : null
}

function App() {
  const [values, setValues] = useState<ApplicationValues>(INITIAL_VALUES)
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const [submissionError, setSubmissionError] = useState('')
  const [submissionReference, setSubmissionReference] = useState('')
  const formElement = useRef<HTMLFormElement>(null)
  const successHeading = useRef<HTMLHeadingElement>(null)
  const submitting = useRef(false)
  const errors = validateForm(values)

  useEffect(() => {
    if (submissionStatus === 'success') {
      successHeading.current?.focus()
    }
  }, [submissionStatus])

  function updateField(field: FieldName, value: ApplicationValues[FieldName]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function markFieldTouched(field: FieldName) {
    setTouchedFields((current) => {
      const touched = new Set(current)
      touched.add(field)
      return touched
    })
  }

  function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    updateField('resume', event.target.files?.[0] ?? null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting.current) {
      return
    }

    const currentErrors = validateForm(values)
    if (Object.keys(currentErrors).length > 0) {
      setTouchedFields(new Set(ALL_FIELDS))
      setTimeout(() => {
        formElement.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    submitting.current = true
    setSubmissionError('')
    setSubmissionStatus('submitting')

    try {
      const result = await submitToMockService()
      setSubmissionReference(result.reference)
      setSubmissionStatus('success')
    } catch {
      setSubmissionStatus('error')
      setSubmissionError(
        'We could not submit your application. Your entries are still here. Check your connection and try again.',
      )
    } finally {
      submitting.current = false
    }
  }

  return (
    <main
      id="baseline-application"
      className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            Alderbrook Labs
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Job application
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Apply for a software engineering role at our fictional company. All information entered
            in this study remains in your browser.
          </p>
          <nav aria-label="Demonstrations" className="mt-5 space-y-2">
            <a
              href="#incomplete-role-dropdown"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 1: incomplete required role list
            </a>
            <a
              href="#improved-required-dropdown"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 1: truthful required role list
            </a>
            <a
              href="#restrictive-name-validation"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 2: restrictive name validation
            </a>
            <a
              href="#improved-name-validation"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 2: flexible name validation
            </a>
            <a
              href="#generic-submission-error"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 3: generic submission error and lost input
            </a>
            <a
              href="#improved-submission-error"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 3: recoverable submission error
            </a>
            <a
              href="#ambiguous-submission-state"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 4: ambiguous submission state
            </a>
            <a
              href="#improved-ambiguous-submission-state"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 4: clear submission status
            </a>
            <a
              href="#keyboard-inaccessible-control"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 5: keyboard-inaccessible resume upload
            </a>
            <a
              href="#improved-keyboard-accessible-control"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 5: keyboard-operable resume upload
            </a>
            <a
              href="#lost-progress"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try demonstration 6: lost application progress
            </a>
            <a
              href="#improved-lost-progress"
              className="inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Try improved demonstration 6: recoverable application progress
            </a>
          </nav>
        </header>

        {submissionStatus === 'success' ? (
          <section
            role="status"
            className="rounded-2xl border border-green-300 bg-white p-6 shadow-sm sm:p-8"
            aria-labelledby="success-heading"
          >
            <div className="flex items-start gap-4">
              <div
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-xl font-bold text-green-800"
                aria-hidden="true"
              >
                ✓
              </div>
              <div>
                <h2
                  id="success-heading"
                  ref={successHeading}
                  tabIndex={-1}
                  className="text-2xl font-bold text-slate-950"
                >
                  Application submitted
                </h2>
                <p className="mt-3 leading-7 text-slate-700">
                  The fictional mock service accepted your application. Your reference is{' '}
                  <strong className="font-semibold">{submissionReference}</strong>.
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  No real application was sent and no personal information was transmitted.
                </p>
              </div>
            </div>
          </section>
        ) : (
          <form
            ref={formElement}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {submissionStatus === 'error' && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-900"
              >
                {submissionError}
              </div>
            )}

            <section aria-labelledby="candidate-details-heading" className="space-y-6">
              <div>
                <h2 id="candidate-details-heading" className="text-xl font-bold text-slate-950">
                  Candidate details
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  All fields in this section are required.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="full-name" className="block text-sm font-semibold text-slate-800">
                    Full name (required)
                  </label>
                  <p id="full-name-help" className="mt-1 text-sm text-slate-600">
                    Enter your full name as you would like it to appear on the application.
                  </p>
                  <input
                    id="full-name"
                    type="text"
                    value={values.fullName}
                    onChange={(event) => updateField('fullName', event.target.value)}
                    onBlur={() => markFieldTouched('fullName')}
                    required
                    autoComplete="name"
                    aria-describedby="full-name-help full-name-error"
                    aria-invalid={
                      touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                    }
                    className={CONTROL_CLASS}
                  />
                  <FieldError
                    id="full-name-error"
                    message={touchedFields.has('fullName') ? errors.fullName : undefined}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-800">
                    Email address (required)
                  </label>
                  <p id="email-help" className="mt-1 text-sm text-slate-600">
                    Use an email address you can access.
                  </p>
                  <input
                    id="email"
                    type="email"
                    value={values.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    onBlur={() => markFieldTouched('email')}
                    required
                    autoComplete="email"
                    aria-describedby="email-help email-error"
                    aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                    className={CONTROL_CLASS}
                  />
                  <FieldError
                    id="email-error"
                    message={touchedFields.has('email') ? errors.email : undefined}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-slate-800">
                    Phone number (required)
                  </label>
                  <p id="phone-help" className="mt-1 text-sm text-slate-600">
                    Include at least 7 digits.
                  </p>
                  <input
                    id="phone"
                    type="tel"
                    value={values.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    onBlur={() => markFieldTouched('phone')}
                    required
                    autoComplete="tel"
                    aria-describedby="phone-help phone-error"
                    aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                    className={CONTROL_CLASS}
                  />
                  <FieldError
                    id="phone-error"
                    message={touchedFields.has('phone') ? errors.phone : undefined}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="location" className="block text-sm font-semibold text-slate-800">
                    Location (required)
                  </label>
                  <p id="location-help" className="mt-1 text-sm text-slate-600">
                    Enter your city and country, for example: Nairobi, Kenya.
                  </p>
                  <input
                    id="location"
                    type="text"
                    value={values.location}
                    onChange={(event) => updateField('location', event.target.value)}
                    onBlur={() => markFieldTouched('location')}
                    required
                    aria-describedby="location-help location-error"
                    aria-invalid={
                      touchedFields.has('location') && errors.location ? 'true' : undefined
                    }
                    className={CONTROL_CLASS}
                  />
                  <FieldError
                    id="location-error"
                    message={touchedFields.has('location') ? errors.location : undefined}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="years-experience"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Years of relevant experience (required)
                  </label>
                  <p id="years-experience-help" className="mt-1 text-sm text-slate-600">
                    Choose the range that best matches your relevant experience.
                  </p>
                  <select
                    id="years-experience"
                    value={values.yearsExperience}
                    onChange={(event) => updateField('yearsExperience', event.target.value)}
                    onBlur={() => markFieldTouched('yearsExperience')}
                    required
                    aria-describedby="years-experience-help years-experience-error"
                    aria-invalid={
                      touchedFields.has('yearsExperience') && errors.yearsExperience
                        ? 'true'
                        : undefined
                    }
                    className={CONTROL_CLASS}
                  >
                    <option value="" disabled>
                      Select your experience
                    </option>
                    {EXPERIENCE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="years-experience-error"
                    message={
                      touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                    }
                  />
                </div>
              </div>
            </section>

            <section
              aria-labelledby="role-application-heading"
              className="space-y-6 border-t border-slate-200 pt-8"
            >
              <div>
                <h2 id="role-application-heading" className="text-xl font-bold text-slate-950">
                  Role and application
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  All fields in this section are required.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label htmlFor="role" className="block text-sm font-semibold text-slate-800">
                    Role (required)
                  </label>
                  <p id="role-help" className="mt-1 text-sm text-slate-600">
                    Choose the role you are applying for.
                  </p>
                  <select
                    id="role"
                    value={values.role}
                    onChange={(event) => updateField('role', event.target.value)}
                    onBlur={() => markFieldTouched('role')}
                    required
                    aria-describedby="role-help role-error"
                    aria-invalid={touchedFields.has('role') && errors.role ? 'true' : undefined}
                    className={CONTROL_CLASS}
                  >
                    <option value="" disabled>
                      Select a role
                    </option>
                    {ROLE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="role-error"
                    message={touchedFields.has('role') ? errors.role : undefined}
                  />
                </div>

                <div>
                  <label htmlFor="resume" className="block text-sm font-semibold text-slate-800">
                    Resume (required)
                  </label>
                  <p id="resume-help" className="mt-1 text-sm text-slate-600">
                    PDF only, up to 5 MB.
                  </p>
                  <input
                    id="resume"
                    type="file"
                    onChange={handleResumeChange}
                    onBlur={() => markFieldTouched('resume')}
                    required
                    accept=".pdf,application/pdf"
                    aria-describedby="resume-help resume-error"
                    aria-invalid={touchedFields.has('resume') && errors.resume ? 'true' : undefined}
                    className={FILE_CONTROL_CLASS}
                  />
                  <FieldError
                    id="resume-error"
                    message={touchedFields.has('resume') ? errors.resume : undefined}
                  />
                </div>

                <div>
                  <label
                    htmlFor="application-statement"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Application statement (required)
                  </label>
                  <p id="application-statement-help" className="mt-1 text-sm text-slate-600">
                    Briefly describe your relevant experience. Maximum 1500 characters.
                  </p>
                  <textarea
                    id="application-statement"
                    value={values.applicationStatement}
                    onChange={(event) => updateField('applicationStatement', event.target.value)}
                    onBlur={() => markFieldTouched('applicationStatement')}
                    required
                    maxLength={1500}
                    rows={7}
                    aria-describedby="application-statement-help application-statement-error"
                    aria-invalid={
                      touchedFields.has('applicationStatement') && errors.applicationStatement
                        ? 'true'
                        : undefined
                    }
                    className={`${CONTROL_CLASS} resize-y`}
                  />
                  <FieldError
                    id="application-statement-error"
                    message={
                      touchedFields.has('applicationStatement')
                        ? errors.applicationStatement
                        : undefined
                    }
                  />
                </div>
              </div>
            </section>

            <section
              aria-labelledby="review-submission-heading"
              className="space-y-5 border-t border-slate-200 pt-8"
            >
              <div>
                <h2 id="review-submission-heading" className="text-xl font-bold text-slate-950">
                  Review and submission
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Review your details, then submit the fictional application.
                </p>
              </div>

              {submissionStatus === 'submitting' && (
                <p role="status" className="rounded-lg bg-teal-50 p-4 font-medium text-teal-900">
                  Submitting your application…
                </p>
              )}

              <button
                type="submit"
                disabled={submissionStatus === 'submitting'}
                className="w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
              >
                {submissionStatus === 'submitting' ? 'Submitting…' : 'Submit application'}
              </button>
            </section>
          </form>
        )}

        <IncompleteRequiredDropdown />
        <ImprovedRequiredDropdown />
        <RestrictiveNameValidation />
        <ImprovedNameValidation />
        <GenericSubmissionError />
        <ImprovedSubmissionError />
        <AmbiguousSubmissionState />
        <ImprovedAmbiguousSubmissionState />
        <KeyboardInaccessibleControl />
        <ImprovedKeyboardAccessibleControl />
        <LostProgress />
        <ImprovedLostProgress />
      </div>
    </main>
  )
}

export default App
