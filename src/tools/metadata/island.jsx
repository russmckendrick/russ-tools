import { useState, useRef } from 'react';
import { Field, Panel, Rows, Issue, Note, Save } from '@/components/ui/workbench';
import { raster } from '@/lib/raster';
async function inspect(file) {
  if (file.size > 40000000) throw Error('Choose a file smaller than 40 MB.');
  if (file.type === 'application/pdf') {
    const { PDFDocument, PDFName } = await import('pdf-lib');
    const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
    const rows = [
      'Title',
      'Author',
      'Subject',
      'Keywords',
      'Creator',
      'Producer',
      'CreationDate',
      'ModificationDate',
    ]
      .map((k) => [k, doc['get' + k]()])
      .filter((r) => r[1]);
    rows.push(
      ['Pages', doc.getPageCount()],
      ['Catalogue XMP', doc.catalog.has(PDFName.of('Metadata')) ? 'Present' : 'Absent'],
    );
    const ref = doc.catalog.get(PDFName.of('Metadata'));
    doc.catalog.delete(PDFName.of('Metadata'));
    if (ref) doc.context.delete(ref);
    const info = doc.context.trailerInfo.Info;
    if (info) doc.context.delete(info);
    delete doc.context.trailerInfo.Info;
    return { rows, blob: new Blob([await doc.save()], { type: file.type }), name: 'properties-removed.pdf' };
  }
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error('Use a JPEG, PNG, WebP or PDF.');
  const exifr = await import('exifr');
  const metadata = await exifr.parse(file, { iptc: true, xmp: true, exif: true, gps: true });
  const { blob, original } = await raster(file);
  return {
    rows: [
      ['Dimensions', original],
      ...Object.entries(metadata ?? {}).map(([k, v]) => [
        k,
        v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v).slice(0, 500) : v,
      ]),
    ],
    blob,
    name: 'pixels.png',
  };
}
export default function Metadata() {
  const [result, show] = useState(),
    [error, fail] = useState(''),
    [busy, wait] = useState(false);
  const seq = useRef(0);
  async function read(file) {
    const key = ++seq.current;
    show(null);
    fail('');
    wait(!!file);
    if (!file) return;
    try {
      const data = await inspect(file);
      if (key === seq.current) show(data);
    } catch (e) {
      if (key === seq.current) fail(e.message);
    } finally {
      if (key === seq.current) wait(false);
    }
  }
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Inspect a file">
        <Field
          label="JPEG, PNG, WebP or PDF"
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          onFile={read}
        />
        <Note>
          Photos are re-encoded as PNG. PDF cleanup removes document properties and catalogue XMP only. Check
          annotations, attachments and visible content separately. Editing invalidates digital signatures.
        </Note>
        {busy && <p role="status">Reading file…</p>}
        <Issue>{error}</Issue>
      </Panel>
      {result && (
        <Panel
          title="Original properties"
          actions={
            <Save name={result.name} data={result.blob}>
              Save cleaned copy
            </Save>
          }
        >
          <Rows items={result.rows} />
        </Panel>
      )}
    </div>
  );
}
