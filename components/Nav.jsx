"use client";
import { useState } from "react";
import { wedding } from "@/lib/wedding";

const links = [
  ["/#about", "About"],
  ["/#schedule", "Schedule"],
  ["/#couple", "Groom & bride"],
  ["/family", "Family"],
  ["/photos", "Photos"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="top" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="top-inner">
        <a className="brand" href="/#home" onClick={close}>{wedding.groomFirst} &amp; {wedding.brideFirst}</a>
        <button className="menu" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="links" className={open ? "links open" : "links"} aria-label="Main">
          {links.map(([href, label]) => <a key={href} href={href} onClick={close}>{label}</a>)}
          <a className="call" href="#contact" onClick={close}>Contact</a>
        </nav>
      </div>
    </header>
  );
}
