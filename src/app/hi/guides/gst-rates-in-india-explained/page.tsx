import { HindiGuidePage, hindiGuideMetadata } from "@/components/hi/HindiGuidePage";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
// Figures computed in src/lib/hindi-guides.ts with the same libs as the calculators.
export const metadata = hindiGuideMetadata("gst-rates-in-india-explained");

export default function Page() {
  return <HindiGuidePage slug="gst-rates-in-india-explained" />;
}
