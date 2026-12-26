import React from 'react';

// Ahmad's AI identity: a dark core with a four-point spark, ringed by a slow conic gradient (same hues as the SR logo).
export default function AIMark({ size = 44, live = true }) {
  return (
    <span className={`aim ${live ? 'live' : ''}`} style={{ '--s': size + 'px' }} aria-hidden="true">
      <span className="aim-ring" />
      <span className="aim-core">
        <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 2.5c.7 4.6 2.9 6.8 9.5 9.5-6.6 2.7-8.8 4.9-9.5 9.5-.7-4.6-2.9-6.8-9.5-9.5C9.1 9.3 11.3 7.1 12 2.5z" fill="#fff" /></svg>
      </span>
    </span>
  );
}
