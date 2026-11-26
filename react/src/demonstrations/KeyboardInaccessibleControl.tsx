import { useRef, useState, type ChangeEvent } from 'react'

function KeyboardInaccessibleControl() {
  const [selectedFileName, setSelectedFileName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const resetButton = useRef<HTMLButtonElement>(null)

  function openFileChooser() {
    fileInput.current?.click()
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFileName(event.target.files?.[0]?.name ?? '')
  }

  function resetDemonstration() {
    if (fileInput.current) {
      fileInput.current.value = ''
    }
    setSelectedFileName('')
    setTimeout(() => resetButton.current?.focus())
  }

  return (
    <section
      id="keyboard-inaccessible-control"
      aria-labelledby="keyboard-inaccessible-control-heading"
      className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-amber-800 uppercase">
          Poor UX demonstration 5
        </p>
        <h2
          id="keyboard-inaccessible-control-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Resume upload cannot be reached by keyboard
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">UX issue:</strong> the custom upload target responds to
          mouse clicks but is omitted from the keyboard tab order, so keyboard users cannot focus or
          activate it.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> keyboard-only and some
          assistive-technology users cannot attach the required resume, making the application
          impossible to complete for them.
        </p>
        <a
          href="#baseline-application"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Return to the baseline form
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="mouse-upload-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="mouse-upload-heading" className="text-lg font-bold text-slate-950">
            Mouse path works
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Clicking the upload area opens a local file chooser. Selecting the fictional PDF shows
            its name below, so the custom control looks and behaves like a working upload target.
          </p>
        </section>

        <section aria-labelledby="keyboard-upload-heading" className="rounded-xl bg-slate-50 p-5">
          <h3 id="keyboard-upload-heading" className="text-lg font-bold text-slate-950">
            Keyboard path fails
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Start with the return link above, then press Tab. Focus skips the upload area and lands
            on Reset demonstration. The required control cannot be reached through normal keyboard
            navigation.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="keyboard-upload-demo-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <h3 id="keyboard-upload-demo-heading" className="text-lg font-bold text-slate-950">
          Resume upload
        </h3>
        <p id="keyboard-upload-label" className="mt-2 text-sm font-semibold text-slate-800">
          Resume (required)
        </p>
        <p id="keyboard-upload-instructions" className="mt-1 text-sm text-slate-600">
          Click the upload area to choose the fictional PDF resume.
        </p>

        <input
          ref={fileInput}
          id="keyboard-demo-file-input"
          type="file"
          accept=".pdf,application/pdf"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={handleFileChange}
        />

        <div
          id="keyboard-upload-target"
          role="button"
          aria-describedby="keyboard-upload-instructions keyboard-upload-result"
          onClick={openFileChooser}
          className="mt-4 cursor-pointer rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 px-6 py-10 text-center transition hover:border-teal-700 hover:bg-teal-50"
        >
          <span className="block text-base font-semibold text-slate-900">Choose resume</span>
          <span className="mt-1 block text-sm text-slate-600">PDF only, up to 5 MB</span>
        </div>

        <p id="keyboard-upload-result" className="mt-3 text-sm text-slate-700">
          {selectedFileName ? `Selected resume: ${selectedFileName}` : 'No resume selected'}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            ref={resetButton}
            id="keyboard-demo-reset-button"
            type="button"
            onClick={resetDemonstration}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
          >
            Reset demonstration
          </button>
          <p className="text-sm text-slate-600">
            This local upload demonstration is not connected to the application submission.
          </p>
        </div>
      </section>
    </section>
  )
}

export default KeyboardInaccessibleControl
