import { convert } from 'html-to-text';

export const htmlToTextSafe = (raw: string): string =>
  convert(raw, {
    selectors: [
      {
        options: { ignoreHref: true },
        selector: 'a',
      },
    ],
    wordwrap: false,
  });
