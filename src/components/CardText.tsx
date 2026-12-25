import { useLang } from '../i18n';
import { ThaiText } from './ThaiText';

interface CardTextProps {
  text: string;
  className?: string;
  subClassName?: string;
}

/** Shows a card's text in the chosen language; in TH+EN adds the English line under it. */
export function CardText({ text, className, subClassName }: CardTextProps) {
  const { lang, cardMain, cardSub } = useLang();
  const main = cardMain(text);
  const sub = cardSub(text);
  return (
    <>
      {lang === 'en' ? <span className={className}>{main}</span> : <ThaiText text={main} className={className} />}
      {sub && (
        <span
          lang="en"
          className={
            subClassName ??
            'block mt-1 text-[0.78em] font-medium leading-snug text-[#5F6368]'
          }
        >
          {sub}
        </span>
      )}
    </>
  );
}
