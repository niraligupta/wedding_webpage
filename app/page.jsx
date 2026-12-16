import Home from "@/components/Home";
import { events, wedding } from "@/lib/wedding";
import { localPhotos } from "@/lib/local-photos";

// Photo rakhi ho to photo, warna drawing dikhti hai.
export default function Page() {
  const scenes = Object.fromEntries(
    events.map((e) => [e.id, localPhotos("slides", e.id)[0] || `/art/scene-${e.id}.svg`]),
  );
  const or = (list, drawing) => (list.length ? list : [drawing]);
  const couple = [
    ...or(localPhotos("couple", "groom"), "/art/groom.svg").map((src) => ({ src, name: wedding.groom, role: "The groom" })),
    ...or(localPhotos("couple", "bride"), "/art/bride.svg").map((src) => ({ src, name: wedding.bride, role: "The bride" })),
    ...localPhotos("couple", "together").map((src) => ({
      src,
      name: `${wedding.groomFirst} & ${wedding.brideFirst}`,
      role: "Together",
    })),
  ];
  return <Home scenes={scenes} couple={couple} />;
}
