# DNS Propagation Checker

Compare public DNS answers and TTLs over repeated checks.

<!-- help:start -->

## Quick start

Choose a record type and run a check. Repeat it to see which answers changed since the previous check.

## Try an example

Check `example.com` for A records, then choose **Check again**. Records may have lower remaining TTLs while the answers still agree. Changing the name or type starts a fresh history. The most recent ten checks stay visible.

## Reading the result

Different answers can reflect geography or load balancing. Two resolvers cannot confirm global propagation.

## Privacy

Running a check sends the name and record type to Google and Cloudflare. Only this open tab keeps the comparison.

<!-- help:end -->
