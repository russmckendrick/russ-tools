# Entra Dynamic Group Builder

Build user or device membership rules and try sample directory objects.

<!-- help:start -->

## Quick start

1. Set **Directory object** to users or devices and choose how to **Match** conditions.
2. Choose a **Property** and **Comparison**, enter a **Value** and use **Add condition** for another test.
3. Paste an array into **Test objects** and inspect the matches before copying the **Membership rule**.

## Visual guide

Choose **Inspect test object** and follow the actual value through each comparison to **Pass** or **Fail**. Use **Conditions to display** to focus on a subset.

The caption still gives the result for the entire rule. **All conditions** needs every test to pass. **Any condition** needs just one.

## Try an example

Start with the Engineering department and add a condition for a city. Enter the same `city` property in one of the sample objects. Switch between **All conditions** and **Any condition** to check how membership changes.

## Reading the result

The local preview supports the displayed string operators and a single join type. Check the rule against Entra before use.

See [Entra dynamic membership rules](https://learn.microsoft.com/en-us/entra/identity/users/groups-dynamic-membership) for additional detail.

## Privacy

The tool processes your input in this tab. It does not upload your work or save it between visits.

## Troubleshooting

If a value appears missing, check that the test data is a JSON array and the property name matches the selected field, including its spelling.

<!-- help:end -->
