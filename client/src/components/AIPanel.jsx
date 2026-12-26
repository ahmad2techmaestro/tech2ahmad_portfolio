import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Assistant from './Assistant.jsx';
import AIMark from './AIMark.jsx';
import { Icon } from './ui.jsx';

// Docked AI assistant (RAG + LangGraph). Opens from the floating button, the search bar, or any "Ask AI" button.
export default function AIPanel() {
  const [open, setOpen] = useState(false), [auto, setAuto] = useState(null);
  useEffect(() => { const f = (e) => { setOpen(true); if (e.detail) setAuto({ q: e.detail, id: Date.now() }); }; addEventListener('ask-ai', f); return () => removeEventListener('ask-ai', f); }, []);
  useEffect(() => { const k = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (<>
    <AnimatePresence>{open && <motion.div className="ai-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}</AnimatePresence>
    <AnimatePresence>{open && <motion.aside className="ai-panel" role="dialog" aria-label="Ahmad's AI assistant" initial={{ opacity: 0, y: 36, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: .97 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
      <div className="ap-glow" aria-hidden="true" />
      <header className="ap-head"><AIMark size={38} /><div><strong>Ahmad's AI</strong><small><i className="ap-dot" />Online · answers from this portfolio only</small></div>
        <button className="ap-x" onClick={() => setOpen(false)} aria-label="Close assistant"><Icon n="close" size={16} /></button></header>
      <Assistant compact autoAsk={auto} />
    </motion.aside>}</AnimatePresence>
    {!open && <motion.button className="ask-fab" onClick={() => setOpen(true)} aria-label="Open Ahmad's AI assistant" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .6, type: 'spring', stiffness: 260, damping: 22 }} whileTap={{ scale: .96 }}>
      <AIMark size={34} /><span className="af-t"><b>Ahmad's AI</b><small><i />Ask me anything</small></span>
    </motion.button>}
  </>);
}
