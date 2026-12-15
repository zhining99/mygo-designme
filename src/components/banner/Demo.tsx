import { Banner } from './Banner';

/** The settled upstream demo: the accent banner with the layers drawing, its eyebrow, title, text, primary action and quieter link. */
export default function BannerDemo() {
  return (
    <div style={{ width: '100%' }}>
      <Banner
        tone="accent"
        art="layers"
        eyebrow="New"
        title="Memory that carries across threads"
        description="Agents keep what they learn about your project, so you only explain things once."
        action={{ label: 'Turn on memory', onClick: () => {} }}
        secondary={{ label: 'What it keeps', onClick: () => {} }}
      />
    </div>
  );
}
