# Configuration links

[The shared codec](../../src/core/sharelink.js) stores a tool configuration
in the `config` query parameter. Anyone with the URL can read the values.
Review the fields before sharing and keep secrets out of configurations.

```js
import { generateShareableURL, parseConfigFromURL } from '@/core/sharelink';

const link = generateShareableURL(config);
const restored = parseConfigFromURL(new URLSearchParams(window.location.search));
```

`generateShareableURL` uses the current origin and path unless given a base
URL. It returns `null` if encoding fails. The parser returns `null` when
the parameter is absent or unreadable. Validate the decoded fields in the
tool before applying them. `updateURLWithConfig` accepts a search parameter
setter and replaces the current history entry by default.

## Compatibility

The writer serialises with `safeStringify`, compresses with `pako.deflate`
using the zlib wrapper and encodes the bytes as unpadded URL-safe Base64.
The reader also accepts older links containing plain Base64-encoded JSON.

Use plain objects, arrays and JSON-compatible primitives. Repeated object
references become `[Circular]`. Convert BigInt values to strings first.
See the [compatibility tests](../../src/core/sharelink.test.js) for
round trips and captured links.
