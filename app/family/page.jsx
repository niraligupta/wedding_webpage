import FamilyGrid from "@/components/FamilyGrid";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";

export const metadata = { title: "The groom’s family" };

export default function FamilyPage() {
  return (
    <>
      <Nav />
      <main className="wrap family">
        <h1 className="title">The groom&rsquo;s family</h1>
        <p>Meet the people welcoming you to our wedding.</p>
        <FamilyGrid />
        <a className="button solid family-link" href="/#family">Back to home</a>
      </main>
      <Footer />
    </>
  );
}
