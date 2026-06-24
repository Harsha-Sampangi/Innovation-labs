import { Hero } from '@/components/marketing/hero';
import { TrustBar } from '@/components/marketing/trust-bar';
import { FeaturedProjects } from '@/components/marketing/featured-projects';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { WorkspacePreview } from '@/components/marketing/workspace-preview';
import { Testimonials } from '@/components/marketing/testimonials';
import { WhyChooseUs } from '@/components/marketing/why-choose-us';
import { CtaBanner } from '@/components/marketing/cta-banner';

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <FeaturedProjects />
      <HowItWorks />
      <WorkspacePreview />
      <Testimonials />
      <WhyChooseUs />
      <CtaBanner />
    </>
  );
}
