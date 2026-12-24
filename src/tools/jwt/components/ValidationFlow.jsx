import { PathDiagram } from '@/components/ui/path-diagram';

/**
 * What has and has not been established about the token, in the order a
 * verifier would establish it: it parses, it names an algorithm, its time
 * claims hold now, and its signature checks out.
 *
 * The last step matters most and is the one usually skipped, so "not
 * checked" is drawn as plainly as "failed" — a decoded token is not a
 * verified one. The signature node reads straight from the result of
 * `lib/signature.js`: verified, failed, or not checked. Anything short of a
 * completed check (validation off, no key yet, an HMAC or unsigned token, a
 * key that could not be found) is "not checked", never "failed".
 *
 * @param {object} props
 * @param {object} props.analysis the tool's token analysis
 * @param {{ status: 'verified'|'failed'|'not-checked' }|null} props.signature the signature result, if any
 */
export default function ValidationFlow({ analysis, signature }) {
  if (!analysis) return null;

  const time = analysis.isExpired
    ? ['expired', 'bad']
    : analysis.isNotYetValid
      ? ['not valid yet', 'warn']
      : analysis.expiresAt
        ? ['within lifetime', 'ok']
        : ['no expiry set', 'warn'];
  const signatureNode =
    signature?.status === 'verified'
      ? ['verified', 'ok']
      : signature?.status === 'failed'
        ? ['failed', 'bad']
        : ['not checked', 'muted'];
  const unsigned = String(analysis.algorithm ?? '').toLowerCase() === 'none';

  const nodes = [
    { title: 'Format', detail: 'Three parts', tone: 'ok' },
    { title: 'Algorithm', detail: analysis.algorithm ?? 'Not stated', tone: unsigned || !analysis.algorithm ? 'bad' : 'accent' },
    { title: 'Time claims', detail: time[0], tone: time[1] },
    { title: 'Signature', detail: signatureNode[0], tone: signatureNode[1] },
  ];
  return (
    <div className="mb-4">
      <PathDiagram
        paths={[{ nodes }]}
        label="What has been established about this token"
        caption={`Signature ${signatureNode[0]}. Time claims and signature checks are independent.`}
      />
    </div>
  );
}
