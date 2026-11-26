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

type GenericValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof GenericValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: GenericValues = {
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

function validateField(field: FieldName, value: GenericValues[FieldName]): string | undefined {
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

function validateForm(values: GenericValues): FieldErrors {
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

function GenericSubmissionError() {
  const [values, setValues] = useState<GenericValues>(INITIAL_VALUES)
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

  function updateField(field: FieldName, value: GenericValues[FieldName]) {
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

  function clearApplication() {
    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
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
      clearApplication()
      setSubmissionStatus('error')
    }
  }

  function resetDemonstration() {
    clearApplication()
    setSubmissionStatus('idle')
    setTimeout(() => fullNameInput.current?.focus())
  }

  return (
    <section
      id="generic-submission-error"
      aria-labelledby="generic-submission-error-heading"
      className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-amber-800 uppercase">
          Poor UX demonstration 3
        </p>
        <h2
          id="generic-submission-error-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Submission fails and erases the application
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the mock submission always fails, but
          the response says only “Something went wrong.” and clears every field.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> the applicant must reconstruct a long
          application without knowing what failed or what to do next.
        </p>
        <a
          href="#baseline-application"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="failure-sequence-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="failure-sequence-heading" className="text-lg font-bold text-slate-950">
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
              <strong className="font-semibold text-slate-900">3. Lose the work.</strong> A generic
              error appears and all entered values are erased.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            The mock outcome is fixed, so the same failure and empty form can be captured
            repeatedly.
          </p>
        </section>

        <section aria-labelledby="lost-input-impact-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="lost-input-impact-heading" className="text-lg font-bold text-slate-950">
            Why this hurts
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            A recoverable server failure should not erase the applicant’s work. The vague message
            gives no corrective action, while the cleared form turns a temporary failure into
            substantial repeated effort and a high likelihood of abandonment.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="generic-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="generic-application-heading" className="text-lg font-bold text-slate-950">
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

        {submissionStatus === 'error' && (
          <div
            ref={errorAlert}
            role="alert"
            tabIndex={-1}
            className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-700"
          >
            Something went wrong.
          </div>
        )}

        <form ref={formElement} onSubmit={handleSubmit} noValidate className="mt-6">
          <section aria-labelledby="generic-candidate-details-heading">
            <h4
              id="generic-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="generic-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p id="generic-full-name-help" className="mt-1 text-sm text-slate-600">
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="generic-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="generic-full-name-help generic-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="generic-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="generic-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="generic-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="generic-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="generic-email-help generic-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="generic-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="generic-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="generic-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="generic-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="generic-phone-help generic-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="generic-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="generic-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p id="generic-location-help" className="mt-1 text-sm text-slate-600">
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="generic-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="generic-location-help generic-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="generic-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="generic-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p id="generic-years-experience-help" className="mt-1 text-sm text-slate-600">
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="generic-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="generic-years-experience-help generic-years-experience-error"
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
                  id="generic-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="generic-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="generic-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="generic-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="generic-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="generic-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="generic-role-help generic-role-error"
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
                  id="generic-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="generic-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="generic-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB.
                </p>
                <input
                  ref={resumeInput}
                  id="generic-resume"
                  type="file"
                  onChange={handleResumeChange}
                  onBlur={() => markFieldTouched('resume')}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="generic-resume-help generic-resume-error generic-resume-name"
                  aria-invalid={touchedFields.has('resume') && errors.resume ? 'true' : undefined}
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p id="generic-resume-name" className="mt-2 text-sm text-slate-700">
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="generic-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
                <FieldError
                  id="generic-resume-error"
                  message={touchedFields.has('resume') ? errors.resume : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="generic-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p id="generic-application-statement-help" className="mt-1 text-sm text-slate-600">
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="generic-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="generic-application-statement-help generic-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="generic-application-statement-error"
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
            aria-labelledby="generic-review-submission-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="generic-review-submission-heading"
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

            <button
              type="submit"
              disabled={submissionStatus === 'submitting'}
              className="mt-5 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
            >
              {submissionStatus === 'submitting' ? 'Submitting…' : 'Submit application'}
            </button>
          </section>
        </form>
      </section>
    </section>
  )
}

export default GenericSubmissionError
