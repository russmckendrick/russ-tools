import { useState, useEffect } from 'react';
import { StatStrip, Stat } from '@/components/ui/stat-strip';
import { Field, Panel, Controls, Issue, Note, Save } from '@/components/ui/workbench';
import { useFileUrl } from '@/lib/toolFiles';
import { raster } from '@/lib/raster';
export default function Optimiser() {
  const [file, set] = useState(),
    [format, choose] = useState('webp'),
    [width, resize] = useState('1600'),
    [quality, adjust] = useState('85'),
    [output, show] = useState(),
    [error, fail] = useState('');
  const preview = useFileUrl(output?.blob);
  useEffect(() => {
    let active = true;
    show(null);
    fail('');
    if (file) {
      if (!Number.isInteger(+width) || width < 1 || quality < 1 || quality > 100)
        fail('Choose a positive width and quality from 1 to 100.');
      else
        raster(file, format, +width, +quality / 100)
          .then((o) => {
            if (active) show(o);
          })
          .catch((e) => {
            if (active) fail(e.message);
          });
    }
    return () => {
      active = false;
    };
  }, [file, format, width, quality]);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Source image">
        <Field
          type="file"
          accept="image/jpeg,image/png,image/webp"
          label="Choose a PNG, JPEG or WebP"
          onFile={set}
        />
        <Controls>
          <Field label="Maximum width (px)" type="number" value={width} onChange={resize} />
          <Field label="Output format" options={['webp', 'jpeg', 'png']} value={format} onChange={choose} />
          {format !== 'png' && <Field label="Quality (%)" type="number" value={quality} onChange={adjust} />}
        </Controls>
        <Note>Aspect ratio is preserved. Original metadata is discarded.</Note>
        <Issue>{error}</Issue>
      </Panel>
      {output && (
        <Panel title="Optimised image" actions={<Save data={output.blob} name={'optimised.' + format} />}>
          <StatStrip compact>
            <Stat label={'Original · ' + output.original} value={file.size.toLocaleString() + ' B'} />
            <Stat
              label={output.width + ' × ' + output.height}
              value={output.blob.size.toLocaleString() + ' B'}
            />
            <Stat label="Size change" value={((output.blob.size / file.size - 1) * 100).toFixed(1) + '%'} />
          </StatStrip>
          {preview && (
            <img className="max-h-96 max-w-full object-contain" alt="Converted output" src={preview} />
          )}
        </Panel>
      )}
    </div>
  );
}
