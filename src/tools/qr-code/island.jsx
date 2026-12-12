import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Issue, Note, Save } from '@/components/ui/workbench';
import QRCode from 'qrcode';
const fields = {
  URL: ['URL'],
  Text: ['Text'],
  'Wi-Fi': ['Network', 'Password'],
  Contact: ['Name', 'Phone', 'Email'],
  Email: ['Email', 'Subject', 'Body'],
};
function payload(type, v) {
  const escape = (s) => (s || '').replace(/[\\;,:"]/g, '\\$&');
  if (!v[fields[type][0]]) return '';
  switch (type) {
    case 'Wi-Fi':
      return (
        'WIFI:T:' +
        v.security +
        ';S:' +
        escape(v.Network) +
        ';P:' +
        escape(v.security === 'nopass' ? '' : v.Password) +
        ';;'
      );
    case 'Contact':
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:' + escape(v.Name) + ';;;;',
        'FN:' + escape(v.Name),
        'TEL:' + escape(v.Phone),
        'EMAIL:' + escape(v.Email),
        'END:VCARD',
      ].join('\r\n');
    case 'Email':
      return (
        'mailto:' +
        v.Email +
        '?subject=' +
        encodeURIComponent(v.Subject || '') +
        '&body=' +
        encodeURIComponent(v.Body || '')
      );
    default:
      return v[type];
  }
}
export default function QR() {
  const [type, change] = useState('URL'),
    [values, set] = useState({ URL: 'https://russ.tools', security: 'WPA' }),
    [image, show] = useState(),
    [error, fail] = useState('');
  const data = payload(type, values);
  useEffect(() => {
    let active = true;
    show(null);
    fail('');
    if (data)
      Promise.all([QRCode.toString(data, { type: 'svg' }), QRCode.toDataURL(data, { width: 1024 })])
        .then(([svg, png]) => {
          if (active) show({ svg, png, data });
        })
        .catch(() => {
          if (active) fail('Shorten the content and try again.');
        });
    return () => {
      active = false;
    };
  }, [data]);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Code content">
        <Controls>
          <Field label="Type" options={Object.keys(fields)} value={type} onChange={change} />
          {type === 'Wi-Fi' && (
            <Field
              label="Security"
              options={['WPA', 'WEP', 'nopass']}
              value={values.security}
              onChange={(security) => set({ ...values, security })}
            />
          )}
        </Controls>
        {fields[type]
          .filter((k) => k !== 'Password' || values.security !== 'nopass')
          .map((k) => (
            <Field
              key={k}
              label={k}
              type={k === 'Password' ? 'password' : 'text'}
              rows={['Text', 'Body'].includes(k) ? 4 : undefined}
              value={values[k] || ''}
              onChange={(v) => set({ ...values, [k]: v })}
            />
          ))}
        <Issue>{error}</Issue>
      </Panel>
      {data && image?.data === data && (
        <Panel
          title="Scan to check"
          actions={
            <>
              <Save data={image.svg} type="image/svg+xml" name="code.svg">
                Save SVG
              </Save>
              <Button asChild>
                <a download="code.png" href={image.png}>
                  Save PNG
                </a>
              </Button>
            </>
          }
        >
          <img alt="QR code" src={image.png} className="mx-auto w-72 max-w-full" />
          <Note>Anyone with this image can read the encoded information.</Note>
        </Panel>
      )}
    </div>
  );
}
