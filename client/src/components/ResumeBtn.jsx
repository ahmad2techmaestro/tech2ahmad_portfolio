import React, { useState, lazy, Suspense } from 'react';
import { Icon } from './ui.jsx';

const Viewer = lazy(() => import('./ResumeViewer.jsx'));

// Opens the resume in a premium viewer (no download on click). Download lives inside the viewer.
export default function ResumeBtn({ className = 'btn', icon = false }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`${className} rsbtn`} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={icon ? 'Open resume' : undefined} title="Open resume">
        <Icon n="eye" size={icon ? 18 : 14} />
        {!icon && <span>Resume</span>}
      </button>
      {open && <Suspense fallback={null}><Viewer onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
