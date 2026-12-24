# Azure Policy Explorer

Search built-in policies and initiatives and prepare assignment templates.

<!-- help:start -->

## Quick start

1. Use **Search** to find a policy by name, then choose a **Definition**.
2. Review its effect and fill in **Assignment parameters**.
3. Check the **ARM assignment template** before copying it.

## Try an example

Search for `Allowed locations`. Select the definition, find the location parameter and replace its null value with an array such as `["uksouth"]`. Review the resulting subscription assignment. The generated template starts with enforcement disabled.

## Reading the result

Required parameters start as null. Check the target scope and configure identities and role assignments separately for remediation.

See [Azure built-in policies and initiatives](https://github.com/Azure/azure-policy/tree/master/built-in-policies) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If the template is missing, check **Assignment parameters** for null values and supply each missing value in the expected type.

<!-- help:end -->
