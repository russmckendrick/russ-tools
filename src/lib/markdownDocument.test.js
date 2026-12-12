import { expect, it } from 'vitest';
import { inspectMarkdown } from './markdownDocument';

it('checks local fragments including disambiguated headings and ignores code samples', () => {
  const { issues } = inspectMarkdown('# A\n\n# A\n\n[ok](#a-1) [bad](#b) ![](x.png)\n\n`[sample](#missing)`');
  expect(issues).toEqual([['Duplicate heading','A'],['Missing alt text','x.png'],['Missing heading','#b']]);
});

it('reports unfinished links and invalid URL syntax', () => {
  const { issues } = inspectMarkdown('[bad](https://[)\n\n[unfinished](abc');
  expect(issues.map(([label]) => label)).toEqual(expect.arrayContaining(['Malformed link','Unclosed link']));
});
