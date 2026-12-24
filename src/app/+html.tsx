import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { staleHtmlRecoveryScript } from '@/shared/deployment';
import { STATIC_HTML_LANGUAGE } from '@/shared/i18n';
import { SplashDocument } from '@/shared/splash/SplashDocument';
import { theme } from '@/shared/theme';

const pageStyles = `
:root { color-scheme: dark; }
body { background-color: ${theme.colors.night}; }
:focus-visible { outline: 2px solid ${theme.colors.amber}; outline-offset: 2px; }
`;

/** HTML document around every statically rendered web page. */
export default function HtmlDocument({ children }: PropsWithChildren) {
  const { htmlAttributes, headNodes, bodyAttributes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang={STATIC_HTML_LANGUAGE}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: staleHtmlRecoveryScript }} />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={theme.colors.night} />
        <title>Fretmate</title>
        <ScrollViewStyleReset />
        <style>{pageStyles}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        <SplashDocument />
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
