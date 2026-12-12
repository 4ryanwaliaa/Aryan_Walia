import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useRouter } from 'next/router';

const Motion = createContext({ enabled: false });

export function useMotionSettings() {
  return useContext(Motion);
}

export function MotionProvider({ children }) {
  const [enabled, setEnabled] = useState(false);
  const { pathname } = useRouter();

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || !window.IntersectionObserver) return;
    // Leave every element readable before hydration and in browsers without this API.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.animate(
          [{ opacity: 0.35, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 620, easing: 'cubic-bezier(.22,.8,.23,1)' }
        );
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('main .section-head, main [data-rise]').forEach((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [enabled, pathname]);

  const value = useMemo(() => ({ enabled }), [enabled]);

  return (
    <Motion.Provider value={value}>
      <MotionConfig reducedMotion={enabled ? 'never' : 'always'}>{children}</MotionConfig>
    </Motion.Provider>
  );
}
