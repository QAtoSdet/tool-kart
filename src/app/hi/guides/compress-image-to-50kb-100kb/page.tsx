import { HindiGuidePage, hindiGuideMetadata } from "@/components/hi/HindiGuidePage";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
// Figures computed in src/lib/hindi-guides.ts with the same libs as the calculators.
export const metadata = hindiGuideMetadata("compress-image-to-50kb-100kb");

export default function Page() {
  return <HindiGuidePage slug="compress-image-to-50kb-100kb" />;
}
