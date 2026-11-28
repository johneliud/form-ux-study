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
      className="demo-section h-full demo-section--improved"
    >
      <div className="max-w-2xl">
        <p className="demo-eyebrow text-emerald-800">Improved UX demonstration 5</p>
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
        <a href="#keyboard-inaccessible-control" className="demo-link mt-4">
          Compare the poor keyboard-inaccessible upload demonstration
        </a>
      </div>

      <div className="mt-8 grid gap-6 @3xl:grid-cols-2">
        <section aria-labelledby="improved-keyboard-path-heading" className="demo-panel">
          <h3 id="improved-keyboard-path-heading" className="text-lg font-bold text-slate-950">
            Keyboard path works
          </h3>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Tab and Shift+Tab reach the upload control in order. With focus on it, press Enter or
            Space to open the file chooser, and the chosen file is announced in the status message
            below.
          </p>
        </section>

        <section aria-labelledby="improved-pointer-path-heading" className="demo-panel">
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
        className="demo-form-surface mt-8"
      >
        <h3 id="improved-keyboard-upload-demo-heading" className="text-lg font-bold text-slate-950">
          Resume upload
        </h3>

        <div className="mt-4">
          <label htmlFor="improved-keyboard-file-input" className="form-label">
            Resume (required)
          </label>
          <p id="improved-keyboard-upload-instructions" className="form-help">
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
            className="form-file-control mt-2"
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
            className="button-secondary"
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
