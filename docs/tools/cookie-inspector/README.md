# Cookie Inspector

Read Set-Cookie attributes, scope, expiry and browser restrictions.

<!-- help:start -->

## Quick start

1. Paste one response header per line into **Set-Cookie headers** or choose **Load example**.
2. Check the domain, path and flags under **Cookie attributes**.
3. Review **Findings** for each cookie before changing the server configuration.

## Try an example

Load the sample headers. The second cookie has a lifetime expressed in seconds and requests SameSite None without Secure. Use separate lines when inspecting several headers because an Expires date can contain a comma.

## Reading the result

Expiry depends on the browser clock. A missing Domain means a host-only cookie.

## Privacy

Processing stays in this tab. Opening a suggestion from the directory passes the value through temporary session storage. The tool removes it on arrival and ignores values older than a minute.

## Troubleshooting

If cookies appear merged, put each Set-Cookie header on a separate line. Splitting on commas can break an Expires date.

<!-- help:end -->
