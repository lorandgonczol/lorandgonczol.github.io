import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      setEnabled(mq.matches);
      document.documentElement.classList.toggle('custom-cursor-active', mq.matches);
    };
    update();
    mq.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      document.documentElement.classList.remove('custom-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    if (!dot) return;

    const onMove = (e: PointerEvent) => {
      dot.style.opacity = '1';
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const target = e.target as HTMLElement | null;
      const overNav = Boolean(target?.closest('.nav-tile, .cv-close-btn, .menu-item, .lightbox-ctrl'));
      dot.dataset.hover = overNav ? 'true' : 'false';
    };

    const onDown = () => {
      dot.dataset.pressed = 'true';
    };

    const onUp = () => {
      dot.dataset.pressed = 'false';
    };

    const onLeave = () => {
      dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] -mt-[13px] -ml-[13px] h-[26px] w-[26px] rounded-full bg-white/40 opacity-0 shadow-[0_0_0_1px_rgba(255,255,255,0.25),0_4px_12px_rgba(0,0,0,0.25)] backdrop-blur-[0.6px] transition-[width,height,margin,background-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-[hover=true]:-mt-[23px] data-[hover=true]:-ml-[23px] data-[hover=true]:h-[46px] data-[hover=true]:w-[46px] data-[hover=true]:bg-white/20 data-[pressed=true]:-mt-[10px] data-[pressed=true]:-ml-[10px] data-[pressed=true]:h-[20px] data-[pressed=true]:w-[20px] data-[pressed=true]:bg-white/65"
    />
  );
}
