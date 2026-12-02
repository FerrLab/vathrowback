import { Fragment, type ReactNode } from 'react';
import { fill } from '@/lib/format';

/**
 * Two ways to put more than plain text into a translated sentence.
 * Translators keep writing whole sentences; the components add the parts.
 */

/**
 * A sentence whose {placeholders} become elements, such as links or a bold number:
 * <Interpolate text="{count} pilots in the queue" values={{ count: <strong>128</strong> }} />
 */
export function Interpolate({ text, values }: { text: string; values: Record<string, ReactNode> }) {
  return (
    <>
      {text.split(/(\{\w+\})/).map((part, index) => {
        const key = /^\{(\w+)\}$/.exec(part)?.[1];
        return <Fragment key={index}>{key !== undefined && key in values ? values[key] : part}</Fragment>;
      })}
    </>
  );
}

const TAG_CLASSES = {
  b: 'font-bold text-white',
  code: 'font-mono font-bold text-white',
  em: 'tb-text-gradient',
};

const TAG_PATTERN = /<(b|code|em)>(.*?)<\/\1>/g;

interface RichTextProps {
  /** A translated sentence. It may mark parts with <b>, <code> or <em>. */
  text: string;
  /** Values for the {placeholders}. */
  values?: Record<string, string | number>;
}

/**
 * A sentence with emphasis marked by the translator: <b>bold</b>, <code>aviation data</code>
 * (mono) and <em>gradient</em>. Placeholders are filled after the tags are read, so data is
 * never read as a tag.
 */
export function RichText({ text, values = {} }: RichTextProps) {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(TAG_PATTERN)) {
    const [whole, tag, inner] = match;
    const start = match.index ?? 0;
    const Element = tag === 'em' ? 'span' : 'strong';

    if (start > cursor) parts.push(fill(text.slice(cursor, start), values));
    parts.push(
      <Element key={start} className={TAG_CLASSES[tag as keyof typeof TAG_CLASSES]}>
        {fill(inner, values)}
      </Element>,
    );
    cursor = start + whole.length;
  }

  if (cursor < text.length) parts.push(fill(text.slice(cursor), values));

  return <>{parts}</>;
}
