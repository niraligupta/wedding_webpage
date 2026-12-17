"use client";
import { events, wedding } from "@/lib/wedding";
import { useSlider } from "@/lib/use-slider";

export default function HeroSlider({ scenes }) {
  const { index, go, playing, toggle, area } = useSlider(events.length, 4.5);
  const now = events[index];
  return (
    <section id="home" className={`hero hero-${now.id}`} aria-label="Wedding functions">
      <div className="skyline" aria-hidden="true" />
      <div className="hero-inner">
        <div>
          <p className="invitation">Join us in celebrating the wedding of</p>
          <h1><span>{wedding.groomFirst}</span> <span>&amp; {wedding.brideFirst}</span></h1>
          <p className="hero-tagline">Two Hearts, One Beautiful Journey 💕</p>
          <p className="lead">{wedding.dates}</p>
          <div className="now" aria-live={playing ? "off" : "polite"}>
            <h2>{now.name}</h2>
            <p><b>{now.day} {now.month}, {now.weekday} · {now.time}</b></p>
            {now.place && <p>{now.place}</p>}
          </div>
          <div className="row">
            <a className="button gold" href="/#schedule">See the schedule</a>
            <a className="button line" href="/photos">See the photos</a>
          </div>
        </div>
        <div className="arch" {...area}>
          <div className="window">
            <div className="track" style={{ transform: `translateX(-${index * 100}%)` }}>
              {events.map((e) => <img key={e.id} src={scenes[e.id]} alt="" />)}
            </div>
          </div>
        </div>
        <div className="stops" role="group" aria-label="Choose a function">
          {events.map((e, i) => (
            <button key={e.id} aria-current={i === index} onClick={() => go(i)}>
              <span>{e.day} {e.month}</span>{e.name}
            </button>
          ))}
          <button className="pause" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        </div>
      </div>
    </section>
  );
}
