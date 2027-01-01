import Hero from '../components/home/Hero';
import SampleReading from '../components/home/SampleReading';
import { ClosingSection, FormulaShowcase, HairSection, HonestSection, PlansSection, QuestionsSection, RoutinePreview } from '../components/home/Sections';

export default function HomePage() {
  return (
    <>
      <Hero />
      <SampleReading />
      <HairSection />
      <RoutinePreview />
      <FormulaShowcase />
      <HonestSection />
      <PlansSection />
      <QuestionsSection />
      <ClosingSection />
    </>
  );
}
