import { useRef, useState, type FormEvent } from 'react'

const OTHER_ROLE = 'Other / not listed'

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
  OTHER_ROLE,
]

function ImprovedRequiredDropdown() {
  const [role, setRole] = useState('')
  const [alternativeRole, setAlternativeRole] = useState('')
  const [roleTouched, setRoleTouched] = useState(false)
  const [alternativeRoleTouched, setAlternativeRoleTouched] = useState(false)
  const [submittedAnswer, setSubmittedAnswer] = useState('')
  const roleSelect = useRef<HTMLSelectElement>(null)
  const alternativeRoleInput = useRef<HTMLInputElement>(null)
  const showRoleError = roleTouched && !role
  const showAlternativeRoleError =
    alternativeRoleTouched && role === OTHER_ROLE && alternativeRole.trim().length === 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!role) {
      setRoleTouched(true)
      setSubmittedAnswer('')
      setTimeout(() => roleSelect.current?.focus())
      return
    }

    if (role === OTHER_ROLE && alternativeRole.trim().length === 0) {
      setAlternativeRoleTouched(true)
      setSubmittedAnswer('')
      setTimeout(() => alternativeRoleInput.current?.focus())
      return
    }

    setSubmittedAnswer(role === OTHER_ROLE ? alternativeRole.trim() : role)
  }

  function handleRoleChange(value: string) {
    setRole(value)
    setSubmittedAnswer('')
  }

  return (
    <section
      id="improved-required-dropdown"
      aria-labelledby="improved-required-dropdown-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 1
        </p>
        <h2
          id="improved-required-dropdown-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Every role is available, with a truthful fallback
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> the role list includes every
          open role, including Senior Frontend Engineer, and offers an “Other / not listed” path
          when the list still does not fit.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> the applicant can answer accurately
          instead of leaving the field blank or choosing a misleading role, so the application can
          continue without compromising the candidate’s information.
        </p>
        <a
          href="#incomplete-role-dropdown"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor dropdown demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-candidate-context-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-candidate-context-heading" className="text-lg font-bold text-slate-950">
            Candidate context
          </h3>
          <dl className="mt-4 grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[auto_1fr]">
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
            <dd className="text-slate-950">Senior Frontend Engineer</dd>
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

        <section
          aria-labelledby="improved-role-attempt-heading"
          className="rounded-xl border border-slate-200 p-5"
        >
          <h3 id="improved-role-attempt-heading" className="text-lg font-bold text-slate-950">
            Role selection
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Try the required field exactly as an applicant would.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-5">
              <label
                htmlFor="improved-demonstration-role"
                className="block text-sm font-semibold text-slate-800"
              >
                Role (required)
              </label>
              <p id="improved-demonstration-role-help" className="mt-1 text-sm text-slate-600">
                Choose the role you are applying for.
              </p>
              <select
                id="improved-demonstration-role"
                ref={roleSelect}
                value={role}
                onChange={(event) => handleRoleChange(event.target.value)}
                required
                aria-describedby="improved-demonstration-role-help improved-demonstration-role-error"
                aria-invalid={showRoleError ? 'true' : undefined}
                className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700 aria-[invalid=true]:ring-red-700/20"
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
              {showRoleError && (
                <p
                  id="improved-demonstration-role-error"
                  className="mt-2 text-sm font-medium text-red-800"
                >
                  Select the role.
                </p>
              )}
            </div>

            {role === OTHER_ROLE && (
              <div className="mt-5">
                <label
                  htmlFor="improved-demonstration-alternative-role"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Role not listed (required)
                </label>
                <p
                  id="improved-demonstration-alternative-role-help"
                  className="mt-1 text-sm text-slate-600"
                >
                  Enter the role you are applying for.
                </p>
                <input
                  id="improved-demonstration-alternative-role"
                  ref={alternativeRoleInput}
                  type="text"
                  value={alternativeRole}
                  onChange={(event) => setAlternativeRole(event.target.value)}
                  onBlur={() => setAlternativeRoleTouched(true)}
                  required
                  aria-describedby="improved-demonstration-alternative-role-help improved-demonstration-alternative-role-error"
                  aria-invalid={showAlternativeRoleError ? 'true' : undefined}
                  className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30 aria-[invalid=true]:border-red-700 aria-[invalid=true]:ring-red-700/20"
                />
                {showAlternativeRoleError && (
                  <p
                    id="improved-demonstration-alternative-role-error"
                    className="mt-2 text-sm font-medium text-red-800"
                  >
                    Enter the role you are applying for.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              className="mt-6 w-full rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:ring-offset-2 sm:w-auto"
            >
              Submit application
            </button>
          </form>

          {submittedAnswer && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950"
            >
              The form accepts “{submittedAnswer}” and can continue with an accurate application.
            </p>
          )}
        </section>
      </div>
    </section>
  )
}

export default ImprovedRequiredDropdown
