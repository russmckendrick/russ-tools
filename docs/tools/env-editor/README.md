# Environment File Editor

Convert environment variables and identify duplicate or missing keys.

<!-- help:start -->

## Quick start

1. Choose the **Input format** and paste the **Environment variables**.
2. List **Required keys** separated by commas and check for missing names.
3. Choose the **Output format** and review the converted values before copying.

## Try an example

Load the dotenv example and enter `APP_NAME, PORT, REGION` under **Required keys**. The duplicate PORT uses its final value and REGION appears as missing. Choose PowerShell to see each value as a quoted assignment.

## Reading the result

Only flat string and scalar assignments are supported. Shell commands and variable references are never executed.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If a required key appears missing, compare its spelling and case with the input. Check the selected format before changing any values.

<!-- help:end -->
