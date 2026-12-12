import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const EASE = [0.16, 1, 0.3, 1];

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden="true" className="fixed top-0 inset-x-0 h-[2px] origin-left z-[70] bg-[var(--accent)]" style={{ scaleX }} />;
}

export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    let frame;
    const check = () => {
      const edge = window.innerHeight * 0.36;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const section = atEnd ? sections.at(-1) : sections.findLast((el) => el.getBoundingClientRect().top <= edge);
      setActive(section?.id || ids[0]);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ids]);
  return active;
}
