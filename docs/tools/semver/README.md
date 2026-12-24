# SemVer Calculator

Compare versions, explain ranges and calculate the next release.

<!-- help:start -->

## Quick start

1. Enter the installed release in **Current version**.
2. Enter another release in **Compare with** and check their order.
3. Set **Dependency range** and check which versions satisfy it.

## Try an example

Try `1.4.2` and `2.0.0` against `^1.2.3`. The first matches and the second falls outside the range. Change the range to `~1.2.3` to limit the matches to compatible patches within 1.2.

## Reading the result

Uses npm range semantics. Prereleases have special matching rules and build metadata does not affect ordering.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If a version fails to parse, enter all three parts, such as `1.2.0`. Put operators such as `^` in **Dependency range**.

<!-- help:end -->
