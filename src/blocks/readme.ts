import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';

const printAttributes = (attributes: Record<string, number | string>) =>
  Object.entries(attributes)
    .map(([key, value]) => `${key}="${value}"`)
    .sort()
    .join(' ');

const badgeSchema: z.ZodType<Badge> = z.object({
  alt: z.string(),
  comments: z
    .object({
      after: z.string(),
      before: z.string(),
    })
    .optional(),
  href: z.string().optional(),
  src: z.string(),
});
export interface Badge {
  alt: string;
  src: string;
  comments?:
    | {
        after: string;
        before: string;
      }
    | undefined;
  href?: string | undefined;
}

export interface ReadmeProps {
  badges?: Badge[];
  defaultUsage?: string[];
  notices?: string[];
  sections?: string[];
}

export const readme: BlockWithProps<ReadmeProps> = base.createBlock({
  about: {
    name: 'README.md',
    description:
      "Creates the project's README.md, including badges, usage, and development sections.",
  },
  props: {
    badges: z.array(badgeSchema).default([]),
    defaultUsage: z.array(z.string()).default([]),
    notices: z.array(z.string()).default([]),
    sections: z.array(z.string()).default([]),
  },
  produce: ({ options, props }) => {
    const { badges, defaultUsage, notices, sections } = props;

    const explainer =
      options.documentation.readme.explainer && `\n${options.documentation.readme.explainer}\n`;

    const logo =
      options.logo && `\n<img ${printAttributes({ align: 'right', ...options.logo })}>\n`;

    const suffixes = [...notices, options.documentation.readme.footnotes].filter(
      (suffix) => typeof suffix === 'string',
    );

    return {
      files: {
        'README.md': `<h1 align="center">${options.title}</h1>

<p align="center">${formatDescription(options.description)}</p>
${(badges.length ? ['\n<p align="center">', formatBadges(badges), '</p>\n'] : []).join('\n')}${[logo, explainer].filter(Boolean).join('')}
## Usage

${options.documentation.readme.usage ?? defaultUsage.join('\n\n')}

## Development

See [\`CONTRIBUTING\`](./.github/CONTRIBUTING.md), then [\`DEVELOPMENT\`](./.github/DEVELOPMENT.md).
${[...sections, options.documentation.readme.additional]
  .filter(Boolean)
  .map((section) => `\n${section}`)
  .join('')}
${suffixes.length ? `\n${suffixes.map((suffix) => suffix.trim()).join('\n\n')}` : ''}`,
      },
    };
  },
});

const badgeSorter = (a: Badge, b: Badge) => removeEmojis(a.alt).localeCompare(removeEmojis(b.alt));

const formatBadge = (badge: Badge) => {
  const image = `<img alt="${badge.alt}" src="${badge.src}" />`;
  const tagged = badge.href ? `<a href="${badge.href}" target="_blank">${image}</a>` : image;
  const commented = badge.comments
    ? `${badge.comments.before}${tagged}${badge.comments.after}`
    : tagged;

  return `\t${commented}`;
};

const formatBadges = (badges: Badge[]) => [...badges].sort(badgeSorter).map(formatBadge).join('\n');

const formatDescription = (description: string) => {
  if (!description.includes('. ')) {
    return description;
  }

  return '\n  ' + description.replaceAll('. ', '.\n  ') + '\n';
};

const removeEmojis = (text: string) => text.replaceAll(/\p{Emoji}/gu, '').trim();
