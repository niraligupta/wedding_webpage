"use client";

import { Children, useState } from "react";

const filters = [
  ["all", "All"],
  ["parents", "Parents"],
  ["siblings", "Brothers & Sisters"],
  ["nephews-nieces", "Nephews & Nieces"],
];

export default function FamilyTabs({ groups, children }) {
  const [active, setActive] = useState("all");
  return (
    <>
      <div className="family-tabs" role="group" aria-label="Filter family members">
        {filters.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={active === id} onClick={() => setActive(id)}>
            {label}
          </button>
        ))}
      </div>
      <ul className="people" aria-live="polite">
        {Children.toArray(children).filter((_, i) => active === "all" || groups[i] === active)}
      </ul>
    </>
  );
}
