import { createSignal, onSettled } from 'solid-js';
import { AttachmentTray, type Attachment } from './AttachmentTray';

const SAMPLES: Attachment[] = [
  { id: 'brief', name: 'brief.pdf', size: 2.4e6, progress: 100, detail: '12 pages' },
  { id: 'pricing', name: 'Pricing.fig', size: 8.1e6, progress: 100, detail: '6 frames' },
  { id: 'signups', name: 'signups.csv', size: 3.2e5, progress: 100, detail: '1,204 rows' },
];

/** The settled upstream demo state: three sample files uploaded and read. */
export default function AttachmentTrayDemo() {
  const [files, setFiles] = createSignal<Attachment[]>(SAMPLES);
  const timers: ReturnType<typeof setTimeout>[] = [];
  onSettled(() => () => timers.forEach(clearTimeout));

  const upload = (id: string, name: string, size: number, detail?: string) => {
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(100, p + 5);
      setFiles(fs => fs.map(f => (f.id === id ? { ...f, progress: p, reading: p >= 100 } : f)));
      if (p < 100) return;
      clearInterval(iv);
      timers.push(setTimeout(() => setFiles(fs => fs.map(f => (f.id === id ? { ...f, reading: false, detail } : f))), 900));
    }, 70);
    timers.push(iv as unknown as ReturnType<typeof setTimeout>);
  };

  const replay = () => {
    timers.forEach(clearTimeout);
    timers.length = 0;
    setFiles(SAMPLES.map(f => ({ id: f.id, name: f.name, size: f.size, progress: 0 })));
    for (const f of SAMPLES) upload(f.id, f.name, f.size, f.detail);
  };

  const addFiles = (list: File[]) => {
    list.forEach((f, i) => {
      const id = `${f.name}-${Date.now()}-${i}`;
      setFiles(fs => [...fs, { id, name: f.name, size: f.size, progress: 0 }]);
      upload(id, f.name, f.size);
    });
  };

  return (
    <div style={{ width: '100%' }}>
    <AttachmentTray
      files={files()}
      title="Drop files here"
      action={{ label: 'add sample files', onClick: replay }}
      onFiles={addFiles}
      onRemove={id => setFiles(fs => fs.filter(f => f.id !== id))}
    />
    </div>
  );
}
