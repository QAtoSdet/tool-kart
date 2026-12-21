/**
 * Hindi subtree language (Batch A audit fix, 2026-12-21).
 *
 * The root layout renders <html lang="en"> for the whole site; a nested
 * layout cannot change the <html> element in the App Router without
 * splitting into multiple root layouts (route groups), which would move
 * every page file. Two layers fix the language signals instead:
 *  1. This wrapper marks all Hindi content lang="hi" in the server-rendered
 *     HTML, so screen readers pronounce it correctly and crawlers see the
 *     content language (header/footer chrome stays English, correctly).
 *  2. An inline script in the root layout sets document.documentElement.lang
 *     to "hi" on /hi/* paths before first paint.
 */
export default function HindiLayout({ children }: { children: React.ReactNode }) {
  return <div lang="hi">{children}</div>;
}
