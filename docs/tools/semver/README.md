# SemVer Calculator

Compare versions, explain ranges and calculate the next release.

<!-- help:start -->

## Quick start

Enter two versions and a dependency range. Try a caret or tilde range to compare its boundaries.

## Try an example

Try `1.4.2` and `2.0.0` against `^1.2.3`. The first matches and the second falls outside the range. Change the range to `~1.2.3` to limit the matches to compatible patches within 1.2.

## Reading the result

Uses npm range semantics. Prereleases have special matching rules and build metadata does not affect ordering.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

<!-- help:end -->
