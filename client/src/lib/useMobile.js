import { useState, useEffect } from 'react';

// True on phones (<= 700px). Desktop and tablet layouts never see the mobile-only components.
export default function useMobile(q = '(max-width: 700px)') {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q), f = () => setM(mq.matches); f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, [q]);
  return m;
}
