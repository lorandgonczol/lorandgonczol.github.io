import { X } from 'lucide-react';
import { CV_DATA, SOCIAL_LINKS } from '../data/cv';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  if (!isOpen) return null;

  return (
    <div
      id="cv-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum Vitae"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(8,9,8,0.88)] p-4 backdrop-blur-[2px]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close CV"
        className="cv-close-btn fixed top-[18px] right-[18px] z-[110] flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] transition-colors duration-200 hover:bg-[#141614] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.55)] focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="cv-scroll grid max-h-[90vh] w-full max-w-[1120px] grid-cols-12 gap-[6px] overflow-y-auto">
        {/* Left Column */}
        <div className="col-span-12 flex flex-col gap-[6px] min-[740px]:col-span-6">
          {/* Current Role */}
          <section className="flex flex-1 flex-col justify-between rounded-[14px] bg-[#b8e8eb] p-6 text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.06em] uppercase tabular-nums opacity-75">
                {CV_DATA.currentRole.kicker}
              </p>
              <h2 className="font-archivo-wide mt-3 mb-2 text-[clamp(28px,3.6vw,42px)] leading-none tracking-[-0.03em] text-balance">
                {CV_DATA.currentRole.title}
              </h2>
              <p className="text-[15px] font-bold opacity-90">{CV_DATA.currentRole.subtitle}</p>
            </div>
            <p className="mt-4 text-[13.5px] leading-[1.48]">{CV_DATA.currentRole.body}</p>
          </section>

          {/* Experience Pair */}
          <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-2">
            {CV_DATA.experience.map((exp) => (
              <section
                key={exp.title}
                className="flex flex-col justify-between rounded-[14px] bg-white p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]"
              >
                <div>
                  <p className="text-[11px] font-bold tracking-[0.05em] uppercase tabular-nums opacity-65">
                    {exp.kicker}
                  </p>
                  <h3 className="font-archivo-mid mt-2 text-[21px] leading-[1.1] tracking-[-0.02em]">
                    {exp.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-[1.4] opacity-78">{exp.subtitle}</p>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.45]">{exp.body}</p>
              </section>
            ))}
          </div>

          {/* Software */}
          <section className="flex flex-col justify-between rounded-[14px] bg-white p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
            <h3 className="font-archivo-mid text-[21px] leading-[1.1] tracking-[-0.02em]">
              CAD &amp; Software
            </h3>
            <p className="mt-2.5 text-[13.5px] leading-[1.5]">
              {CV_DATA.software.join(' · ')}
            </p>
          </section>
        </div>

        {/* Right Column */}
        <div className="col-span-12 flex flex-col gap-[6px] min-[740px]:col-span-6">
          {/* Bartlett Hero */}
          <section className="flex flex-1 flex-col justify-between rounded-[14px] bg-black p-6 text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.06em] uppercase tabular-nums text-[#f4f4f2]/70">
                {CV_DATA.educationHero.kicker}
              </p>
              <h2 className="font-archivo-wide mt-3 mb-2 text-[clamp(28px,3.6vw,42px)] leading-none tracking-[-0.03em] text-balance">
                {CV_DATA.educationHero.title}
              </h2>
              <p className="text-[15px] font-bold opacity-90">{CV_DATA.educationHero.subtitle}</p>
            </div>
            <div className="mt-4 space-y-1 text-[13.5px] leading-[1.48] tabular-nums">
              {CV_DATA.educationHero.years.map((yr) => (
                <p key={yr.label}>
                  <strong className="font-bold text-white">{yr.label}:</strong> {yr.detail}
                </p>
              ))}
            </div>
          </section>

          {/* Undergrad & Award */}
          <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-[1.15fr_0.85fr]">
            <section className="flex flex-col justify-between rounded-[14px] bg-white p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
              <div>
                <p className="text-[11px] font-bold tracking-[0.05em] uppercase tabular-nums opacity-65">
                  {CV_DATA.undergrad.kicker}
                </p>
                <h3 className="font-archivo-mid mt-2 text-[21px] leading-[1.1] tracking-[-0.02em]">
                  {CV_DATA.undergrad.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.4] opacity-78">
                  {CV_DATA.undergrad.subtitle}
                </p>
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.45] tabular-nums">
                {CV_DATA.undergrad.body}
              </p>
            </section>

            <section className="flex flex-col justify-between rounded-[14px] bg-[#b4f88b] p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
              <div>
                <p className="text-[11px] font-bold tracking-[0.05em] uppercase tabular-nums opacity-70">
                  {CV_DATA.award.kicker}
                </p>
                <h3 className="font-archivo-mid mt-2 text-[21px] leading-[1.1] tracking-[-0.02em]">
                  {CV_DATA.award.title}
                </h3>
              </div>
              <p className="mt-3 text-[12.5px] leading-[1.4] opacity-80">{CV_DATA.award.subtitle}</p>
            </section>
          </div>

          {/* Erasmus & Languages */}
          <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-2">
            <section className="flex flex-col justify-between rounded-[14px] bg-[#dcd6f7] p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
              <div>
                <p className="text-[11px] font-bold tracking-[0.05em] uppercase tabular-nums opacity-70">
                  {CV_DATA.erasmus.kicker}
                </p>
                <h3 className="font-archivo-mid mt-2 text-[21px] leading-[1.1] tracking-[-0.02em]">
                  {CV_DATA.erasmus.title}
                </h3>
              </div>
              <p className="mt-3 text-[12.5px] leading-[1.4] opacity-80">{CV_DATA.erasmus.subtitle}</p>
            </section>

            <section className="flex flex-col justify-between rounded-[14px] bg-white p-[18px_20px] text-[#080908] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
              <div>
                <h3 className="font-archivo-mid text-[21px] leading-[1.1] tracking-[-0.02em]">
                  {CV_DATA.languages.title}
                </h3>
                <p className="mt-2 text-[12.5px] leading-[1.45] opacity-85">
                  {CV_DATA.languages.languages.map((lang, idx) => (
                    <span key={lang.name}>
                      <strong>{lang.name}</strong> ({lang.level})
                      {idx < CV_DATA.languages.languages.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </p>
              </div>
              <div className="mt-3 space-y-1.5 text-[12.5px] leading-[1.4] tabular-nums opacity-80">
                <p>{CV_DATA.languages.school}</p>
                <p className="pt-1 text-[11.5px] font-semibold">
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/30 underline-offset-2 hover:decoration-black"
                  >
                    LinkedIn
                  </a>
                  {' · '}
                  <a
                    href={SOCIAL_LINKS.behance}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/30 underline-offset-2 hover:decoration-black"
                  >
                    Behance
                  </a>
                  {' · '}
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-black/30 underline-offset-2 hover:decoration-black"
                  >
                    Instagram
                  </a>
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
