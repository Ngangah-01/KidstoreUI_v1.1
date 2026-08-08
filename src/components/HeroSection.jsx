import { useEffect, useState } from "react";

const slides = [
  {
    id: 0,
    badge: "New little arrivals",
    heading: ["Tiny toes,", "softest starts"],
    body: "Organic cotton onesies, rompers and essentials made for first giggles, naps and everything in between.",
    cta: "Shop the collection",
    gradient: "linear-gradient(120deg, #EFF3E4 0%, #E4EEDC 32%, #F3E6D8 68%, #F8D9C4 100%)",
    blobs: ["#DCE9CC", "#F6C9A8", "#F3E0A8"],
    image: "clothe_line.png",
    accent: "#5B7052",
    accentBg: "#D8E6CB",
  },
  {
    id: 1,
    badge: "Sleep and snuggle",
    heading: ["Dreamy nights,", "cosy pajamas"],
    body: "Buttery soft sleepwear and swaddles designed to keep little ones comfortable through every nap and night.",
    cta: "Shop sleepwear",
    gradient: "linear-gradient(120deg, #E9EEF5 0%, #E4E8F3 32%, #EFE4EE 68%, #F3D9E6 100%)",
    blobs: ["#CBD8EE", "#EAC3DC", "#E3D8F0"],
    image: "pajama.png",
    accent: "#5A6C97",
    accentBg: "#D6DEF0",
  },
  {
    id: 2,
    badge: "Little steps",
    heading: ["Soft socks,", "first shoes"],
    body: "From grippy socks to first walking shoes, made gentle on growing feet and easy for busy little hands.",
    cta: "Shop footwear",
    gradient: "linear-gradient(120deg, #F5F0E6 0%, #F3EBDB 32%, #F1E2D0 68%, #F7D3B8 100%)",
    blobs: ["#EDDDBB", "#F3C79A", "#E9C9A0"],
    image: "baby_shoes.png",
    accent: "#8A6A3D",
    accentBg: "#EEDFC0",
  },
];

function HeroSlideContent({ slide, isActive }) {
  return (
    <div
      className={`hero-slide-layer absolute inset-0 flex flex-col md:flex-row items-center justify-between gap-6 px-5 py-8 md:px-14 md:py-14 transition-opacity duration-700 ease-in-out ${
        isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
      }`}
      aria-hidden={!isActive}
    >
      <div className="flex-1 min-w-0 max-w-md">
        <span
          className="inline-block text-xs font-semibold tracking-wide px-4 py-1.5 rounded-full mb-5 transition-colors duration-700"
          style={{ background: "#FFFFFFB3", color: slide.accent, border: `1px solid ${slide.accentBg}` }}
        >
          {slide.badge}
        </span>

        <h1
          className="leading-[1.08] mb-4 min-h-[4.5rem] md:min-h-[5.5rem]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 600,
            fontSize: "clamp(28px, 4vw, 42px)",
            color: "#4A3B33",
          }}
        >
          {slide.heading[0]}
          <br />
          {slide.heading[1]}
          <span style={{ color: "#E08A5B" }}>.</span>
        </h1>

        <p className="mb-7 text-[15px] leading-relaxed min-h-[3.75rem]" style={{ color: "#6B6459" }}>
          {slide.body}
        </p>

        <div className="flex items-center gap-5">
          <button
            type="button"
            tabIndex={isActive ? 0 : -1}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
            style={{ background: "#4A3B33", color: "#FBF6EF" }}
          >
            {slide.cta}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className="shrink-0 w-full md:w-[40%] md:max-w-[340px] flex items-center justify-center py-4">
        <img
          src={slide.image}
          alt={slide.badge}
          className="w-full h-48 sm:h-64 md:h-80 object-contain"
        />
      </div>
    </div>
  );
}

function HeroSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const activeSlide = slides[active];

  return (
    <div className="w-full" style={{ fontFamily: "'Quicksand', sans-serif" }}>
      <div
        className="relative w-full min-h-[420px] overflow-hidden rounded-[28px] transition-[background] duration-700 md:min-h-[380px]"
        style={{ background: activeSlide.gradient }}
      >
        <div
          className="absolute -left-10 -top-16 w-56 h-56 rounded-full opacity-60 transition-colors duration-700"
          style={{ background: activeSlide.blobs[0] }}
        />
        <div
          className="absolute right-10 bottom-0 w-40 h-40 rounded-full opacity-70 transition-colors duration-700"
          style={{ background: activeSlide.blobs[1] }}
        />
        <div
          className="absolute right-56 top-6 w-16 h-16 rounded-full opacity-50 transition-colors duration-700"
          style={{ background: activeSlide.blobs[2] }}
        />

        <div className="relative min-h-[420px] md:min-h-[380px]">
          {slides.map((slide, index) => (
            <HeroSlideContent key={slide.id} slide={slide} isActive={index === active} />
          ))}
        </div>

        <div className="relative z-20 flex items-center justify-center md:justify-start gap-1.5 pb-6 md:pb-8 md:pl-14" role="tablist" aria-label="Hero slides">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show slide ${index + 1}: ${slide.badge}`}
              onClick={() => setActive(index)}
              className="rounded-full transition-all duration-300"
              style={{
                width: index === active ? "18px" : "8px",
                height: "8px",
                background: index === active ? "#4A3B33" : "#D8CFC2",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
