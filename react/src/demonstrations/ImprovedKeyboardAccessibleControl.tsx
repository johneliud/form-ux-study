import { useRef, useState, type ChangeEvent } from 'react'

function ImprovedKeyboardAccessibleControl() {
  const [selectedFileName, setSelectedFileName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFileName(event.target.files?.[0]?.name ?? '')
  }

  function resetDemonstration() {
    if (fileInput.current) {
      fileInput.current.value = ''
    }
    setSelectedFileName('')
    setTimeout(() => fileInput.current?.focus())
  }

  return (
    <section
      id="improved-keyboard-accessible-control"
      aria-labelledby="improved-keyboard-accessible-control-heading"
      className="mt-12 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
          Improved UX demonstration 5
        </p>
        <h2
          id="improved-keyboard-accessible-control-heading"
          className="mt-2 text-2xl font-bold text-slate-950"
        >
          Resume upload works with the keyboard
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          <strong className="font-semibold">What improves:</strong> the click-only upload target is
          replaced by a native labelled file input, so the control is in the tab order, opens the
          file chooser with Enter or Space, shows a visible focus ring, and announces the selected
          file.
        </p>
        <p className="mt-2 leading-7 text-slate-700">
          <strong className="font-semibold">Impact:</strong> keyboard-only and assistive-technology
          users can attach the required resume, so the application stays completable for them.
        </p>
        <a
          href="#keyboard-inaccessible-control"
          className="mt-4 inline-block text-sm font-semibold text-teal-800 underline decoration-teal-700 underline-offset-4 hover:text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
        >
          Compare the poor keyboard-inaccessible upload demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="improved-keyboard-path-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-keyboard-path-heading" className="text-lg font-bold text-slate-950">
            Keyboard path works
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Tab and Shift+Tab reach the upload control in order. With focus on it, press Enter or
            Space to open the file chooser, and the chosen file is announced in the status message
            below.
          </p>
        </section>

        <section
          aria-labelledby="improved-pointer-path-heading"
          className="rounded-xl bg-slate-50 p-5"
        >
          <h3 id="improved-pointer-path-heading" className="text-lg font-bold text-slate-950">
            Mouse and touch still work
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            The native control keeps the familiar click-to-browse behaviour and the platform file
            picker on touch devices, so no interaction path is lost by removing the custom upload
            target.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="improved-keyboard-upload-demo-heading"
        className="mt-8 rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <h3 id="improved-keyboard-upload-demo-heading" className="text-lg font-bold text-slate-950">
          Resume upload
        </h3>

        <div className="mt-4">
          <label
            htmlFor="improved-keyboard-file-input"
            className="block text-sm font-semibold text-slate-800"
          >
            Resume (required)
          </label>
          <p id="improved-keyboard-upload-instructions" className="mt-1 text-sm text-slate-600">
            Choose the fictional PDF resume with the keyboard, mouse, or touch. Press Enter or Space
            to open the file chooser when the control has focus. PDF only, up to 5 MB.
          </p>
          <input
            ref={fileInput}
            id="improved-keyboard-file-input"
            type="file"
            accept=".pdf,application/pdf"
            required
            aria-describedby="improved-keyboard-upload-instructions improved-keyboard-upload-result"
            onChange={handleFileChange}
            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-200 focus:border-teal-700 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          />
        </div>

        <p
          id="improved-keyboard-upload-result"
          role="status"
          aria-live="polite"
          className="mt-3 text-sm text-slate-700"
        >
          {selectedFileName ? `Selected resume: ${selectedFileName}` : 'No resume selected yet.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            id="improved-keyboard-demo-reset-button"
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

export default ImprovedKeyboardAccessibleControl
