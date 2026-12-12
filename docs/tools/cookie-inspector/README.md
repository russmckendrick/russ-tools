# Cookie Inspector

Read Set-Cookie attributes, scope, expiry and browser restrictions.

<!-- help:start -->

## Quick start

Paste one Set-Cookie header per line. Values are hidden in the report.

## Try an example

Load the sample headers. The second cookie has a lifetime expressed in seconds and requests SameSite None without Secure. Use separate lines when inspecting several headers because an Expires date can contain a comma.

## Reading the result

Expiry depends on the browser clock. A missing Domain means a host-only cookie.

## Privacy

Processing stays in this tab. Opening a suggestion from the directory passes the value through temporary session storage. The tool removes it on arrival and ignores values older than a minute.

<!-- help:end -->
