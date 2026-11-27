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
  'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-200 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30'

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.'

type LostProgressValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type FieldName = keyof LostProgressValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: LostProgressValues = {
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

function validateField(field: FieldName, value: LostProgressValues[FieldName]): string | undefined {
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
    case 'resume':
      return undefined
    case 'applicationStatement':
      return typeof value !== 'string' || value.length === 0
        ? 'Enter a statement of 1500 characters or fewer.'
        : value.length > 1500
          ? 'Enter a statement of 1500 characters or fewer.'
          : undefined
  }
}

function validateForm(values: LostProgressValues): FieldErrors {
  const errors: FieldErrors = {}

  for (const field of ALL_FIELDS) {
    const message = validateField(field, values[field])
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-800">
      {message}
    </p>
  ) : null
}

function LostProgress() {
  const [values, setValues] = useState<LostProgressValues>(INITIAL_VALUES)
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const fullNameInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)
  const errors = validateForm(values)

  function updateField(field: FieldName, value: LostProgressValues[FieldName]) {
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  function resetDemonstration() {
    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
    setTimeout(() => fullNameInput.current?.focus())
  }

  return (
    <section
      id="lost-progress"
      aria-labelledby="lost-progress-heading"
      className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-amber-800 uppercase">
          Poor UX demonstration 6
        </p>
        <h2 id="lost-progress-heading" className="mt-2 text-2xl font-bold text-slate-950">
          Application progress disappears on refresh
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the application is kept only in page
          memory, so refreshing or navigating away discards every entered value without warning or
          recovery.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> the applicant must repeat a long form
          after a routine interruption, increasing errors, frustration, and the likelihood of
          abandonment.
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
          aria-labelledby="lost-progress-reproduction-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="lost-progress-reproduction-heading" className="text-lg font-bold text-slate-950">
            Reproduce the loss
          </h3>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              <strong className="font-semibold text-slate-900">1. Fill the form.</strong> Use the
              fictional sample details and attach the dummy PDF resume.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">2. Refresh the page.</strong> The
              browser recreates the form from blank values.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">3. Observe the loss.</strong> Every
              entered value and the selected resume have disappeared.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Nothing is saved in browser storage, so the same loss occurs whenever the page is
            reloaded.
          </p>
        </section>

        <section
          aria-labelledby="lost-progress-impact-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="lost-progress-impact-heading" className="text-lg font-bold text-slate-950">
            Why this hurts
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Long forms represent substantial time and effort. Losing that work after a refresh, tab
            closure, or accidental navigation is a high-impact failure because the applicant
            receives no warning, no saved-state indication, and no recovery path.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="lost-progress-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="lost-progress-application-heading" className="text-lg font-bold text-slate-950">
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
              id="lost-progress-reset-button"
              type="button"
              onClick={resetDemonstration}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Reset demonstration
            </button>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">
          This local demonstration does not save or submit an application. Refresh the browser page
          while the fields contain values to observe the loss.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <section aria-labelledby="lost-progress-candidate-details-heading">
            <h4
              id="lost-progress-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="lost-progress-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p id="lost-progress-full-name-help" className="mt-1 text-sm text-slate-600">
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="lost-progress-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="lost-progress-full-name-help lost-progress-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="lost-progress-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="lost-progress-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="lost-progress-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="lost-progress-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="lost-progress-email-help lost-progress-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="lost-progress-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="lost-progress-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="lost-progress-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="lost-progress-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="lost-progress-phone-help lost-progress-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="lost-progress-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="lost-progress-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p id="lost-progress-location-help" className="mt-1 text-sm text-slate-600">
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="lost-progress-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="lost-progress-location-help lost-progress-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="lost-progress-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="lost-progress-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p id="lost-progress-years-experience-help" className="mt-1 text-sm text-slate-600">
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="lost-progress-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="lost-progress-years-experience-help lost-progress-years-experience-error"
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
                  id="lost-progress-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="lost-progress-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="lost-progress-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="lost-progress-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="lost-progress-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="lost-progress-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="lost-progress-role-help lost-progress-role-error"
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
                  id="lost-progress-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="lost-progress-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="lost-progress-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB.
                </p>
                <input
                  ref={resumeInput}
                  id="lost-progress-resume"
                  type="file"
                  onChange={handleResumeChange}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="lost-progress-resume-help lost-progress-resume-name"
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p id="lost-progress-resume-name" className="mt-2 text-sm text-slate-700">
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="lost-progress-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="lost-progress-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p
                  id="lost-progress-application-statement-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="lost-progress-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="lost-progress-application-statement-help lost-progress-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="lost-progress-application-statement-error"
                  message={
                    touchedFields.has('applicationStatement')
                      ? errors.applicationStatement
                      : undefined
                  }
                />
              </div>
            </div>
          </section>
        </form>
      </section>
    </section>
  )
}

export default LostProgress
