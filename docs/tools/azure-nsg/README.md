# Azure NSG Rule Analyser

Review exported security rules for overlaps, duplicates and shadowing.

<!-- help:start -->

## Quick start

1. Paste an NSG object or rule array into **Exported NSG JSON**, or choose **Load example**.
2. Check inbound and outbound paths separately, starting with the lowest priority number.
3. Use **Findings** to compare a flagged rule with the earlier rule that triggered it.

## Visual guide

Read each path from source through the rule to its destination. Lower priority numbers come first. The arrows show configured conditions, so even a deny rule has a path. They cannot tell you whether a connection succeeds.

Use **Inbound rules to display** or **Outbound rules to display** to move through the rules. Each direction shows up to five paths at once, or one vertical path on a phone. A flagged rule shows one finding. The table keeps the full labels and all findings.

## Try an example

Choose **Load example**. At priority 100, **Web** allows TCP traffic from `192.0.2.0/24` to port 443. **Web copy** repeats it at 200. **Specific** denies `192.0.2.10` at 300, but that address already matches **Web**. The first match explains the shadowing warning.

## Reading the result

IPv4 ranges and ports are compared locally. Tags, IPv6 and application groups are matched symbolically. The report considers pairs of rules and excludes effective routing.

See [Azure network security rule evaluation](https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If a rule seems missing, check the direction and the range shown above the paths. Search the full table for the rule name. If nothing loads, check that the export contains rule objects.

<!-- help:end -->
