import FeaturesSection from '../landing/sections/FeaturesSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';

export default function Features() {
  return (
    <>
      <PageSeo
        path="/features"
        title="ASRAX Features — Portfolio, market, journal, AI"
        description="Explore ASRAX features: portfolio tracking, market insights, paper trading, dashboard overview, and AI-assisted financial clarity."
      />
      <FeaturesSection asPage />
      <Footer />
    </>
  );
}
