import { Header } from "./Header";
import { SkipToContentLink } from "./LegalLinks";
import { Footer } from "./Footer";

/** Wraps page content with the shared header and footer. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipToContentLink />
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
