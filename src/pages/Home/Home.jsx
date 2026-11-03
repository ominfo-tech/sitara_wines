import Seo from "../../components/Seo/Seo"
import Hero from "../../sections/Hero/Hero"
import FeaturedCategories from "../../sections/FeaturedCategories/FeaturedCategories"
import CuratedPicks from "../../sections/CuratedPicks/CuratedPicks"
import Cellar from "../../sections/Cellar/Cellar"
import Collections from "../../sections/Collections/Collections"
import Reviews from "../../sections/Reviews/Reviews"
import WineClub from "../../sections/WineClub/WineClub"
export default function Home() {
  return (
    <main>
      <Seo
        title="Sitara Beer & Wines | Wine, Beer & Liquor Store in Pune"
        description="Premium wines, chilled beer, whiskey, scotch, vodka and rum at Sitara Beer & Wines, Shere, Mulshi, Pune 412108. Call +91 91687 52626."
        path="/"
      />
      <Hero />
      <FeaturedCategories />
      <CuratedPicks />
      <Cellar />
      <Collections />
      <Reviews />
      <WineClub />
    </main>
  )
}
