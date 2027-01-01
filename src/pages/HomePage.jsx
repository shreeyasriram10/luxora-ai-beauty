import Hero from '../components/home/Hero';
import { ClosingSection, DiscoverSection, FormulaShowcase, HonestSection, LabelSection, PlansSection, QuestionsSection, RoutinePreview, UnderstandSection } from '../components/home/Sections';

export default function HomePage() {
  return (
    <>
      <Hero />
      <UnderstandSection />
      <DiscoverSection />
      <LabelSection />
      <RoutinePreview />
      <FormulaShowcase />
      <HonestSection />
      <PlansSection />
      <QuestionsSection />
      <ClosingSection />
    </>
  );
}
