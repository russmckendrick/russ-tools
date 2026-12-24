import DeliveryMap from './DeliveryMap';
import { useState } from 'react';
import { Panel, Editor, Rows, Grid, Note } from '@/components/ui/workbench';
import { inspectHeaders } from './lib/headers';
const example =
  'Received: from relay.test by mail.test; Mon, 01 Jun 2026 10:00:04 +0000\nReceived: from sender.test by relay.test;\n Mon, 01 Jun 2026 10:00:00 +0000\nAuthentication-Results: mail.test; spf=pass; dkim=pass; dmarc=pass\nFrom: editor@example.org\nSubject: Monthly report';
export default function EmailHeaders() {
  const [text, set] = useState('');
  const { summary, hops, auth } = inspectHeaders(text);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Raw email headers"
        value={text}
        onChange={set}
        example={example}
        placeholder="Paste the original message headers, including the Received lines"
      />
      {!text && (
        <Panel title="Example delivery journey">
          <DeliveryMap hops={inspectHeaders(example).hops} />
        </Panel>
      )}
      {text && (
        <>
          <Panel title="Delivery journey" emphasis>
            {hops.length ? (
              <>
                <DeliveryMap hops={hops} />
                <Grid headers={['Hop', 'From', 'By', 'UTC', 'Delay']} rows={hops} />
              </>
            ) : (
              <Note>No Received lines found. Paste the original headers.</Note>
            )}
            <Rows items={summary} />
          </Panel>
          <Panel title="Reported authentication">
            <Note>These claims come from the pasted headers and have not been independently verified.</Note>
            {auth.length ? (
              <Grid headers={['Source', 'Method', 'Reported result']} rows={auth} />
            ) : (
              <Note>No authentication results found.</Note>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
