import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 2400; // 2.4 seconds load visualizer

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      
      setProgress(Math.floor(pct));

      if (pct >= 100) {
        clearInterval(timer);
        setIsDone(true);
        // Wait 400ms for entrance transition delay, then flag complete
        setTimeout(() => {
          onComplete();
        }, 500);
      }
    }, 20);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ 
            y: '-100%',
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } 
          }}
          className="fixed inset-0 w-full h-full bg-[#0A0A0A] flex flex-col items-center justify-between py-16 px-6 z-[9999] overflow-hidden"
        >
          {/* Top tagline */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#A3A3A3] text-center"
          >
            ANSHA ASHRAF &bull; LUXURY DIGITAL EXPERIENCE
          </motion.div>

          {/* Core Logo Anim */}
          <div className="flex flex-col items-center gap-6">
            <div className="relative overflow-hidden w-24 h-24 flex items-center justify-center">
              <motion.span 
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="font-heading text-6xl font-black text-[#5B8CFF] select-none tracking-tighter"
              >
                AA
              </motion.span>
            </div>
            
            {/* Minimal loader line */}
            <div className="w-[180px] h-[1px] bg-white/10 rounded-full overflow-hidden relative">
              <motion.div 
                style={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-[#5B8CFF] to-[#A85BFF]"
              />
            </div>
          </div>

          {/* Bottom stats and percentage */}
          <div className="flex flex-col items-center gap-3">
            <motion.div 
              style={{ opacity: 0.9 }}
              className="font-heading text-5xl md:text-6xl font-bold text-white tracking-tighter"
            >
              {progress}<span className="text-[#5B8CFF] text-2xl">%</span>
            </motion.div>
            <motion.span 
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-[9px] tracking-widest text-[#A3A3A3] uppercase"
            >
              Loading 3D Environment...
            </motion.span>
          </div>

          {/* Background ambient glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#5B8CFF]/5 rounded-full blur-[80px] -z-10" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
