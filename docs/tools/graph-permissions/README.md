# Microsoft Graph Permission Explorer

Find permissions and consent details for a Graph operation.

<!-- help:start -->

## Quick start

1. Use **Search endpoints** to find a resource and filter by **HTTP method**.
2. Select the **Operation** that matches the request path.
3. Compare permission types and check **Also requires** for additional permissions.

## Visual guide

Use **Permission paths to display** to compare the permission types for an operation. Each path shows a permission marked least privileged and its admin consent flag.

If the source has no least-privilege markers, there are no paths to draw. Check the table for alternatives and **Also requires** even when a path is shown.

## Try an example

Choose `GET /me` and compare its delegated permissions with the permissions for `GET /users`. The first column names the scope. The consent and least privilege columns answer different questions. Review the last column for any additional requirements.

## Reading the result

Least privilege follows Microsoft’s published markers. Additional permissions, tenant policy and resource-specific requirements can apply.

See [Microsoft Graph operation mappings](https://github.com/microsoftgraph/microsoft-graph-devx-content/tree/master/permissions/new) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If an operation is missing, search for a shorter resource name, clear the method filter and compare the available path templates.

<!-- help:end -->
