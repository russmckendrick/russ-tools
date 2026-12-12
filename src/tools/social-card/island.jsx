import { useState } from 'react';
import { Field, Panel, Controls } from '@/components/ui/workbench';
import { useFileUrl } from '@/lib/toolFiles';
export default function Social() {
  const [domain, setDomain] = useState('russ.tools'),
    [title, setTitle] = useState('A field guide to DNS'),
    [description, setDescription] = useState('Follow a query from the root to the authoritative nameserver.'),
    [image, set] = useState();
  const url = useFileUrl(image);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Link details">
        <Controls>
          <Field label="Domain" value={domain} onChange={setDomain} />
          <Field label="Title" value={title} onChange={setTitle} />
        </Controls>
        <Field label="Description" rows={3} value={description} onChange={setDescription} />
        <Field label="Local image" type="file" accept="image/png,image/jpeg,image/webp" onFile={set} />
      </Panel>
      <Panel title="Approximate previews">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {['LinkedIn', 'X', 'Slack', 'Facebook'].map((platform) => (
            <section key={platform} className="min-w-0">
              <h4 className="mb-2 text-title-sm">{platform}</h4>
              <div
                className={
                  'overflow-hidden rounded-lg border border-outline-strong bg-surface-raised ' +
                  (platform === 'Slack' ? 'flex items-center' : '')
                }
              >
                <img
                  alt=""
                  className={
                    platform === 'Slack'
                      ? 'size-24 shrink-0 object-cover'
                      : 'aspect-[1.91] w-full object-cover'
                  }
                  src={url || '/og/default.png'}
                />
                <div className="min-w-0 p-3">
                  <p className="truncate text-body-sm text-on-surface-muted">{domain}</p>
                  <p className="line-clamp-2 text-title-sm">{title}</p>
                  {platform !== 'X' && <p className="line-clamp-2 text-body-md">{description}</p>}
                </div>
              </div>
            </section>
          ))}
        </div>
      </Panel>
    </div>
  );
}
