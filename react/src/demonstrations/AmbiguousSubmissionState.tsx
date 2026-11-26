import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'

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

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.'

type AmbiguousValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof AmbiguousValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: AmbiguousValues = {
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

function validateField(field: FieldName, value: AmbiguousValues[FieldName]): string | undefined {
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

function validateForm(values: AmbiguousValues): FieldErrors {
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

function AmbiguousSubmissionState() {
  const [values, setValues] = useState<AmbiguousValues>(INITIAL_VALUES)
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const [mockAttempts, setMockAttempts] = useState(0)
  const formElement = useRef<HTMLFormElement>(null)
  const fullNameInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)
  const errors = validateForm(values)

  function updateField(field: FieldName, value: AmbiguousValues[FieldName]) {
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

    const currentErrors = validateForm(values)
    if (Object.keys(currentErrors).length > 0) {
      setTouchedFields(new Set(ALL_FIELDS))
      setTimeout(() => {
        formElement.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    setMockAttempts((attempts) => attempts + 1)
    await submitToMockService()
  }

  function resetDemonstration() {
    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    setMockAttempts(0)
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
    setTimeout(() => fullNameInput.current?.focus())
  }

  return (
    <section
      id="ambiguous-submission-state"
      aria-labelledby="ambiguous-submission-state-heading"
      className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-amber-800 uppercase">
          Poor UX demonstration 4
        </p>
        <h2
          id="ambiguous-submission-state-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Submission status stays ambiguous
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the mock submission takes five
          seconds, but the interface gives no progress or outcome feedback, so the submit action
          still looks available.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> without knowing whether the first
          attempt is still processing or has finished, the applicant may become anxious and submit
          again, creating duplicate actions.
        </p>
        <a
          href="#baseline-application"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="ambiguous-interaction-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="ambiguous-interaction-heading" className="text-lg font-bold text-slate-950">
            Reproducible interaction
          </h3>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              <strong className="font-semibold text-slate-900">1. Fill the form.</strong> Use the
              fictional sample details and attach the dummy PDF resume.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">2. Submit.</strong> The local mock
              operation stays pending for five seconds without changing the interface.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">3. Click again.</strong> Nothing
              communicates that an earlier attempt is still pending, so another local attempt can be
              recorded.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Mock submit actions recorded:{' '}
            <strong id="ambiguous-attempt-count">{mockAttempts}</strong>. This count exposes
            repeated clicks only; it does not indicate progress or completion, and no real
            application is sent.
          </p>
        </section>

        <section aria-labelledby="ambiguous-impact-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="ambiguous-impact-heading" className="text-lg font-bold text-slate-950">
            Why this hurts
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Silent submission feedback creates anxiety and uncertainty. Applicants may repeat work,
            click Submit again, or abandon the form because they cannot tell whether the system
            received their application. Ambiguity also makes duplicate actions more likely when the
            real service cannot safely treat every click as a new transaction.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="ambiguous-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="ambiguous-application-heading" className="text-lg font-bold text-slate-950">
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
          <section aria-labelledby="ambiguous-candidate-details-heading">
            <h4
              id="ambiguous-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="ambiguous-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p id="ambiguous-full-name-help" className="mt-1 text-sm text-slate-600">
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="ambiguous-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="ambiguous-full-name-help ambiguous-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="ambiguous-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="ambiguous-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="ambiguous-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="ambiguous-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="ambiguous-email-help ambiguous-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="ambiguous-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="ambiguous-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="ambiguous-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="ambiguous-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="ambiguous-phone-help ambiguous-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="ambiguous-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ambiguous-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p id="ambiguous-location-help" className="mt-1 text-sm text-slate-600">
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="ambiguous-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="ambiguous-location-help ambiguous-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="ambiguous-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ambiguous-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p id="ambiguous-years-experience-help" className="mt-1 text-sm text-slate-600">
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="ambiguous-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="ambiguous-years-experience-help ambiguous-years-experience-error"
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
                  id="ambiguous-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="ambiguous-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="ambiguous-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="ambiguous-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="ambiguous-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="ambiguous-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="ambiguous-role-help ambiguous-role-error"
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
                  id="ambiguous-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="ambiguous-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="ambiguous-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB.
                </p>
                <input
                  ref={resumeInput}
                  id="ambiguous-resume"
                  type="file"
                  onChange={handleResumeChange}
                  onBlur={() => markFieldTouched('resume')}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="ambiguous-resume-help ambiguous-resume-error ambiguous-resume-name"
                  aria-invalid={touchedFields.has('resume') && errors.resume ? 'true' : undefined}
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p id="ambiguous-resume-name" className="mt-2 text-sm text-slate-700">
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="ambiguous-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
                <FieldError
                  id="ambiguous-resume-error"
                  message={touchedFields.has('resume') ? errors.resume : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="ambiguous-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p
                  id="ambiguous-application-statement-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="ambiguous-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="ambiguous-application-statement-help ambiguous-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="ambiguous-application-statement-error"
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
            aria-labelledby="ambiguous-review-submission-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="ambiguous-review-submission-heading"
              className="text-base font-bold text-slate-950"
            >
              Review and submission
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Review your details, then submit the fictional application.
            </p>

            <button
              type="submit"
              className="mt-5 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 sm:w-auto"
            >
              Submit application
            </button>
          </section>
        </form>
      </section>
    </section>
  )
}

export default AmbiguousSubmissionState
