import { Fragment, useMemo } from 'react';
import { segmentThaiText } from '../utils/thaiText';

interface ThaiTextProps {
  text: string;
  className?: string;
}

export function ThaiText({ text, className }: ThaiTextProps) {
  const tokens = useMemo(() => segmentThaiText(text), [text]);

  if (!tokens) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        const isSpace = /^\s+$/.test(token);
        if (isSpace) {
          return <Fragment key={idx}> </Fragment>;
        }
        const prevIsNonSpace = idx > 0 && !/^\s+$/.test(tokens[idx - 1]);
        return (
          <Fragment key={idx}>
            {prevIsNonSpace && <wbr />}
            <span className="inline-block whitespace-nowrap">{token}</span>
          </Fragment>
        );
      })}
    </span>
  );
}
