import { contact } from "@/lib/wedding";

export default function Footer() {
  const numbers = contact.people.filter((person) => /\d/.test(person.phone));
  return (
    <footer id="contact" className="foot">
      <div className="wrap">
        <p className="big">Looking forward to celebrating together!</p>
        <div className="foot-grid">
          <section>
            <h3>Our home</h3>
            <address>
              {contact.address && <>{contact.address}<br /></>}
              {contact.town}
            </address>
          </section>
          <section>
            <h3>Call the family</h3>
            {numbers.length === 0 && <p>Contact numbers coming soon.</p>}
            <ul>
              {numbers.map((p) => {
                const digits = p.phone.replace(/\D/g, "").slice(-10);
                return (
                  <li key={digits}>
                    <span>{p.name}</span>
                    <a href={`tel:+91${digits}`}>{digits.slice(0, 5)} {digits.slice(5)}</a>
                    <a className="whatsapp" href={`https://wa.me/91${digits}`} target="_blank" rel="noreferrer"
                      aria-label={`Message ${p.name} on WhatsApp at ${digits}`}>
                      <img src="/whatsaap_logo.jfif" width="28" height="28" alt="" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </footer>
  );
}
