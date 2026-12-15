import { createSignal } from 'solid-js';
import { KnowledgeSources, type KnowledgeSource, type KnowledgeSourcesFolder } from './KnowledgeSources';

const START: KnowledgeSource[] = [
  { key: 'docs', kind: 'folder', name: 'Product docs', count: 86, state: 'ready', synced: '2m ago', chunks: 642 },
  { key: 'play', kind: 'files', name: 'Sales playbooks', count: 18, unit: 'files', state: 'ready', synced: '1h ago', chunks: 318 },
  { key: 'pdf', kind: 'files', name: 'Brand book 2024.pdf', count: 24, state: 'indexing', done: 1 }
];
const FOLDERS: KnowledgeSourcesFolder[] = [{ key: 'specs', name: 'Design specs', detail: 'Google Drive' }, { key: 'research', name: 'Research notes', detail: 'Notion' }];
const SIZE: Record<string, number> = { specs: 57, research: 31 };

/** The settled upstream demo state used by the gallery and screenshots. */
export default function KnowledgeSourcesDemo() {
  const [sources, setSources] = createSignal<KnowledgeSource[]>(START);
  const [folders, setFolders] = createSignal<KnowledgeSourcesFolder[]>(FOLDERS);
  const [address, setAddress] = createSignal('');
  const patch = (key: string, p: Partial<KnowledgeSource>) => setSources(ss => ss.map(s => s.key === key ? { ...s, ...p } : s));
  const add = (s: Omit<KnowledgeSource, 'state'>) => setSources(ss => [...ss.filter(x => x.key !== s.key), { ...s, state: 'queued' }]);
  return (
    <div style={{ width: '100%' }}>
      <KnowledgeSources
        sources={sources()}
        address={address()} onAddressChange={setAddress}
        onAddWebsite={a => add({ key: 'web:' + a, kind: 'web', name: a, count: 142 })}
        onUpload={fs => add({ key: 'up:' + fs.map(f => f.name).join(), kind: 'files', name: fs.length === 1 ? fs[0].name : fs.length + ' files', count: fs.length, unit: 'files' })}
        folders={folders()}
        onConnectFolder={k => { const f = folders().find(x => x.key === k)!; setFolders(fs => fs.filter(x => x.key !== k)); add({ key: k, kind: 'folder', name: f.name, count: SIZE[k] ?? 40 }); }}
        onFix={k => patch(k, { state: 'queued', note: 'Queued to read with OCR', error: undefined, fix: undefined })}
        onResync={k => patch(k, { state: 'queued', note: undefined })}
        onRemove={k => setSources(ss => ss.filter(s => s.key !== k))}
      />
    </div>
  );
}
