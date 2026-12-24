# Docker Compose Visualiser

Map services, dependencies, ports, networks and storage from Compose YAML.

<!-- help:start -->

## Quick start

1. Paste a file into **Compose YAML** or choose **Load example**.
2. Choose **Services to display** and follow the connections from a service.
3. Check ports and storage in the table, then use **Copy Mermaid** to reuse the drawing.

## Visual guide

Arrows lead from a service to its dependencies. Follow the other lines to see which resources services share.

Use **Services to display** to isolate direct connections. Phones start with the first service. Choose **All services** before copying the whole map. The table always includes every service.

## Try an example

In the sample, web depends on api. Add a service and put its name in the dependency list to add another arrow. **Copy Mermaid** exports the drawing source so you can edit it in Diagram Playground.

## Reading the result

This is a static view. Variables, external includes, profiles and overrides are not resolved.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If the map is empty, check indentation. Service names must sit directly under `services:`. For a missing connection, check the referenced name against those keys.

<!-- help:end -->
