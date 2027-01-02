const graphemeSegmenter = new Intl.Segmenter(undefined, {
  granularity: 'grapheme',
});

const pictographicPattern = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
const keyCapPattern = /\p{Emoji}\uFE0F?\u20E3/u;

export const readEmoji = async (
  getDescription: () => Promise<string | undefined>,
): Promise<string> => {
  const description = await getDescription();

  return (
    Array.from(graphemeSegmenter.segment(description ?? ''), ({ segment }) => segment).findLast(
      (grapheme) => pictographicPattern.test(grapheme) || keyCapPattern.test(grapheme),
    ) ?? '✨'
  );
};
