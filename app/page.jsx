import Home from "@/components/Home";
import { events, wedding } from "@/lib/wedding";
import { localPhotos } from "@/lib/local-photos";

// Photo rakhi ho to photo, warna drawing dikhti hai.
export default function Page() {
  const scenes = Object.fromEntries(
    events.map((e) => [e.id, localPhotos("slides", e.id)[0] || `/art/scene-${e.id}.svg`]),
  );
  const or = (list, drawing) => (list.length ? list : [drawing]);
  const groups = [
    { photos: or(localPhotos("couple", "groom"), "/art/groom.svg"), name: wedding.groom, role: "The groom" },
    { photos: or(localPhotos("couple", "bride"), "/art/bride.svg"), name: wedding.bride, role: "The bride" },
    { photos: localPhotos("couple", "together"), name: `${wedding.groomFirst} & ${wedding.brideFirst}`, role: "Together" },
  ].filter(({ photos }) => photos.length);
  const rounds = Math.max(...groups.map(({ photos }) => photos.length));
  const couple = Array.from({ length: rounds }, (_, round) =>
    groups.map(({ photos, name, role }) => ({ src: photos[round % photos.length], name, role }))
  ).flat();
  return <Home scenes={scenes} couple={couple} />;
}
