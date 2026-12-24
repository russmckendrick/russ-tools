# JSONPath & JMESPath Playground

Query JSON with JSONPath or try JMESPath expressions for Azure CLI.

<!-- help:start -->

## Quick start

1. Paste a valid **JSON document**.
2. Select a **Language** before editing **Expression**.
3. Check the type and contents of the **Query result** before copying.

## Try an example

Start with `$.items[*].name` to list every name. Switch to JMESPath and try `items[?active].name` to return just the names of active items. Compare the result with the original array.

## Reading the result

JSONPath returns a list of matches. Script evaluation is disabled. JMESPath may return a scalar or null.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If the expression changes, check the language selector. Switching languages resets the expression. Start with a single property and avoid script expressions.

<!-- help:end -->
