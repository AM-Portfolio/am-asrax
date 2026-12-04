import AboutSection from '../landing/sections/AboutSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';

export default function About() {
  return (
    <>
      <PageSeo
        path="/about"
        title="About ASRAX — Financial intelligence"
        description="Learn about ASRAX: a calm financial intelligence workspace that helps you see everything, understand what you own, and ask in plain language."
      />
      <AboutSection asPage />
      <Footer />
    </>
  );
}
