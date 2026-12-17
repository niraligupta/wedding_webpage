import Image from "next/image";
import { family } from "@/lib/wedding";
import { localPhotos } from "@/lib/local-photos";
import FamilyTabs from "./FamilyTabs";

export default function FamilyGrid({ preview = false }) {
  const members = family.map((m) => ({ ...m, photo: m.photo.trim() }));
  const visible = preview
    ? members.filter((m) => m.preview || ["father", "mother"].includes(m.photo))
    : members;
  const Heading = preview ? "h3" : "h2";
  const cards = visible.map((m) => {
    const firstName = m.useFirstName !== false && m.name.trim().split(/\s+/)[0];
    const src =
      (firstName && localPhotos("family", firstName, { exact: true })[0]) ||
      localPhotos("family", m.photo, { exact: true })[0] ||
      `/art/${m.art}.svg`;
    const relation = preview && m.preview ? m.preview : m.relation;
    return (
      <li key={`${m.photo}-${m.name}`}>
        <div className="ring">
          <div className="portrait">
            {m.optimizePhoto ? (
              <Image src={src} alt="" width={196} height={196} style={{ objectPosition: m.photoPosition }} />
            ) : (
              <img src={src} alt="" loading="lazy" style={{ objectPosition: m.photoPosition }} />
            )}
          </div>
        </div>
        <Heading>{m.name || relation}</Heading>
        {m.name && <p>{relation}</p>}
      </li>
    );
  });
  if (preview) return <ul className="people preview">{cards}</ul>;
  const groups = visible.map((m) =>
    m.group ?? (["father", "mother", "uncle", "aunt"].includes(m.photo) ? "parents" : "siblings")
  );
  return <FamilyTabs groups={groups}>{cards}</FamilyTabs>;
}
