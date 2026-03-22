import Navbar from '../components/layout/Navbar'
import HeroSection from '../components/home/HeroSection'
import HowItWorks from '../components/home/HowItWorks'
import CharityImpact from '../components/home/CharityImpact'
import PricingSection from '../components/home/PricingSection'

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <CharityImpact />
      <PricingSection />
    </main>
  )
}
