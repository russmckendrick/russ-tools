# BGP & ASN Explorer

Inspect how an address, prefix or autonomous system is observed in the global routing table.

<!-- help:start -->

## Quick start

1. Enter an IPv4 or IPv6 address, CIDR prefix, or ASN such as `AS3333`.
2. Select **Explore routing**.
3. Review origin ASNs, holder, observation times and RIS visibility.
4. Inspect related or announced prefixes and the RPKI result when available.

## Visual guide

Follow an address to its covering prefix and origin AS, or start with an AS and inspect its announced prefixes. A count such as `+3 more` means some results are grouped. Check the list for the individual prefixes.

On a phone, use **Originated prefix to display** or **Route branch to display**, depending on the lookup. **All branches** restores the overview.

## Try an example

Look up `1.1.1.1`. Compare the address with the covering prefix and follow the branch to the announcing network.

## Understanding results

RIPE RIS visibility is the number of route-collector peers observing a route, not a universal reachability guarantee. Multi-origin prefixes can legitimately list more than one ASN.

## RPKI

Valid means a Route Origin Authorization covers the exact prefix length and origin ASN. Unknown means no covering ROA was found. Invalid ASN and invalid length are materially different failure modes.

## Privacy and saved data

The resource being inspected is sent to the public RIPEstat Data API. Results are not written to localStorage.

## Troubleshooting

New announcements and withdrawals can take time to reach every collector. Compare important incident findings with your own routers or another looking glass.

<!-- help:end -->
