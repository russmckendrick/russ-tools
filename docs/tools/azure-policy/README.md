# Azure Policy Explorer

Search built-in policies and initiatives and prepare assignment templates.

<!-- help:start -->

## Quick start

Filter by name or category. Select a definition and edit parameter values before copying the template.

## Try an example

Search for `Allowed locations`. Select the definition, find the location parameter and replace its null value with an array such as `["uksouth"]`. Review the resulting subscription assignment. The generated template starts with enforcement disabled.

## Reading the result

Required parameters start as null. Check the target scope and configure identities and role assignments separately for remediation.

See [Azure built-in policies and initiatives](https://github.com/Azure/azure-policy/tree/master/built-in-policies) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

<!-- help:end -->
