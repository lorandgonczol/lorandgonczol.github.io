import { SOCIAL_LINKS } from '../data/cv';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCv: () => void;
  isStacked: boolean;
  onToggleStack: () => void;
  onShuffle: () => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  onOpenCv,
  isStacked,
  onToggleStack,
  onShuffle,
}: MobileMenuProps) {
  return (
    <nav
      id="mobile-menu"
      aria-label="Mobile menu"
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-[70] flex flex-col justify-start gap-1.5 bg-[rgba(8,9,8,0.92)] px-6 pt-[84px] pb-10 backdrop-blur-[4px] backdrop-saturate-150 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] min-[640px]:hidden ${
        isOpen ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenCv();
        }}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[60ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        Curriculum Vitae
      </button>

      <button
        type="button"
        onClick={() => {
          onToggleStack();
          onClose();
        }}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[80ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        {isStacked ? 'Mosaic Grid' : 'Stack by Project'}
      </button>

      <button
        type="button"
        onClick={() => {
          onShuffle();
          onClose();
        }}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[100ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        Randomise Layout
      </button>

      <a
        href={SOCIAL_LINKS.instagram}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[140ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        Instagram
      </a>

      <a
        href={SOCIAL_LINKS.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[180ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        LinkedIn
      </a>

      <a
        href={SOCIAL_LINKS.behance}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className={`menu-item font-archivo py-3.5 text-left text-[24px] font-extrabold tracking-[-0.015em] text-[#f4f4f2] transition-all duration-300 hover:opacity-75 ${
          isOpen ? 'translate-y-0 opacity-100 delay-[220ms]' : '-translate-y-2.5 opacity-0'
        }`}
      >
        Behance
      </a>
    </nav>
  );
}
