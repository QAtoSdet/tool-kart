import { HindiGuidePage, hindiGuideMetadata } from "@/components/hi/HindiGuidePage";

// Hindi copy drafted (Batch C, 21 Dec 2026); not native-reviewed.
// Facts match the English guide; see its sources section.
export const metadata = hindiGuideMetadata("passport-size-photo-printing-guide");

export default function Page() {
  return <HindiGuidePage slug="passport-size-photo-printing-guide" />;
}
