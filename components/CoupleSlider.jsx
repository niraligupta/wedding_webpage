"use client";
import { useSlider } from "@/lib/use-slider";

export default function CoupleSlider({ slides }) {
  const { index, go, playing, toggle, area } = useSlider(slides.length, 4);
  const now = slides[index];
  return (
    <section id="couple" className="couple" aria-label="Groom and bride">
      <div className="wrap">
        <div className="arch" {...area}>
          <div className="window">
            <div className="track" style={{ transform: `translateX(-${index * 100}%)` }}>
              {slides.map((s, i) => (
                <img
                  key={`${i}-${s.src}`}
                  src={s.src}
                  className={s.role === "Better Together" ? "together" : undefined}
                  alt={i === index ? s.name : ""}
                />
              ))}
            </div>
          </div>
        </div>
        <div>
          <h2 className="title">Meet the groom and bride</h2>
          <div className="who" aria-live={playing ? "off" : "polite"}>
            <h3>{now.name}</h3>
            <p>{now.role}</p>
          </div>
          <div className="row">
            <button className="button line" onClick={() => go(index - 1)}>Previous</button>
            <button className="button line" onClick={() => go(index + 1)}>Next</button>
            <button className="button line" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
