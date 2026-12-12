# Email Header Analyser

Trace mail hops, delivery delays and reported SPF, DKIM and DMARC results.

<!-- help:start -->

## Quick start

Paste the original message headers, including folded Received lines. Read from the earliest recorded hop.

## Try an example

Load the example and follow the relay to the receiving server. The second timestamp is four seconds later. A folded header continues on an indented line. The first empty line ends the headers and begins the ignored message body.

## Reading the result

Reported authentication results and timestamps can be forged. Negative delays may indicate clock skew.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

<!-- help:end -->
