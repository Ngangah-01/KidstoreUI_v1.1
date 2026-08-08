import HeroSection from '../components/HeroSection'
import Categories from '../components/Categories'
import SpecialsSection from '../components/SpecialsSection'
import BestDealsSection from '../components/Bestdealssection'
import RecommendedSection from '../components/Recommendedsection'
import TrustBadges from '../components/TrustBadges'

function HomePage() {
  return (
    <>
      <HeroSection />
      <Categories />
      <SpecialsSection />
      <BestDealsSection />
      <RecommendedSection />
      <TrustBadges />
    </>
  )
}

export default HomePage