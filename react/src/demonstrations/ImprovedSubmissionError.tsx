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

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.'

type ImprovedValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof ImprovedValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: ImprovedValues = {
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

function validateField(field: FieldName, value: ImprovedValues[FieldName]): string | undefined {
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

function validateForm(values: ImprovedValues): FieldErrors {
  const errors: FieldErrors = {}

  for (const field of ALL_FIELDS) {
    const message = validateField(field, values[field])
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

function submitToMockService(): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => reject(new Error('Deterministic mock submission failure')), 300)
  })
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-800">
      {message}
    </p>
  ) : null
}

function ImprovedSubmissionError() {
  const [values, setValues] = useState<ImprovedValues>(INITIAL_VALUES)
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'error'>('idle')
  const formElement = useRef<HTMLFormElement>(null)
  const fullNameInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)
  const errorAlert = useRef<HTMLDivElement>(null)
  const errors = validateForm(values)

  useEffect(() => {
    if (submissionStatus === 'error') {
      errorAlert.current?.focus()
    }
  }, [submissionStatus])

  function updateField(field: FieldName, value: ImprovedValues[FieldName]) {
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

    if (submissionStatus === 'submitting') {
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

    setSubmissionStatus('submitting')

    try {
      await submitToMockService()
    } catch {
      setSubmissionStatus('error')
    }
  }

  function resetDemonstration() {
    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    setSubmissionStatus('idle')
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
    setTimeout(() => fullNameInput.current?.focus())
  }

  return (
    <section
      id="improved-submission-error"
      aria-labelledby="improved-submission-error-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 3
        </p>
        <h2
          id="improved-submission-error-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Submission fails without losing the application
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> the deterministic mock failure
          explains that the application was not submitted, keeps every entered value, and offers a
          retry action.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> the applicant understands what happened
          and can recover without reconstructing a long application.
        </p>
        <a
          href="#generic-submission-error"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor submission error demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-failure-sequence-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-failure-sequence-heading" className="text-lg font-bold text-slate-950">
            Reproducible failure
          </h3>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              <strong className="font-semibold text-slate-900">1. Fill the form.</strong> Use the
              fictional sample details and attach the dummy PDF resume.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">2. Submit.</strong> The local mock
              service rejects every attempt after a short delay.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">3. Recover.</strong> The error
              explains that nothing was submitted, and all entered values remain ready for retry.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            The mock outcome is fixed, so the same failure and preserved form can be captured
            repeatedly.
          </p>
        </section>

        <section
          aria-labelledby="improved-recovery-impact-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-recovery-impact-heading" className="text-lg font-bold text-slate-950">
            Why this helps
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            The alert distinguishes a temporary submission failure from invalid form data, states
            that the application was not submitted, and keeps the applicant’s work in place.
            Retrying reduces frustration and recovery effort because the applicant does not need to
            enter the application again.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="improved-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="improved-application-heading" className="text-lg font-bold text-slate-950">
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
          <section aria-labelledby="improved-candidate-details-heading">
            <h4
              id="improved-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p id="improved-full-name-help" className="mt-1 text-sm text-slate-600">
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="improved-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="improved-full-name-help improved-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="improved-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="improved-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="improved-email-help improved-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="improved-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="improved-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="improved-phone-help improved-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p id="improved-location-help" className="mt-1 text-sm text-slate-600">
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="improved-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="improved-location-help improved-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p id="improved-years-experience-help" className="mt-1 text-sm text-slate-600">
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="improved-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="improved-years-experience-help improved-years-experience-error"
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
                  id="improved-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="improved-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="improved-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="improved-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="improved-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="improved-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="improved-role-help improved-role-error"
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
                  id="improved-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="improved-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB.
                </p>
                <input
                  ref={resumeInput}
                  id="improved-resume"
                  type="file"
                  onChange={handleResumeChange}
                  onBlur={() => markFieldTouched('resume')}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="improved-resume-help improved-resume-error improved-resume-name"
                  aria-invalid={touchedFields.has('resume') && errors.resume ? 'true' : undefined}
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p id="improved-resume-name" className="mt-2 text-sm text-slate-700">
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="improved-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
                <FieldError
                  id="improved-resume-error"
                  message={touchedFields.has('resume') ? errors.resume : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p id="improved-application-statement-help" className="mt-1 text-sm text-slate-600">
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="improved-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="improved-application-statement-help improved-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="improved-application-statement-error"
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
            aria-labelledby="improved-review-submission-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="improved-review-submission-heading"
              className="text-base font-bold text-slate-950"
            >
              Review and submission
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Review your details, then submit the fictional application.
            </p>

            {submissionStatus === 'submitting' && (
              <p role="status" className="mt-4 rounded-lg bg-teal-50 p-4 font-medium text-teal-900">
                Submitting your application…
              </p>
            )}

            {submissionStatus === 'error' && (
              <div
                ref={errorAlert}
                id="improved-submission-error-message"
                role="alert"
                tabIndex={-1}
                className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-700"
              >
                <p className="font-semibold">Submission failed.</p>{' '}
                <p className="mt-1">
                  Your application was not submitted. Your entries are still here. Check your
                  connection and select Retry submission to try again.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submissionStatus === 'submitting'}
              aria-describedby={
                submissionStatus === 'error' ? 'improved-submission-error-message' : undefined
              }
              className="mt-5 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
            >
              {submissionStatus === 'error'
                ? 'Retry submission'
                : submissionStatus === 'submitting'
                  ? 'Submitting…'
                  : 'Submit application'}
            </button>
          </section>
        </form>
      </section>
    </section>
  )
}

export default ImprovedSubmissionError
