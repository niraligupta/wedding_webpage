import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Nav from "@/components/Nav";

export const metadata = { title: "Guest and family photos & videos" };

export default async function PhotosPage({ searchParams }) {
  const { tab } = await searchParams;
  return (
    <>
      <Nav />
      <main><Gallery start={tab} /></main>
      <Footer />
    </>
  );
}
