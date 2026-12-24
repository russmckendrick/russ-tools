# Azure Resource Naming Tool

<!-- help:start -->

## Quick start

1. Replace **shop** with your workload. Choose the environment and region, then enter an optional instance number. **Reset** restores the example.
2. Choose **Add resources**. Search for a service, abbreviation or Terraform identifier. Select individual types or choose a workload group and **Add group**. Choose **Done** to return.
3. Check each name as you type. Remove unwanted rows with the cross, or use **Clear all** to start a new selection.
4. Copy an individual name or use **Copy all**, **CSV** or **Excel**. When any row has an error, only valid names are copied or exported.

## Try an example

Replace `shop` with `store` in the default example. Compare the separators in the resource group and storage account names. **Reset** restores the original workload.

## Naming pattern

The default example makes `rg-shop-dev-uks-001` for a resource group and `stshopdevuks001` for a storage account. Both names use the same workload, environment, region and instance.

- Names use lowercase. Spaces and underscores become hyphens where supported. Types such as storage accounts join the parts without separators.
- **Instance** accepts up to five digits and preserves leading zeroes. Leave it blank to skip it.
- Expand **Prefix, suffix and random characters** to put a prefix before the type or a suffix at the end. Random characters go before the suffix and stay the same until you shuffle them or change their count.
- Use **Omit environment** or **Omit region** to leave a component out of every row. The tool never truncates a long name to fit.
- Repeated names can be intentional across different scopes. Check where each name must be unique.

## Rules and regions

The catalogue combines [Azure CAF provider definitions](https://github.com/aztfmod/terraform-provider-azurecaf) ([MIT licence](/data/azure/azurecaf-LICENSE.txt)) with [Microsoft abbreviation recommendations](https://learn.microsoft.com/azure/cloud-adoption-framework/ready/azure-best-practices/resource-abbreviations) and [Azure naming restrictions](https://learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules) for mapped services. Some types use community conventions. For virtual machines, check the computer name limit for the chosen operating system.

The public list comes from [Azure Regions](/azure-regions). The short codes are local conventions. New regions without a short code use their programmatic name. Other and legacy regions remain available for existing configurations.

Validation checks the bundled patterns and lengths. It cannot establish availability, permission to deploy, reserved words or support for a service in a region.

## Saved names and privacy

**Save** keeps the most recent ten sets in this browser. Open **Saved** to copy an original set, load its settings under the current rules or delete it. Older configurations can produce different names when abbreviations change.

**Share** copies a link containing your settings, including any random values. Anyone with the link can read the settings. Keep confidential data out of shared names. Generation and exports run locally without an Azure lookup.

## Troubleshooting

If a separator disappears, compare the resource rules. Storage accounts allow only lowercase letters and digits. Shorten the workload if a generated name exceeds its limit.

<!-- help:end -->

Run `pnpm refresh:azure-naming` to update the catalogue. The refresh rejects removed identifiers until a maintainer reviews the change. Keep aliases in `src/utils/azure/resource-definitions.js` for renamed identifiers. The provider licence is in `public/data/azure/azurecaf-LICENSE.txt`.
