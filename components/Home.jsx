import { contact, events, functions, wedding } from "@/lib/wedding";
import Countdown from "./Countdown";
import CoupleSlider from "./CoupleSlider";
import Footer from "./Footer";
import FamilyGrid from "./FamilyGrid";
import HeroSlider from "./HeroSlider";
import Nav from "./Nav";

const mapLink = (place) => {
  const address = place === "Pichhore, MP" ? contact.address.trim() : "";
  const query = address || place.replace("MP", "Madhya Pradesh");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
};

export default function Home({ scenes, couple }) {
  return (
    <>

      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <clipPath id="jharokha" clipPathUnits="objectBoundingBox">
          <path d="M0 1V.36Q-.02 .22 .11 .2Q.12 .09 .27 .1Q.33 .03 .43 .05Q.48 .045 .5 0Q.52 .045 .57 .05Q.67 .03 .73 .1Q.88 .09 .89 .2Q1.02 .22 1 .36V1Z" />
        </clipPath>
      </svg>
      <Nav />
      <main>
        <HeroSlider scenes={scenes} />

        <section id="about" className="wrap about">
          <div>
            <h2 className="title">About the wedding</h2>
            <p className="say">
              {wedding.groom} and {wedding.bride} are getting married, and we are super excited to invite you. There are
              five days of celebrations, from the Haldi in Pichhore to the wedding in Datia. Come join us for all the
              fun, dance and music. We would love to have you with us.
            </p>
          </div>
          <div>
            <Countdown first={wedding.firstDay} last={wedding.lastDay} />
            <dl>
              <div><dt>When</dt><dd>{wedding.dates}</dd></div>
              <div><dt>Where</dt><dd>{wedding.places}</dd></div>
              <div><dt>Nearest railway station for Pichhore</dt><dd>Dabra (MP)</dd></div>
            </dl>
          </div>
        </section>

        <section id="schedule" className="schedule">
          <div className="wrap">
            <h2 className="title">Wedding schedule</h2>
            <ol className="timeline">
              {events.map((e) => (
                <li key={e.id}>
                  <p className="date"><b>{e.day}</b><span>{e.month}<br />{e.weekday}</span></p>
                  <article className={`card card-${e.id}`}>
                    <img src={scenes[e.id]} alt="" loading="lazy" />
                    <div>
                      <h3>{e.name}</h3>
                      <p><strong>{e.time}</strong></p>
                      {e.place && (
                        <>
                          <dl>
                            <div><dt>{e.mapUrl || e.mapAddress ? "Venue" : "Place"}</dt><dd>{e.place}</dd></div>
                            {e.nearestLocation && <div><dt>Nearest location</dt><dd>{e.nearestLocation}</dd></div>}
                            {e.station && <div><dt>Nearest railway station</dt><dd>{e.station}</dd></div>}
                          </dl>
                          <a className="button" href={e.mapUrl || mapLink(e.mapAddress || e.place)} target="_blank" rel="noreferrer">Open in Maps</a>
                        </>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <CoupleSlider slides={couple} />

        <section id="family" className="wrap family">
          <h2 className="title">The groom&rsquo;s family</h2>
          <p>The people waiting to welcome you.</p>
          <FamilyGrid preview />
          <a className="button solid family-link" href="/family">See All Family Members</a>
        </section>

        <section id="album" className="album">
          <div className="wrap">
            <div className="album-head">
              <div>
                <h2 className="title">Wedding gallery</h2>
                <p>Share photos and videos from every function, or download your favourites.</p>
              </div>
              <a className="button gold" href="/photos">Open gallery</a>
            </div>
            <div className="doors">
              {functions.map((f) => (
                <a key={f.id} href={`/photos?tab=${f.id}`}>
                  <div className="arch"><div className="window"><img src={scenes[f.id]} alt="" loading="lazy" /></div></div>
                  {f.name}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
