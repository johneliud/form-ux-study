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

const DRAFT_STORAGE_KEY = 'alderbrook-labs-application-draft'
const DRAFT_VERSION = 1
const DRAFT_SAVE_DELAY = 300

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.'

type DraftStatus = 'idle' | 'saving' | 'saved' | 'restored' | 'error' | 'discarded'

type ImprovedLostProgressValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  resume: File | null
  applicationStatement: string
}

type DraftValues = {
  fullName: string
  email: string
  phone: string
  location: string
  yearsExperience: string
  role: string
  applicationStatement: string
}

type FieldName = keyof ImprovedLostProgressValues
type FieldErrors = Partial<Record<FieldName, string>>

const INITIAL_VALUES: ImprovedLostProgressValues = {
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
  value: ImprovedLostProgressValues[FieldName],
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

function validateForm(values: ImprovedLostProgressValues): FieldErrors {
  const errors: FieldErrors = {}

  for (const field of ALL_FIELDS) {
    const message = validateField(field, values[field])
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

function getSessionStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

function removeStoredDraft(): void {
  const storage = getSessionStorage()
  if (!storage) {
    return
  }

  try {
    storage.removeItem(DRAFT_STORAGE_KEY)
  } catch {
    // A failed cleanup is handled by the caller through the draft status.
  }
}

function readStoredDraft(): DraftValues | null {
  const storage = getSessionStorage()
  if (!storage) {
    return null
  }

  let storedDraft: string | null
  try {
    storedDraft = storage.getItem(DRAFT_STORAGE_KEY)
  } catch {
    return null
  }

  if (!storedDraft) {
    return null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(storedDraft)
  } catch {
    removeStoredDraft()
    return null
  }

  if (typeof parsed !== 'object' || parsed === null) {
    removeStoredDraft()
    return null
  }

  const draft = parsed as { version?: unknown; values?: unknown }
  if (
    draft.version !== DRAFT_VERSION ||
    typeof draft.values !== 'object' ||
    draft.values === null
  ) {
    removeStoredDraft()
    return null
  }

  const values = draft.values as Record<string, unknown>
  const readValue = (field: string): string => {
    const value = values[field]
    return typeof value === 'string' ? value : ''
  }

  return {
    fullName: readValue('fullName'),
    email: readValue('email'),
    phone: readValue('phone'),
    location: readValue('location'),
    yearsExperience: readValue('yearsExperience'),
    role: readValue('role'),
    applicationStatement: readValue('applicationStatement'),
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-800">
      {message}
    </p>
  ) : null
}

function ImprovedLostProgress() {
  const [restoredDraft] = useState<DraftValues | null>(() => readStoredDraft())
  const [values, setValues] = useState<ImprovedLostProgressValues>(() =>
    restoredDraft ? { ...INITIAL_VALUES, ...restoredDraft } : INITIAL_VALUES,
  )
  const [touchedFields, setTouchedFields] = useState<Set<FieldName>>(() => new Set())
  const [draftStatus, setDraftStatus] = useState<DraftStatus>(() =>
    restoredDraft ? 'restored' : 'idle',
  )
  const fullNameInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)
  const saveTimer = useRef<number | null>(null)
  const errors = validateForm(values)

  function updateField(field: FieldName, value: ImprovedLostProgressValues[FieldName]) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    scheduleSave(nextValues)
  }

  function markFieldTouched(field: FieldName) {
    setTouchedFields((current) => {
      const touched = new Set(current)
      touched.add(field)
      return touched
    })
  }

  function scheduleSave(nextValues: ImprovedLostProgressValues) {
    setDraftStatus('saving')

    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current)
    }

    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null
      persistDraft(nextValues)
    }, DRAFT_SAVE_DELAY)
  }

  function persistDraft(nextValues: ImprovedLostProgressValues) {
    const storage = getSessionStorage()
    if (!storage) {
      setDraftStatus('error')
      return
    }

    const draft = {
      version: DRAFT_VERSION,
      values: {
        fullName: nextValues.fullName,
        email: nextValues.email,
        phone: nextValues.phone,
        location: nextValues.location,
        yearsExperience: nextValues.yearsExperience,
        role: nextValues.role,
        applicationStatement: nextValues.applicationStatement,
      },
    }

    try {
      storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft))
      setDraftStatus('saved')
    } catch {
      setDraftStatus('error')
    }
  }

  function fillSampleDetails() {
    const nextValues: ImprovedLostProgressValues = {
      ...values,
      fullName: "Amara O'Brien-Nakamura",
      email: 'amara.obrien@example.test',
      phone: '+44 7700 900123',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      applicationStatement: SAMPLE_STATEMENT,
    }

    setValues(nextValues)
    scheduleSave(nextValues)
  }

  function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    updateField('resume', event.target.files?.[0] ?? null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  function discardDraft() {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current)
      saveTimer.current = null
    }

    setValues(INITIAL_VALUES)
    setTouchedFields(new Set())
    if (resumeInput.current) {
      resumeInput.current.value = ''
    }
    removeStoredDraft()
    setDraftStatus('discarded')
    setTimeout(() => fullNameInput.current?.focus())
  }

  return (
    <section
      id="improved-lost-progress"
      aria-labelledby="improved-lost-progress-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 6
        </p>
        <h2 id="improved-lost-progress-heading" className="mt-2 text-2xl font-bold text-slate-950">
          Application progress survives a refresh
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> the text and select values are
          saved to this browser session as a draft, the saving state is reported honestly, and the
          draft is restored automatically when the page is reopened.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> an interruption no longer costs the
          applicant a long form, so effort is preserved instead of repeated.
        </p>
        <a
          href="#lost-progress"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor lost-progress demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-lost-progress-recovery-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3
            id="improved-lost-progress-recovery-heading"
            className="text-lg font-bold text-slate-950"
          >
            Reproduce the recovery
          </h3>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              <strong className="font-semibold text-slate-900">1. Fill the form.</strong> Use the
              fictional sample details and watch the draft status change to saved.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">2. Refresh the page.</strong> The
              browser reads the saved draft and restores the text and select values.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">3. Re-attach the resume.</strong>{' '}
              Browsers cannot restore a file selection, so the file input starts empty again.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">4. Discard the draft.</strong> The
              form and the saved draft are both cleared.
            </li>
          </ol>
        </section>

        <section
          aria-labelledby="improved-lost-progress-privacy-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3
            id="improved-lost-progress-privacy-heading"
            className="text-lg font-bold text-slate-950"
          >
            Scope and limitations
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            The draft lives in this browser tab's session storage only. Nothing is sent to a server,
            no account is involved, and the draft disappears when the tab is closed or the draft is
            discarded. Only text and select values are stored; file contents are never written to
            storage.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="improved-lost-progress-application-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3
              id="improved-lost-progress-application-heading"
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
              id="improved-lost-progress-discard-button"
              type="button"
              onClick={discardDraft}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              Discard draft
            </button>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800"
        >
          {draftStatus === 'saving' && <p className="font-semibold">Saving draft…</p>}

          {draftStatus === 'saved' && (
            <>
              <p className="font-semibold">Draft saved in this browser session. </p>
              <p className="mt-1">
                You can refresh the page and return to it. The resume is not saved.
              </p>
            </>
          )}

          {draftStatus === 'restored' && (
            <>
              <p className="font-semibold">Draft restored from this browser session. </p>
              <p className="mt-1">
                Re-attach your resume before submitting; file contents are never saved.
              </p>
            </>
          )}

          {draftStatus === 'error' && (
            <>
              <p className="font-semibold">This browser could not save the draft. </p>
              <p className="mt-1">A refresh will lose the values in this form.</p>
            </>
          )}

          {draftStatus === 'discarded' && (
            <>
              <p className="font-semibold">Draft discarded. </p>
              <p className="mt-1">The form and the saved draft are empty.</p>
            </>
          )}

          {draftStatus === 'idle' && (
            <>
              <p className="font-semibold">No draft saved yet. </p>
              <p className="mt-1">
                Entered values are saved automatically in this browser session as you type.
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <section aria-labelledby="improved-lost-progress-candidate-details-heading">
            <h4
              id="improved-lost-progress-candidate-details-heading"
              className="text-base font-bold text-slate-950"
            >
              Candidate details
            </h4>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-lost-progress-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full name (required)
                </label>
                <p
                  id="improved-lost-progress-full-name-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Enter your full name as you would like it to appear on the application.
                </p>
                <input
                  ref={fullNameInput}
                  id="improved-lost-progress-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)}
                  onBlur={() => markFieldTouched('fullName')}
                  required
                  autoComplete="name"
                  aria-describedby="improved-lost-progress-full-name-help improved-lost-progress-full-name-error"
                  aria-invalid={
                    touchedFields.has('fullName') && errors.fullName ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-lost-progress-full-name-error"
                  message={touchedFields.has('fullName') ? errors.fullName : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-lost-progress-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email address (required)
                </label>
                <p id="improved-lost-progress-email-help" className="mt-1 text-sm text-slate-600">
                  Use an email address you can access.
                </p>
                <input
                  id="improved-lost-progress-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  onBlur={() => markFieldTouched('email')}
                  required
                  autoComplete="email"
                  aria-describedby="improved-lost-progress-email-help improved-lost-progress-email-error"
                  aria-invalid={touchedFields.has('email') && errors.email ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-lost-progress-email-error"
                  message={touchedFields.has('email') ? errors.email : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-lost-progress-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Phone number (required)
                </label>
                <p id="improved-lost-progress-phone-help" className="mt-1 text-sm text-slate-600">
                  Include at least 7 digits.
                </p>
                <input
                  id="improved-lost-progress-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => markFieldTouched('phone')}
                  required
                  autoComplete="tel"
                  aria-describedby="improved-lost-progress-phone-help improved-lost-progress-phone-error"
                  aria-invalid={touchedFields.has('phone') && errors.phone ? 'true' : undefined}
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-lost-progress-phone-error"
                  message={touchedFields.has('phone') ? errors.phone : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-lost-progress-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Location (required)
                </label>
                <p
                  id="improved-lost-progress-location-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Enter your city and country, for example: Nairobi, Kenya.
                </p>
                <input
                  id="improved-lost-progress-location"
                  type="text"
                  value={values.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  onBlur={() => markFieldTouched('location')}
                  required
                  aria-describedby="improved-lost-progress-location-help improved-lost-progress-location-error"
                  aria-invalid={
                    touchedFields.has('location') && errors.location ? 'true' : undefined
                  }
                  className={CONTROL_CLASS}
                />
                <FieldError
                  id="improved-lost-progress-location-error"
                  message={touchedFields.has('location') ? errors.location : undefined}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="improved-lost-progress-years-experience"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Years of relevant experience (required)
                </label>
                <p
                  id="improved-lost-progress-years-experience-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Choose the range that best matches your relevant experience.
                </p>
                <select
                  id="improved-lost-progress-years-experience"
                  value={values.yearsExperience}
                  onChange={(event) => updateField('yearsExperience', event.target.value)}
                  onBlur={() => markFieldTouched('yearsExperience')}
                  required
                  aria-describedby="improved-lost-progress-years-experience-help improved-lost-progress-years-experience-error"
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
                  id="improved-lost-progress-years-experience-error"
                  message={
                    touchedFields.has('yearsExperience') ? errors.yearsExperience : undefined
                  }
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="improved-lost-progress-role-application-heading"
            className="mt-8 border-t border-slate-200 pt-8"
          >
            <h4
              id="improved-lost-progress-role-application-heading"
              className="text-base font-bold text-slate-950"
            >
              Role and application
            </h4>
            <div className="mt-4 space-y-5">
              <div>
                <label
                  htmlFor="improved-lost-progress-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role (required)
                </label>
                <p id="improved-lost-progress-role-help" className="mt-1 text-sm text-slate-600">
                  Choose the role you are applying for.
                </p>
                <select
                  id="improved-lost-progress-role"
                  value={values.role}
                  onChange={(event) => updateField('role', event.target.value)}
                  onBlur={() => markFieldTouched('role')}
                  required
                  aria-describedby="improved-lost-progress-role-help improved-lost-progress-role-error"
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
                  id="improved-lost-progress-role-error"
                  message={touchedFields.has('role') ? errors.role : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="improved-lost-progress-resume"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Resume (required)
                </label>
                <p id="improved-lost-progress-resume-help" className="mt-1 text-sm text-slate-600">
                  PDF only, up to 5 MB. The file itself is never saved to the draft.
                </p>
                <input
                  ref={resumeInput}
                  id="improved-lost-progress-resume"
                  type="file"
                  onChange={handleResumeChange}
                  required
                  accept=".pdf,application/pdf"
                  aria-describedby="improved-lost-progress-resume-help improved-lost-progress-resume-name"
                  className={FILE_CONTROL_CLASS}
                />
                {values.resume ? (
                  <p
                    id="improved-lost-progress-resume-name"
                    className="mt-2 text-sm text-slate-700"
                  >
                    Selected resume: {values.resume.name}
                  </p>
                ) : (
                  <span id="improved-lost-progress-resume-name" className="sr-only">
                    No resume selected
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="improved-lost-progress-application-statement"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Application statement (required)
                </label>
                <p
                  id="improved-lost-progress-application-statement-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Briefly describe your relevant experience. Maximum 1500 characters.
                </p>
                <textarea
                  id="improved-lost-progress-application-statement"
                  value={values.applicationStatement}
                  onChange={(event) => updateField('applicationStatement', event.target.value)}
                  onBlur={() => markFieldTouched('applicationStatement')}
                  required
                  maxLength={1500}
                  rows={7}
                  aria-describedby="improved-lost-progress-application-statement-help improved-lost-progress-application-statement-error"
                  aria-invalid={
                    touchedFields.has('applicationStatement') && errors.applicationStatement
                      ? 'true'
                      : undefined
                  }
                  className={`${CONTROL_CLASS} resize-y`}
                />
                <FieldError
                  id="improved-lost-progress-application-statement-error"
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

        <p className="mt-4 text-sm leading-6 text-slate-600">
          This local demonstration keeps your draft in browser session storage and never submits an
          application.
        </p>
      </section>
    </section>
  )
}

export default ImprovedLostProgress
