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

const DEMONSTRATION_GROUPS = [
  {
    number: 'Demonstration 1',
    title: 'Required role list',
    links: [
      {
        href: '#incomplete-role-dropdown',
        variant: 'poor' as const,
        label: 'Try the incomplete required role list',
      },
      {
        href: '#improved-required-dropdown',
        variant: 'improved' as const,
        label: 'Try the truthful required role list',
      },
    ],
  },
  {
    number: 'Demonstration 2',
    title: 'Name validation',
    links: [
      {
        href: '#restrictive-name-validation',
        variant: 'poor' as const,
        label: 'Try the restrictive name validation',
      },
      {
        href: '#improved-name-validation',
        variant: 'improved' as const,
        label: 'Try the flexible name validation',
      },
    ],
  },
  {
    number: 'Demonstration 3',
    title: 'Submission error',
    links: [
      {
        href: '#generic-submission-error',
        variant: 'poor' as const,
        label: 'Try the generic submission error and lost input',
      },
      {
        href: '#improved-submission-error',
        variant: 'improved' as const,
        label: 'Try the recoverable submission error',
      },
    ],
  },
  {
    number: 'Demonstration 4',
    title: 'Submission status',
    links: [
      {
        href: '#ambiguous-submission-state',
        variant: 'poor' as const,
        label: 'Try the ambiguous submission state',
      },
      {
        href: '#improved-ambiguous-submission-state',
        variant: 'improved' as const,
        label: 'Try the clear submission status',
      },
    ],
  },
  {
    number: 'Demonstration 5',
    title: 'Resume upload',
    links: [
      {
        href: '#keyboard-inaccessible-control',
        variant: 'poor' as const,
        label: 'Try the keyboard-inaccessible resume upload',
      },
      {
        href: '#improved-keyboard-accessible-control',
        variant: 'improved' as const,
        label: 'Try the keyboard-operable resume upload',
      },
    ],
  },
  {
    number: 'Demonstration 6',
    title: 'Application progress',
    links: [
      {
        href: '#lost-progress',
        variant: 'poor' as const,
        label: 'Try the lost application progress',
      },
      {
        href: '#improved-lost-progress',
        variant: 'improved' as const,
        label: 'Try the recoverable application progress',
      },
    ],
  },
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
    <p id={id} className="form-error">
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
      className="min-h-dvh bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mx-auto w-full max-w-screen-2xl space-y-10">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-sm font-semibold tracking-widest text-teal-700 uppercase">
              Alderbrook Labs
            </p>
            <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              Interactive UX study
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Job application
          </h1>
          <p className="text-base leading-7 text-slate-600">
            Apply for a software engineering role at our fictional company. All information entered
            in this study remains in your browser.
          </p>
          <p className="text-sm leading-6 text-slate-500">
            This page holds six form UX demonstrations. Each problem appears twice: once in a
            version that gets in the applicant's way, and once in a version that does not. Nothing
            here reaches a real employer.
          </p>
        </header>

        <nav aria-labelledby="demonstrations-heading" className="surface-card p-6 sm:p-8">
          <div>
            <h2 id="demonstrations-heading" className="text-lg font-bold text-slate-950">
              Demonstrations
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Jump to any demonstration below. Each group pairs the problem with the improved
              version.
            </p>
          </div>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEMONSTRATION_GROUPS.map((group) => (
              <li key={group.number} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  {group.number}
                </p>
                <h3 className="mt-1 text-sm font-bold text-slate-950">{group.title}</h3>
                <ul className="mt-3 space-y-1">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="demo-nav-link">
                        <span className={`demo-nav-badge demo-nav-badge--${link.variant}`}>
                          {link.variant === 'poor' ? 'Poor' : 'Improved'}
                        </span>
                        <span>{link.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>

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
          <section
            id="baseline-form"
            aria-labelledby="baseline-form-heading"
            className="surface-card overflow-hidden"
          >
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-5 sm:px-8">
              <h2 id="baseline-form-heading" className="text-lg font-bold text-slate-950">
                Application form
              </h2>
              <p className="mt-1 text-sm text-slate-600">All fields in this form are required.</p>
            </div>

            <form
              ref={formElement}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-10 px-6 py-6 sm:px-8 sm:py-8"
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
                  <h3 id="candidate-details-heading" className="text-xl font-bold text-slate-950">
                    Candidate details
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    All fields in this section are required.
                  </p>
                </div>

                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label htmlFor="full-name" className="form-label">
                      Full name (required)
                    </label>
                    <p id="full-name-help" className="form-help">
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
                      className="form-control mt-2"
                    />
                    <FieldError
                      id="full-name-error"
                      message={touchedFields.has('fullName') ? errors.fullName : undefined}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="form-label">
                      Email address (required)
                    </label>
                    <p id="email-help" className="form-help">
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
                      className="form-control mt-2"
                    />
                    <FieldError
                      id="email-error"
                      message={touchedFields.has('email') ? errors.email : undefined}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="form-label">
                      Phone number (required)
                    </label>
                    <p id="phone-help" className="form-help">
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
                      className="form-control mt-2"
                    />
                    <FieldError
                      id="phone-error"
                      message={touchedFields.has('phone') ? errors.phone : undefined}
                    />
                  </div>

                  <div>
                    <label htmlFor="location" className="form-label">
                      Location (required)
                    </label>
                    <p id="location-help" className="form-help">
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
                      className="form-control mt-2"
                    />
                    <FieldError
                      id="location-error"
                      message={touchedFields.has('location') ? errors.location : undefined}
                    />
                  </div>

                  <div>
                    <label htmlFor="years-experience" className="form-label">
                      Years of relevant experience (required)
                    </label>
                    <p id="years-experience-help" className="form-help">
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
                      className="form-control mt-2"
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
                  <h3 id="role-application-heading" className="text-xl font-bold text-slate-950">
                    Role and application
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    All fields in this section are required.
                  </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="role" className="form-label">
                      Role (required)
                    </label>
                    <p id="role-help" className="form-help">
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
                      className="form-control mt-2"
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
                    <label htmlFor="resume" className="form-label">
                      Resume (required)
                    </label>
                    <p id="resume-help" className="form-help">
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
                      aria-invalid={
                        touchedFields.has('resume') && errors.resume ? 'true' : undefined
                      }
                      className="form-file-control mt-2"
                    />
                    <FieldError
                      id="resume-error"
                      message={touchedFields.has('resume') ? errors.resume : undefined}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="application-statement" className="form-label">
                      Application statement (required)
                    </label>
                    <p id="application-statement-help" className="form-help">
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
                      className="form-control mt-2 resize-y"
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
                  <h3 id="review-submission-heading" className="text-xl font-bold text-slate-950">
                    Review and submission
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Review your details, then submit the fictional application.
                  </p>
                </div>

                {submissionStatus === 'submitting' && (
                  <p
                    role="status"
                    className="rounded-lg border border-teal-200 bg-teal-50 p-4 font-medium text-teal-900"
                  >
                    Submitting your application…
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submissionStatus === 'submitting'}
                  className="button-primary w-full sm:w-auto"
                >
                  {submissionStatus === 'submitting' ? 'Submitting…' : 'Submit application'}
                </button>
              </section>
            </form>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <IncompleteRequiredDropdown />
          <ImprovedRequiredDropdown />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <RestrictiveNameValidation />
          <ImprovedNameValidation />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <GenericSubmissionError />
          <ImprovedSubmissionError />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <AmbiguousSubmissionState />
          <ImprovedAmbiguousSubmissionState />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <KeyboardInaccessibleControl />
          <ImprovedKeyboardAccessibleControl />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <LostProgress />
          <ImprovedLostProgress />
        </div>
      </div>
    </main>
  )
}

export default App
