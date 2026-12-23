import { useEffect, useRef } from 'react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

export function SogsPage() {
  const { theme, language } = useThemeLanguage();
  const frame = useRef<HTMLIFrameElement>(null);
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
