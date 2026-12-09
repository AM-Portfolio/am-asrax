import PageSeo from '../components/PageSeo';
import HomeLight from '../landing/HomeLight';

export default function Home() {
  return (
    <>
      <PageSeo
        path="/"
        title="ASRAX — Financial intelligence. Just ask."
        description="ASRAX is a financial intelligence workspace — portfolio, market, trade journal, and AI chat in one calm place. Finance, understood. Just ask."
      />
      <HomeLight />
    </>
  );
}
