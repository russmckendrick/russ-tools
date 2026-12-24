# Azure Resource ID Parser

Split nested Azure IDs and copy portal links and CLI commands.

<!-- help:start -->

## Quick start

1. Paste the full path into **Resource ID** or choose **Load example**.
2. Follow the hierarchy to the target and check each resource type and name.
3. Copy the **Azure CLI (Bash)** command or choose **Open in Azure** to inspect the resource.

## Visual guide

Start at the subscription and follow the provider and parent resources to the highlighted target. In the example, the subnet belongs to the virtual network above it.

Long paths collapse intermediate levels. Use the rows below the diagram to check every segment before copying the ID.

## Try an example

Load the example and compare the two resource type rows. The parent is a virtual network and the child is a subnet. The CLI command targets the full child ID, including the subscription and resource group.

## Reading the result

The parser checks segment pairs. It does not contact Azure or confirm a resource exists.

## Privacy

Processing stays in this tab. Opening a suggestion from the directory passes the value through temporary session storage. The tool removes it on arrival and ignores values older than a minute. Opening the portal link sends the resource ID to Microsoft.

## Troubleshooting

If the parser stops at a resource type, check that a name follows it. Paste the ID beginning with a slash and remove any portal URL or query string.

<!-- help:end -->
