# Email DNS Analyser

Check the DNS records that control mail delivery, authentication and transport policy for a domain.

<!-- help:start -->

## Quick start

1. Enter the mail domain, without an email address or URL.
2. Optionally enter a DKIM selector such as `selector1`.
3. Select **Analyse mail DNS**.
4. Review the evidence under Mail routing, SPF, DMARC, DKIM, MTA-STS and TLS reporting.

## Visual guide

Follow SPF and DKIM towards DMARC. Each check shows its highest-severity finding. Read the section below for other findings, including any limits on the check.

On a phone, use **Mail check to display** to focus on one check or **All checks** to restore the overview.

## Try an example

Check `example.com` and compare the MX and SPF sections. One describes where mail arrives and the other describes which senders the domain authorises.

## Understanding findings

- Errors identify invalid or conflicting policy, such as multiple SPF records or an include loop.
- Warnings identify absent policy or configurations that deserve review.
- Informational findings describe optional transport and reporting signals.
- Success means the named record passed the check shown; it is not an end-to-end deliverability guarantee.

The Mail routing section also names the email provider inferred from MX host signatures, including security gateways such as Proofpoint or Mimecast. When mail is routed through a gateway, the SPF include graph is used to suggest the mailbox provider behind it. Hosts that match no known signature are reported as custom or self-hosted.

## SPF and DKIM limits

The SPF check follows include and redirect references and counts DNS-producing mechanisms across that graph. DKIM selectors cannot be discovered reliably from DNS, so the key check runs only when you provide a selector.

## Privacy and saved data

DNS names are queried through Google Public DNS over HTTPS. No message content is requested, uploaded or stored, and the tool writes nothing to localStorage.

## Troubleshooting

Enter the organizational mail domain rather than a host name from an MX record. If a selector is not found, confirm it from the sending service or a signed message header.

<!-- help:end -->
