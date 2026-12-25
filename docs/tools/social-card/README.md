# Open Graph Preview & Linter

Check how a public page may look when shared.

<!-- help:start -->

## Quick start

1. Paste a public URL and select **Check URL**.
2. Review **Metadata checks** and open **Extracted tags** to copy the values the server found.
3. Compare the previews for Microsoft Teams, Slack, LinkedIn, Facebook, X and Discord.

## Try an example

Enter **https://russ.tools/social-card** and check the title and image. Select **Reset** and expand **Edit example text or try a local image** to experiment with a longer headline or a different crop.

## Reading the result

The [Open Graph protocol](https://ogp.me/) calls for og:title, og:type, og:url and og:image. Tips cover optional improvements such as image descriptions. Text length tips are estimates.

The previews use the first non-empty Open Graph values, falling back to the page title, hostname and HTML description. X prefers Twitter tags and uses a wide image for summary_large_image. Other card types use a compact approximation. Apps can apply different rules, use custom integrations or cache old metadata.

## Image size checks

The checker counts image bytes before encoding them for the browser. It interprets MB as 1,000,000 bytes. Our separate download cap is 5 MiB (5,242,880 bytes) per image. Beyond that cap the exact size is unknown, but the image exceeds both 5 MB checks.

- [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a521928) specifies up to 5 MB and at least 1200 × 627 pixels.
- [Archived X card guidance](https://kxdevelopers.com/blogs/open-graph-social-share-image-sizes-2026) advises under 5 MB for summary cards. X uses its own image when present.
- [Facebook](https://developers.facebook.com/documentation/sharing/best-practices) recommends a width of at least 1080 pixels for high-resolution displays.
- [Discord](https://docs.discord.com/developers/link-previews/overview) limits the entire fetch to 50 MB. This tool cannot measure Discord’s full request.
- We could not verify a separate image file limit for Facebook, Discord, [Teams](https://learn.microsoft.com/en-us/microsoftteams/platform/messaging-extensions/how-to/link-unfurling) or [Slack](https://docs.slack.dev/messaging/unfurling-links-in-messages/).

## Privacy

Check URL sends the URL including its query to the site's lookup service. It fetches the public page and up to two social images without your browser cookies. Avoid links containing secrets. Example edits and local files stay in this tab.

## Troubleshooting

The service reads the first 256 KiB of HTML without running JavaScript and reports up to 100 matching tags. Put metadata early in the page head. Use absolute public image URLs serving PNG, JPEG, WebP, GIF or AVIF for the previews. Our service stops downloading each image at 5 MiB. A skipped image may still appear in the apps. A site may block automated requests or require sign-in.

<!-- help:end -->
