import { useEffect, useRef } from 'react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

export function SogsPage({ onScrollMenu }: { onScrollMenu: (hidden: boolean) => void }) {
  const { theme, language } = useThemeLanguage();
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const iframe = frame.current!;
    const mobile = window.matchMedia('(max-width: 639px)');
    let previous = 0;
    const update = () => {
      const y = iframe.contentWindow?.scrollY ?? 0;
      if (!mobile.matches || y < 24 || previous - y > 8) onScrollMenu(false);
      else if (y > 110 && y > previous) onScrollMenu(true);
      if (Math.abs(y - previous) > 8) previous = y;
    };
    const listen = () => iframe.contentWindow?.addEventListener('scroll', update, { passive: true });
    iframe.addEventListener('load', listen);
    mobile.addEventListener('change', update);
    listen();
    return () => {
      iframe.removeEventListener('load', listen);
      iframe.contentWindow?.removeEventListener('scroll', update);
      mobile.removeEventListener('change', update);
      onScrollMenu(false);
    };
  }, [onScrollMenu]);
  const sync = () => frame.current?.contentWindow?.postMessage(
    { type: 'demo-preferences', theme, language }, window.location.origin
  );
  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow &&
          event.data?.type === 'demo-ready') sync();
    };
    window.addEventListener('message', ready);
    sync();
    return () => window.removeEventListener('message', ready);
  }, [theme, language]);

  return (
    <iframe
      ref={frame}
      src="./onboarding/index.html"
      title={language === 'ko' ? 'SOGS 주식 · SOGH 부동산 체험' : 'Explore SOGS stocks and SOGH housing'}
      className="block w-full h-full border-0"
    />
  );
}
