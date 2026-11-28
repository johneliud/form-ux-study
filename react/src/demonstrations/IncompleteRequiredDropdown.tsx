import { useRef, useState, type FormEvent } from 'react'

const OUTDATED_ROLE_OPTIONS = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full-Stack Engineer',
  'Mobile Engineer',
  'Platform Engineer',
  'Data Engineer',
]

function IncompleteRequiredDropdown() {
  const [role, setRole] = useState('')
  const [roleTouched, setRoleTouched] = useState(false)
  const [submittedRole, setSubmittedRole] = useState('')
  const roleSelect = useRef<HTMLSelectElement>(null)
  const showRoleError = roleTouched && !role

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!role) {
      setRoleTouched(true)
      setSubmittedRole('')
      setTimeout(() => roleSelect.current?.focus())
      return
    }

    setSubmittedRole(role)
  }

  function handleRoleChange(value: string) {
    setRole(value)
    setSubmittedRole('')
  }

  return (
    <section
      id="incomplete-role-dropdown"
      aria-labelledby="incomplete-role-dropdown-heading"
      className="demo-section h-full border-slate-300"
    >
      <div className="max-w-2xl">
        <p className="demo-eyebrow text-amber-800">Poor UX demonstration 1</p>
        <h2
          id="incomplete-role-dropdown-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Required role list has no correct answer
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the available role list is outdated
          and omits the role this applicant is applying for.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> Amara O'Brien-Nakamura is a Senior
          Frontend Engineer, but that answer cannot be selected. Leaving the field blank blocks
          submission, while choosing another role allows an inaccurate application to continue.
        </p>
        <a href="#baseline-application" className="demo-link mt-4">
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 @3xl:grid-cols-2">
        <section aria-labelledby="candidate-context-heading" className="demo-panel">
          <h3 id="candidate-context-heading" className="text-lg font-bold text-slate-950">
            Candidate context
          </h3>
          <dl className="mt-4 grid gap-x-4 gap-y-3 text-sm @xl:grid-cols-[auto_1fr]">
            <dt className="font-semibold text-slate-700">Full name</dt>
            <dd className="text-slate-900">Amara O'Brien-Nakamura</dd>
            <dt className="font-semibold text-slate-700">Email</dt>
            <dd className="text-slate-900">amara.obrien@example.test</dd>
            <dt className="font-semibold text-slate-700">Phone</dt>
            <dd className="text-slate-900">+44 7700 900123</dd>
            <dt className="font-semibold text-slate-700">Location</dt>
            <dd className="text-slate-900">Nairobi, Kenya</dd>
            <dt className="font-semibold text-slate-700">Experience</dt>
            <dd className="text-slate-900">7-9 years</dd>
            <dt className="font-semibold text-slate-700">Target role</dt>
            <dd className="font-semibold text-slate-950">Senior Frontend Engineer</dd>
            <dt className="font-semibold text-slate-700">Resume</dt>
            <dd className="text-slate-900">amara-obrien-nakamura-resume.pdf</dd>
          </dl>
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="text-sm font-semibold text-slate-700">Application statement</p>
            <p className="mt-2 text-sm leading-6 text-slate-900">
              I build accessible web interfaces with Angular and React, and I led the frontend
              rework that turned our inconsistent design system into a documented one. I would like
              to bring that experience to the frontend platform team at Alderbrook Labs.
            </p>
          </div>
        </section>

        <section aria-labelledby="role-attempt-heading" className="demo-panel">
          <h3 id="role-attempt-heading" className="text-lg font-bold text-slate-950">
            Role selection
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Try the required field exactly as an applicant would.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-5">
              <label htmlFor="demonstration-role" className="form-label">
                Role (required)
              </label>
              <p id="demonstration-role-help" className="form-help">
                Choose the role you are applying for.
              </p>
              <select
                id="demonstration-role"
                ref={roleSelect}
                value={role}
                onChange={(event) => handleRoleChange(event.target.value)}
                required
                aria-describedby="demonstration-role-help demonstration-role-error"
                aria-invalid={showRoleError ? 'true' : undefined}
                className="form-control mt-2"
              >
                <option value="" disabled>
                  Select a role
                </option>
                {OUTDATED_ROLE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {showRoleError && (
                <p id="demonstration-role-error" className="form-error">
                  Select the role.
                </p>
              )}
            </div>

            <button type="submit" className="button-primary mt-6 w-full sm:w-auto">
              Submit application
            </button>
          </form>

          {submittedRole && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
            >
              The form accepts “{submittedRole}” and would continue. The application is now
              inaccurate because Senior Frontend Engineer was unavailable.
            </p>
          )}
        </section>
      </div>
    </section>
  )
}

export default IncompleteRequiredDropdown
