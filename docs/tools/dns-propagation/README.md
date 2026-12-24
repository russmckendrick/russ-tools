# DNS Propagation Checker

Compare public DNS answers and TTLs over repeated checks.

<!-- help:start -->

## Quick start

1. Enter a **DNS name** and choose a **Record type**.
2. Select **Check DNS** and compare the replies from both resolvers.
3. Use **Check again** with the same name and type to track changes over time.

## Visual guide

Follow the name to Google and Cloudflare. Each branch shows the latest status and the first returned record. Use **Resolver to display** to focus on one provider.

The comparison checks all returned records and ignores TTL differences. If the first records look identical but the results disagree, compare the remaining answers.

## Try an example

Check `example.com` for A records, then choose **Check again**. Records may have lower remaining TTLs while the answers still agree. Changing the name or type starts a fresh history. The most recent ten checks stay visible.

## Reading the result

Different answers can reflect geography or load balancing. Two resolvers cannot confirm global propagation.

## Privacy

Running a check sends the name and record type to Google and Cloudflare. Only this open tab keeps the comparison.

## Troubleshooting

If the history starts over, check whether the name or record type changed. Keep both fixed and use **Check again** for comparable samples.

<!-- help:end -->
