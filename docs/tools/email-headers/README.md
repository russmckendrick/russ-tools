# Email Header Analyser

Trace mail hops, delivery delays and reported SPF, DKIM and DMARC results.

<!-- help:start -->

## Quick start

1. Paste **Raw email headers**, including the Received lines, or choose **Load example**.
2. Follow the **Delivery journey** from the earliest recorded handoff.
3. Compare the sender details with **Reported authentication**.

## Visual guide

Use **Delivery hops to display** to follow one or more handoffs. Each path comes from one `Received` header. Compare the receiving server on one path with the sending server on the next.

Read the UTC times in order. The delay measures the gap between recorded receipts and can include time spent in a queue.

## Try an example

Load the example and follow the relay to the receiving server. The second timestamp is four seconds later. A folded header continues on an indented line. The first empty line ends the headers and begins the ignored message body.

## Reading the result

Reported authentication results and timestamps can be forged. Negative delays may indicate clock skew.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If there is no journey, open the original message source and include its Received lines before the first blank line. A forwarded message body may omit them.

<!-- help:end -->
