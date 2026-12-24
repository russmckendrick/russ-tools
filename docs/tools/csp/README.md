# CSP Builder & Analyser

Build a Content Security Policy and review its source lists.

<!-- help:start -->

## Quick start

1. Paste a policy into **Content Security Policy**.
2. Choose a **Directive**, edit **Sources** and select **Set directive**.
3. Check **Policy review** and use **Copy header** when ready.

## Try an example

Choose `img-src`, enter `'self' data:` in **Sources** and set the directive. Look for the new row. Setting a directive again replaces its previous entries. Other directives remain in the policy.

## Reading the result

Warnings cover common patterns. Review the policy against your application and test in Report-Only mode.

See the [MDN directive reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) for inheritance and fallback rules.

## Privacy

Processing stays in this tab. Opening a suggestion from the directory passes the value through temporary session storage. The tool removes it on arrival and ignores values older than a minute.

## Troubleshooting

If two sources appear as separate directives, check the separators. Use spaces between sources and a semicolon between directives.

<!-- help:end -->
