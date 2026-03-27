import React, { useEffect, useState, useCallback, useRef } from 'react';
import introData from '../data/intro.json';

import Background from "../Scene1/Background.png";
import Mountain from "../Scene1/Background_Mountain.png";
import LeftCave from "../Scene1/Left_Cave.png";
import RightCave from "../Scene1/Right_Cave.png";
import TopCave from "../Scene1/Top_Cave.png";

/* ─────────────────────────────────────────────────────────────
   Parallax depth constants
   Each layer moves at a different speed relative to
   mouse position and scroll, creating genuine 3-D depth.
   Background  → subtle movement (far away)
   Content     → medium movement (mid-ground)
   Cave walls  → strong movement (foreground)
───────────────────────────────────────────────────────────── */

const MOUSE_BG   = 22;   // px max shift for background
const MOUSE_MT   = 14;   // px max shift for mountains
const MOUSE_CARD =  8;   // px max shift for card
const MOUSE_CAVE = 36;   // px max shift for cave walls (closest)
const MOUSE_TOP  = 28;   // px max shift for top arch

const SCROLL_BG  = 0.38; // scroll multiplier – background lags most
const SCROLL_MT  = 0.22; // scroll multiplier – mountains lag less
const SCROLL_CTN = 0.12; // scroll multiplier – content rises slowest

/* ─────────────────────────────────────────────────────────────
   SocialIcon — minimal text link list
───────────────────────────────────────────────────────────── */
interface Social { platform: string; url: string; }

const SocialLink: React.FC<Social> = ({ platform, url }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    className="
      text-white/30 hover:text-white/80
      transition-colors duration-200
      text-[10px] font-medium tracking-[0.18em] uppercase
    "
  >
    {platform}
  </a>
);

