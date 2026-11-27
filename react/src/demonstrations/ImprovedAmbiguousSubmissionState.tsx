import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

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

const MAX_RESUME_SIZE = 5 * 1024 * 1024
const MOCK_SUBMISSION_DURATION = 5000
const MOCK_REFERENCE = 'KSTL-TEST-0001'

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.'

type SubmissionStatus = 'idle' | 'submitting' | 'success'

type ImprovedAmbiguousValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof ImprovedAmbiguousValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: ImprovedAmbiguousValues = {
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

function validateField(
  field: FieldName,
  value: ImprovedAmbiguousValues[FieldName],
): string | undefined {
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

function validateForm(values: ImprovedAmbiguousValues): FieldErrors {
  const errors: FieldErrors = {}

  for (const field of ALL_FIELDS) {
    const message = validateField(field, values[field])
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

function submitToMockService(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, MOCK_SUBMISSION_DURATION)
  })
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-800">
      {message}
    </p>
  ) : null
}

function ImprovedAmbiguousSubmissionState() {
  const [values, setValues] = useState<ImprovedAmbiguousValues>(INITIAL_VALUES)
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const [mockAttempts, setMockAttempts] = useState(0)
  const formElement = useRef<HTMLFormElement>(null)
  const fullNameInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)
  const statusRegion = useRef<HTMLDivElement>(null)
  const submissionInFlight = useRef(false)
  const activeSubmissionId = useRef(0)
  const errors = validateForm(values)

  useEffect(() => {
    if (submissionStatus === 'success') {
      statusRegion.current?.focus()
    }
  }, [submissionStatus])

  function updateField(field: FieldName, value: ImprovedAmbiguousValues[FieldName]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function markFieldTouched(field: FieldName) {
    setTouchedFields((current) => {
      const touched = new Set(current)
      touched.add(field)
      return touched
    })
  }

  function fillSampleDetails() {
    setValues((current) => ({
      ...current,
      fullName: "Amara O'Brien-Nakamura",
      email: 'amara.obrien@example.test',
      phone: '+44 7700 900123',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      applicationStatement: SAMPLE_STATEMENT,
    }))
  }

  function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    updateField('resume', event.target.files?.[0] ?? null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submissionInFlight.current) {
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

    const submissionId = ++activeSubmissionId.current
    submissionInFlight.current = true
    setMockAttempts((attempts) => attempts + 1)
    setSubmissionStatus('submitting')

    try {
      await submitToMockService()
    } finally {
      submissionInFlight.current = false
    }

    if (submissionId !== activeSubmissionId.current) {
      return
    }

    setSubmissionStatus('success')
  }

  function resetDemonstration() {
    activeSubmissionId.current++
    submissionInFlight.current = false
    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    setMockAttempts(0)
    setSubmissionStatus('idle')
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
    setTimeout(() => fullNameInput.current?.focus())
  }

  const statusRegionClass =
    submissionStatus === 'submitting'
      ? 'border-teal-300 bg-teal-50 text-teal-950'
      : submissionStatus === 'success'
        ? 'border-green-300 bg-green-50 text-green-950'
        : 'border-slate-200 bg-slate-50 text-slate-800'

  return (
    <section
      id="improved-ambiguous-submission-state"
      aria-labelledby="improved-ambiguous-submission-state-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 4
        </p>
        <h2
          id="improved-ambiguous-submission-state-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Submission status is clear at every step
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> the interface shows ready,
          submitting, and successful states, disables the submit action while processing, and guards
          against repeated attempts.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> clear status feedback reduces
          uncertainty and accidental duplicate actions during the submission lifecycle.
        </p>
        <a
          href="#ambiguous-submission-state"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor ambiguous submission demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-ambiguous-interaction-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3
            id="improved-ambiguous-interaction-heading"
            className="text-lg font-bold text-slate-950"
          >
            Reproducible lifecycle
          </h3>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              <strong className="font-semibold text-slate-900">1. Fill the form.</strong> Use the
              fictional sample details and attach the dummy PDF resume.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">2. Submit.</strong> The local mock
              operation begins and the submit action becomes unavailable.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">3. Process.</strong> A visible status
              announces that the application is still being processed.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">4. Finish.</strong> After five
              seconds, the mock service accepts the application and shows its reference.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Mock submit attempts recorded:{' '}
            <strong id="improved-ambiguous-attempt-count">{mockAttempts}</strong>. Disabling the
            button and guarding the handler prevents additional attempts in this browser
            demonstration.
          </p>
        </section>

        <section
          aria-labelledby="improved-ambiguous-impact-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-ambiguous-impact-heading" className="text-lg font-bold text-slate-950">
            Why this helps
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Visible progress and a definite final outcome let the applicant know whether another
            action is needed. The disabled action and handler guard prevent accidental repeats while
            this mock request is pending. They do not guarantee exactly-once processing in a real
            distributed system; production submissions still need server-side idempotency controls.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="improved-ambiguous-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3
              id="improved-ambiguous-application-heading"
              className="text-lg font-bold text-slate-950"
            >
              Job application
            </h3>
            <p className="mt-2 text-sm text-slate-600">All fields in this section are required.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={fillSampleDetails}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Fill sample text details
            </button>
            <button
              type="button"
              onClick={resetDemonstration}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Reset demonstration
            </button>
          </div>
        </div>

        <form ref={formElement} onSubmit={handleSubmit} noValidate className="mt-6">
          <section aria-labelledby="improved-ambiguous-candidate-details-heading">
            <h4
              id="improved-ambiguous-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-ambiguous-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p id="improved-ambiguous-full-name-help" className="mt-1 text-sm text-slate-600">
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="improved-ambiguous-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="improved-ambiguous-full-name-help improved-ambiguous-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-ambiguous-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-ambiguous-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="improved-ambiguous-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="improved-ambiguous-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="improved-ambiguous-email-help improved-ambiguous-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-ambiguous-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-ambiguous-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="improved-ambiguous-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="improved-ambiguous-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="improved-ambiguous-phone-help improved-ambiguous-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-ambiguous-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-ambiguous-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p id="improved-ambiguous-location-help" className="mt-1 text-sm text-slate-600">
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="improved-ambiguous-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="improved-ambiguous-location-help improved-ambiguous-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-ambiguous-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-ambiguous-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p
                  id="improved-ambiguous-years-experience-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="improved-ambiguous-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="improved-ambiguous-years-experience-help improved-ambiguous-years-experience-error"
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
                  id="improved-ambiguous-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="improved-ambiguous-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="improved-ambiguous-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="improved-ambiguous-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="improved-ambiguous-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="improved-ambiguous-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="improved-ambiguous-role-help improved-ambiguous-role-error"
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
                  id="improved-ambiguous-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-ambiguous-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="improved-ambiguous-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB.
                </p>
                <input
                  ref={resumeInput}
                  id="improved-ambiguous-resume"
                  type="file"
                  onChange={handleResumeChange}
                  onBlur={() => markFieldTouched('resume')}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="improved-ambiguous-resume-help improved-ambiguous-resume-error improved-ambiguous-resume-name"
                  aria-invalid={touchedFields.has('resume') && errors.resume ? 'true' : undefined}
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p id="improved-ambiguous-resume-name" className="mt-2 text-sm text-slate-700">
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="improved-ambiguous-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
                <FieldError
                  id="improved-ambiguous-resume-error"
                  message={touchedFields.has('resume') ? errors.resume : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-ambiguous-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p
                  id="improved-ambiguous-application-statement-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="improved-ambiguous-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="improved-ambiguous-application-statement-help improved-ambiguous-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="improved-ambiguous-application-statement-error"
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
            aria-labelledby="improved-ambiguous-review-submission-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="improved-ambiguous-review-submission-heading"
              className="text-base font-bold text-slate-950"
            >
              Review and submission
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Review your details, then submit the fictional application.
            </p>

            <div
              ref={statusRegion}
              id="improved-ambiguous-status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              tabIndex={-1}
              className={`mt-4 rounded-lg border p-4 focus:outline-none focus:ring-2 focus:ring-teal-700 ${statusRegionClass}`}
            >
              {submissionStatus === 'submitting' && (
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 size-5 shrink-0 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  <div>
                    <p className="font-semibold">Submitting your application… </p>
                    <p className="mt-1 text-sm">
                      The fictional mock service is processing this attempt. Please wait.
                    </p>
                  </div>
                </div>
              )}

              {submissionStatus === 'success' && (
                <div>
                  <h5
                    id="improved-success-heading"
                    tabIndex={-1}
                    className="text-base font-bold focus:outline-none focus:ring-2 focus:ring-green-700"
                  >
                    Submission successful.{' '}
                  </h5>
                  <p className="mt-1 text-sm">
                    The fictional mock service accepted your application. Reference {MOCK_REFERENCE}
                    .{' '}
                  </p>
                  <p className="mt-1 text-sm">Use Reset demonstration to run the sequence again.</p>
                </div>
              )}

              {submissionStatus === 'idle' && (
                <div>
                  <p className="font-semibold">Ready to submit. </p>
                  <p className="mt-1 text-sm">
                    Review your details, then select Submit application to begin the fictional
                    request.
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submissionStatus !== 'idle'}
              className="mt-5 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
            >
              {submissionStatus === 'submitting'
                ? 'Submitting…'
                : submissionStatus === 'success'
                  ? 'Submitted'
                  : 'Submit application'}
            </button>
          </section>
        </form>
      </section>
    </section>
  )
}

export default ImprovedAmbiguousSubmissionState
