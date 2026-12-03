import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';
import { soundManager } from '@/lib/sounds';
import { useSwipeGesture } from '@/hooks/useSwipeGesture';
import { useTranslation } from '@/lib/i18n';
import { fill } from '@/lib/format';
import { IntroScreen } from './IntroScreen';
import { ShareStudio } from './share/ShareStudio';
import { slidesFor } from './slides';
import { BrandMark, ChevronLeftIcon, ChevronRightIcon, CloseIcon, IconButton, OrbitRings, ProgressSegments, ShareIcon, SoundOffIcon, SoundOnIcon } from './primitives';

interface ThrowbackViewerProps {
  data: ThrowbackData;
  stats: ThrowbackStats;
  /** Aircraft type picked in the holding-screen game, or null. */
  guess: string | null;
  /** Leave the replay and go back to the landing page. */
  onReset: () => void;
}

type Phase = 'intro' | 'slides' | 'share';

/**
 * The replay: intro, then the slides, with the share studio one tap away.
 * This component owns the chrome (progress, header, navigation) so slides only render content.
 */
export function ThrowbackViewer({ data, stats, guess, onReset }: ThrowbackViewerProps) {
  const { t } = useTranslation();
  const slides = useMemo(() => slidesFor(stats), [stats]);
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(() => soundManager.getMuted());

  const current = slides[index];
  const following = slides[index + 1];
  const isLast = index === slides.length - 1;

  const goTo = useCallback(
    (next: number) => {
      if (next < 0 || next >= slides.length || next === index) return;
      soundManager.playWhoosh();
      setIndex(next);
    },
    [index, slides.length],
  );
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  // A slide can take the next "next" for a step of its own (see SlideProps.setNextStep).
  const nextStep = useRef<(() => void) | null>(null);
  const setNextStep = useCallback((step: (() => void) | null) => {
    nextStep.current = step;
  }, []);
  const next = useCallback(() => {
    const step = nextStep.current;

    if (step) {
      nextStep.current = null;
      step();
      return;
    }

    goTo(index + 1);
  }, [goTo, index]);

  const toggleMute = () => {
    soundManager.setMuted(!muted);
    setMuted(!muted);
  };

  // Music plays for the whole replay; the ambient layer follows the slide.
  useEffect(() => {
    if (phase === 'intro') return;
    soundManager.startBackgroundMusic();
    return () => soundManager.stopBackgroundMusic();
  }, [phase === 'intro']); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'slides') return;
    soundManager.startAmbient(current.ambient);
    return () => soundManager.stopAmbient();
  }, [phase, current.ambient]);

  if (phase === 'intro') {
    return <IntroScreen cid={data.cid} year={data.year} slideCount={slides.length} onStart={() => setPhase('slides')} />;
  }

  if (phase === 'share') {
    return <ShareStudio data={data} stats={stats} onBack={() => setPhase('slides')} />;
  }

  const Slide = current.component;
  const position = fill(t.common.slideOf, { current: String(index + 1).padStart(2, '0'), total: String(slides.length).padStart(2, '0') });
  const upNext = following ? fill(t.common.next, { slide: t.common.slideNext[following.id] }) : t.common.lastSlide;
  const soundLabel = muted ? t.common.unmute : t.common.mute;
  const SoundIcon = muted ? SoundOffIcon : SoundOnIcon;

  return (
    <div className="tb-screen lg:tb-screen-wide relative flex h-dvh flex-col overflow-hidden">
      <OrbitRings size={900} className="-left-[420px] -top-[360px] hidden lg:block" />
      <SlideControls onPrevious={previous} onNext={next} />

      <div className="relative mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col gap-3.5 px-[18px] pb-[18px] pt-3.5 lg:max-w-none lg:gap-8 lg:px-8 lg:pb-8 lg:pt-6">
        {/* Phone: story-style progress and a compact header. */}
        <ProgressSegments total={slides.length} current={index} className="lg:hidden" />
        <header className="flex h-11 shrink-0 items-center gap-2.5 lg:hidden">
          <BrandMark className="h-[26px]" />
          <span className="tb-eyebrow flex-1 tracking-[.12em] text-tb-muted">{t.common.slideTitles[current.id]}</span>
          <IconButton label={soundLabel} onClick={toggleMute}>
            <SoundIcon />
          </IconButton>
          <IconButton label={t.common.share} onClick={() => setPhase('share')}>
            <ShareIcon />
          </IconButton>
        </header>

        {/* Wide screens: one glass bar with the progress inside. */}
        <header className="tb-glass mx-auto hidden w-full max-w-[1280px] shrink-0 flex-wrap items-center gap-5 rounded-full py-2 pl-[18px] pr-2.5 lg:flex">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7" />
            <span className="text-[13px] font-extrabold uppercase tracking-[.14em]">
              {t.common.brand} {data.year}
            </span>
          </div>
          <ProgressSegments total={slides.length} current={index} className="flex-[1_1_280px] gap-1.5 [&>span]:h-[5px]" />
          <span className="font-mono text-[13px] font-semibold text-tb-muted">{fill(t.common.cid, { cid: data.cid })}</span>
          <div className="flex gap-1">
            <IconButton label={soundLabel} onClick={toggleMute}>
              <SoundIcon />
            </IconButton>
            <IconButton label={t.common.share} onClick={() => setPhase('share')}>
              <ShareIcon />
            </IconButton>
            <IconButton label={t.common.close} onClick={onReset}>
              <CloseIcon />
            </IconButton>
          </div>
        </header>

        <main key={current.id} className="mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none]">
          {/* Phones: the slide fills the height, so it can pin things to the bottom.
              Wide screens: auto margins centre a short slide and let a tall one scroll
              from its top (justify-center would push the top out of reach). */}
          <div className="max-lg:flex max-lg:grow max-lg:flex-col lg:my-auto">
            <p className="tb-eyebrow mb-4 hidden text-tb-mint lg:block">
              {index + 1} · {t.common.slideTitles[current.id]}
            </p>
            <Slide data={data} stats={stats} guess={guess} onShare={() => setPhase('share')} onReplay={() => setIndex(0)} onReset={onReset} setNextStep={setNextStep} />
          </div>
        </main>

        <nav aria-label={t.common.slideNavigation} className="flex shrink-0 items-center gap-3 lg:tb-glass lg:gap-[18px] lg:self-center lg:rounded-full lg:p-2">
          <IconButton variant="glass" label={t.common.previousSlide} onClick={previous} disabled={index === 0}>
            <ChevronLeftIcon size={22} />
          </IconButton>
          <div className="flex flex-1 flex-col items-center lg:min-w-[200px]">
            <span className="font-mono text-[13px] font-bold lg:text-sm">
              {position}
              <span className="hidden lg:inline"> · {upNext}</span>
            </span>
            <span className="text-xs font-medium text-tb-subtle lg:hidden">{upNext}</span>
            <span className="hidden text-xs font-medium text-tb-subtle lg:inline">{t.common.keyboardHint}</span>
          </div>
          <IconButton variant="accent" label={t.common.nextSlide} onClick={next} disabled={isLast}>
            <ChevronRightIcon size={22} />
          </IconButton>
        </nav>
      </div>
    </div>
  );
}

/** Keyboard and swipe navigation, mounted only while the slides are on screen. */
function SlideControls({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }) {
  useSwipeGesture({ onSwipeLeft: onNext, onSwipeRight: onPrevious, threshold: 50 });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      // Arrows keep their meaning inside fields and tabs; space still presses a focused button.
      if (target?.closest('input, textarea, select, [role="tab"], [role="slider"]')) return;
      if (event.key === ' ' && target?.closest('button, a')) return;

      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        onNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onPrevious, onNext]);

  return null;
}
