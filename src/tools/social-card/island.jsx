import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Issue, Note, Rows } from '@/components/ui/workbench';
import { apiJson, buildUrl } from '@/core/api';
import apiConfig from '@/utils/api/apiConfig.json';
import { useFileUrl } from '@/lib/toolFiles';
import { analyse } from './analyse';
import { imageSize } from './imageLimits';
import Previews from './Previews';

function Draft() {
  const [domain, setDomain] = useState('russ.tools');
  const [title, setTitle] = useState('A field guide to DNS');
  const [description, setDescription] = useState('Follow a query from the root to the authoritative nameserver.');
  const [image, setImage] = useState();
  const url = useFileUrl(image);
  const base = { domain, site: domain, title, description, file: { bytes: image?.size }, image: url || '/og/default.png' };
  return (
    <>
      <details>
        <summary className="cursor-pointer text-primary-text">Edit example text or try a local image</summary>
        <div className="mt-3 grid grid-cols-1 gap-3">
          <Controls>
            <Field label="Domain" value={domain} onChange={setDomain} />
            <Field label="Title" value={title} onChange={setTitle} />
          </Controls>
          <Field label="Description" rows={3} value={description} onChange={setDescription} />
          <Field label="Local image" type="file" accept="image/png,image/jpeg,image/webp" onFile={setImage} />
        </div>
      </details>
      <Previews base={base} x={{ ...base, large: true, cardType: 'summary_large_image' }} />
    </>
  );
}

async function measure(image) {
  if (!image.data) return;
  const picture = new Image();
  picture.src = image.data;
  try {
    await picture.decode();
    image.width = picture.naturalWidth;
    image.height = picture.naturalHeight;
  } catch {
    image.error = 'The browser could not decode the image.';
    delete image.data;
  }
}

function Report({ page }) {
  const { base, x, issues } = analyse(page);
  return (
    <>
      <Panel title="Metadata checks">
        <p role="status">{page.finalUrl} · {issues.length ? `${issues.length} finding${issues.length === 1 ? '' : 's'}` : 'No issues found'}</p>
        {Object.entries(page.images).map(([src, image]) => imageSize(image) && (
          <p key={src} className="text-data-md">{image.width && `${image.width} × ${image.height} px · `}{imageSize(image)} · {src}</p>
        ))}
        <ul className="divide-y divide-outline">
          {issues.map(([key, level, message]) => (
            <li key={key + level} className="flex flex-wrap items-baseline gap-x-3 py-2 text-body-md">
              <span className={level === 'Tip' ? 'text-on-surface-muted' : 'text-primary-text'}>{level}</span>
              <code className="text-data-md">{key}</code>
              <span>{message}</span>
            </li>
          ))}
        </ul>
        <details>
          <summary className="cursor-pointer text-primary-text">Extracted tags ({page.tags.length})</summary>
          <Rows items={page.tags} />
        </details>
      </Panel>
      <Previews base={base} x={x} />
    </>
  );
}

export default function Social() {
  const [url, setUrl] = useState('');
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function check(event) {
    event.preventDefault();
    if (!url.trim() || busy) return;
    setBusy(true);
    setError('');
    setPage(null);
    try {
      const endpoint = apiConfig.endpoints.social;
      const result = await apiJson(buildUrl(endpoint.url, { url: url.trim().split('#')[0] }), {
        timeout: endpoint.timeout, retries: endpoint.retries,
      });
      if (result.error) setError(result.error);
      else {
        await Promise.all(Object.values(result.images).map(measure));
        setPage(result);
      }
    } catch {
      setError('The preview service is unavailable. Try again shortly.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <form onSubmit={check} className="grid grid-cols-1 gap-2">
        <Controls>
          <Field label="Public URL" inputMode="url" placeholder="https://example.com/article" value={url}
            onChange={setUrl} disabled={busy} maxLength={2048} />
          <Button type="submit" disabled={busy || !url.trim()}>{busy ? 'Checking…' : 'Check URL'}</Button>
          {(page || error) && <Button type="button" variant="outline" onClick={() => {
            setUrl('');
            setPage(null);
            setError('');
          }}>Reset</Button>}
        </Controls>
        <Note>Our server fetches the page and its social images. Avoid private links and URLs containing tokens.</Note>
        <Issue>{error}</Issue>
      </form>
      {busy ? <p role="status">Reading page metadata and images…</p> : page ? <Report page={page} /> : !error && <Draft />}
    </div>
  );
}
