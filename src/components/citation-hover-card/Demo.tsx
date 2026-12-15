import { CitationHoverCard, type CitationHoverCardSource } from './CitationHoverCard';

/** The settled upstream demo: the answer with its three citations and the first card open. */
export default function CitationHoverCardDemo() {
  const sources: CitationHoverCardSource[] = [
    { mark: 'B', color: 'var(--dm-av-b)', site: 'baymard.com', title: 'Pricing page UX benchmark', meta: 'Read 4 days ago',
      quote: <>Of 64 SaaS sites tested, those leading with the annual plan saw <mark>a 12 to 20% higher trial to paid rate</mark> than monthly first layouts.</> },
    { mark: 'C', color: 'var(--dm-av-r)', site: 'cxl.com', title: 'Price anchoring in plan selection', meta: 'Read 4 days ago',
      quote: <>When the monthly price stayed visible with a strike through, <mark>annual selection rose by a further 9 points</mark> in the anchored group.</> },
    { mark: 'C', color: 'var(--dm-av-l)', site: 'Drive', title: 'Q3 conversion export.csv', meta: 'Your file',
      quote: <>Rows 412 to 480: <mark>trial to paid moves from 18.6% to 26.3%</mark> between Sep 18 and Oct 17.</> }
  ];
  return (
    <div style={{ width: '100%' }}>
      <CitationHoverCard sources={sources} open={0}
        text="Teams that show the annual price first see higher paid conversion[1], and the effect is stronger when the monthly price stays visible beside it[2]. Your own data shows the same pattern since the September update[3]." />
    </div>
  );
}
