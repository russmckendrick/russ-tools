# Azure NSG Rule Analyser

Review exported security rules for overlaps, duplicates and shadowing.

<!-- help:start -->

## Quick start

Paste an NSG object or rule array. Compare earlier and later rules in each direction.

## Try an example

Load the example and read the inbound rules from top to bottom. The second repeats the first. The final rule covers a single address already included by the earlier prefix, so it is shadowed.

## Reading the result

IPv4 ranges and ports are compared locally. Tags, IPv6 and application groups are matched symbolically. The report considers pairs of rules and excludes effective routing.

See [Azure network security rule evaluation](https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

<!-- help:end -->