/* ─────────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────────── */
const HeaderParallax: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);
  const [mouse,  setMouse]  = useState({ x: 0, y: 0 }); // –0.5 … +0.5
  const sectionRef = useRef<HTMLElement>(null);

  /* ── scroll listener ── */
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── mouse tracker (normalised –0.5 → +0.5) ── */
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setMouse({
      x: (e.clientX - left) / width  - 0.5,
      y: (e.clientY - top)  / height - 0.5,
    });
  }, []);

  const onMouseLeave = useCallback(() => setMouse({ x: 0, y: 0 }), []);

  /* ── derived values ── */
  const vh             = typeof window !== 'undefined' ? window.innerHeight : 800;
  const scrollProgress = Math.min(scrollY / vh, 1);
  // content fades to zero by the time user has scrolled ~45% of vh
  const contentFade    = Math.max(0, 1 - scrollProgress * 2.4);

  const mx = mouse.x;
  const my = mouse.y;

  /* ── layer transform helpers ── */
  const bgTransform = `
    scale(1.13)
    translateY(${scrollY * SCROLL_BG}px)
    translate(${mx * -MOUSE_BG}px, ${my * -MOUSE_BG * 0.6}px)
  `;
  const mtTransform = `
    translateY(${scrollY * SCROLL_MT}px)
    translate(${mx * -MOUSE_MT}px, ${my * -MOUSE_MT * 0.55}px)
  `;
  const ctnTransform = `translateY(${scrollY * SCROLL_CTN}px)`;
  const lcTransform  = `translate(${mx * MOUSE_CAVE}px,  ${my * MOUSE_CAVE * 0.5}px)`;
  const rcTransform  = `translate(${mx * -MOUSE_CAVE}px, ${my * MOUSE_CAVE * 0.5}px)`;
  const tcTransform  = `translate(${mx * MOUSE_TOP * 0.5}px, ${my * MOUSE_TOP}px)`;

  return (
    <section
      ref={sectionRef}
      className="relative h-screen overflow-hidden bg-slate-950"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >

      {/* ════════════════════════════════════════════════════
          L1  ·  Background sky  (farthest, slowest)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute inset-0"
        style={{ transform: bgTransform, willChange: 'transform' }}
      >
        <img
          src={Background}
          alt=""
          className="w-full h-full object-cover"
          draggable="false"
        />
      </div>





      {/* ════════════════════════════════════════════════════
          L2  ·  Mountain range  (mid-far)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ transform: mtTransform, willChange: 'transform' }}
      >
        <img
          src={Mountain}
          alt=""
          className="w-full object-contain object-bottom"
          draggable="false"
        />
      </div>





      {/* ════════════════════════════════════════════════════
          L3  ·  Ghost name  (atmospheric typographic layer)
               Renders at 6% opacity — felt, not read
      ════════════════════════════════════════════════════ */}
      {/* <div
        className="
          absolute inset-0 z-[2]
          flex flex-col items-center justify-center
          pointer-events-none select-none
        "
        style={{
          transform: `translateY(${scrollY * 0.18}px)`,
          opacity:   contentFade * 0.065,
        }}
      >
        {introData.name.split(' ').map((word, i) => (
          <span
            key={i}
            className="block font-black text-white leading-[0.86] tracking-tighter"
            style={{ fontSize: 'clamp(5rem, 20vw, 24rem)' }}
          >
            {word}
          </span>
        ))}
      </div> */}





      {/* ════════════════════════════════════════════════════
          L4  ·  Portfolio card  (avatar + name + CTA)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute inset-0 z-[3] flex items-center justify-center"
        style={{
          transform:     ctnTransform,
          opacity:       contentFade,
          pointerEvents: contentFade > 0.08 ? 'auto' : 'none',
          transition:    'opacity 0.06s linear',
        }}
      >
        <div className="text-center text-white px-6 max-w-lg w-full">

          {/* ── Avatar ── */}
          <div
            className="relative inline-block mb-[1.4rem]"
            style={{
              transform:  `translate(${mx * -MOUSE_CARD * 1.25}px, ${my * -MOUSE_CARD * 0.75}px)`,
              transition: 'transform 0.14s ease-out',
            }}
          >
            {/* ring glow pulse — purely CSS, no JS */}
            <span className="
              absolute inset-0 rounded-full
              ring-1 ring-white/5
              animate-ping
              [animation-duration:3s]
            " />
            <div className="
              relative
              w-28 h-28 md:w-[8.5rem] md:h-[8.5rem]
              rounded-full overflow-hidden
              ring-[1.5px] ring-white/20 mx-auto
            ">
              <img
                src={introData.avatar}
                alt={introData.name}
                className="w-full h-full object-cover"
                draggable="false"
              />
            </div>

            {/* Open-to-work badge */}
            {introData.openForWork && (
              <span className="
                absolute -bottom-2 left-1/2 -translate-x-1/2
                flex items-center gap-1.5
                bg-emerald-500 text-white
                text-[10px] font-bold tracking-wide
                px-3 py-[3px] rounded-full whitespace-nowrap
              ">
                <span className="w-[5px] h-[5px] rounded-full bg-white animate-pulse block" />
                Open to Work
              </span>
            )}
          </div>

          {/* ── Name ── */}
          <h1
            className="font-bold leading-tight text-white mb-1.5"
            style={{
              fontSize:   'clamp(1.8rem, 4.8vw, 3.4rem)',
              letterSpacing: '-0.025em',
              transform:  `translate(${mx * -MOUSE_CARD}px, ${my * -MOUSE_CARD * 0.6}px)`,
              transition: 'transform 0.14s ease-out',
            }}
          >
            {introData.name}
          </h1>

          {/* ── Title ── */}
          <p
            className="text-white/48 font-medium mb-3"
            style={{
              fontSize:   'clamp(0.82rem, 1.75vw, 1.05rem)',
              transform:  `translate(${mx * -MOUSE_CARD * 0.7}px, ${my * -MOUSE_CARD * 0.4}px)`,
              transition: 'transform 0.14s ease-out',
            }}
          >
            {introData.title}
          </p>

          {/* ── Availability chip ── */}
          <div className="flex justify-center mb-6">
            <span className="
              text-[10px] text-white/25
              border border-white/10
              px-4 py-[3px] rounded-full
              backdrop-blur-sm tracking-[0.18em] uppercase
            ">
              {introData.availableFor}
            </span>
          </div>

          {/* ── CTA buttons ── */}
          <div
            className="flex items-center justify-center gap-3 flex-wrap mb-6"
            style={{
              transform:  `translate(${mx * -MOUSE_CARD * 0.4}px, ${my * -MOUSE_CARD * 0.25}px)`,
              transition: 'transform 0.14s ease-out',
            }}
          >
            <a
              href={introData.resume.url}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center
                px-6 py-2.5
                bg-white text-slate-900
                font-semibold rounded-full text-[13px]
                hover:scale-105 active:scale-95
                transition-transform duration-150
              "
            >
              {introData.resume.label}
            </a>
            <a
              href={`mailto:${introData.email}`}
              className="
                inline-flex items-center justify-center
                px-6 py-2.5
                bg-white/[0.07] border border-white/15
                text-white/80 font-medium rounded-full text-[13px]
                hover:bg-white/12 hover:border-white/30
                transition-colors duration-150 backdrop-blur-sm
              "
            >
              CONTACT ME
            </a>
          </div>

          {/* ── Social links ── */}
          <div className="flex items-center justify-center gap-5 mb-9 flex-wrap">
            {(introData.socials as Social[]).map(s => (
              <SocialLink key={s.platform} {...s} />
            ))}
          </div>

          {/* ── Scroll cue ── */}
          {/* <div className="flex flex-col items-center gap-2 text-white/15">
            <span className="text-[9px] tracking-[0.28em] uppercase">Scroll</span>
            <div className="w-px h-10 bg-gradient-to-b from-white/20 to-transparent" />
          </div> */}

        </div>
      </div>

      {/* ════════════════════════════════════════════════════
          L5  ·  Left cave wall  (foreground, high parallax)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute top-0 left-0 h-full z-[10] pointer-events-none"
        style={{
          transform:  lcTransform,
          transition: 'transform 0.1s ease-out',
          willChange: 'transform',
        }}
      >
        <img
          src={LeftCave}
          alt=""
          className="h-full w-auto"
          draggable="false"
        />
      </div>

      {/* ════════════════════════════════════════════════════
          L6  ·  Right cave wall  (foreground, high parallax)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute top-0 right-0 h-full z-[10] pointer-events-none"
        style={{
          transform:  rcTransform,
          transition: 'transform 0.1s ease-out',
          willChange: 'transform',
        }}
      >
        <img
          src={RightCave}
          alt=""
          className="h-full w-auto"
          draggable="false"
        />
      </div>

      {/* ════════════════════════════════════════════════════
          L7  ·  Top cave arch  (foreground top, strongest y)
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute top-0 left-0 w-full z-[15] pointer-events-none"
        style={{
          transform:  tcTransform,
          transition: 'transform 0.1s ease-out',
          willChange: 'transform',
        }}
      >
        <img
          src={TopCave}
          alt=""
          className="w-full"
          draggable="false"
        />
      </div>

      {/* ════════════════════════════════════════════════════
          L8  ·  Edge vignette  (radial shadow over everything)
               Deepens the cave-mouth illusion
      ════════════════════════════════════════════════════ */}
      <div
        className="absolute inset-0 z-[20] pointer-events-none"
        style={{
          background: `
            radial-gradient(
              ellipse 80% 75% at 50% 50%,
              transparent 35%,
              rgba(0,0,0,0.55) 100%
            )
          `,
        }}
      />

    </section>
  );
};

export default HeaderParallax;