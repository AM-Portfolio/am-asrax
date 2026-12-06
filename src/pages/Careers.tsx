import CareersSection from '../landing/sections/CareersSection';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';

export default function Careers() {
  return (
    <>
      <PageSeo
        path="/careers"
        title="Careers at ASRAX — Build Fintech and Financial Intelligence"
        description="Join ASRAX — growth, ownership, and building financial intelligence tools. See open roles or send your resume to admin@asrax.in."
      />
      <CareersSection asPage />
      <Footer />
    </>
  );
}
