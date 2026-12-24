import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { staleHtmlRecoveryScript } from '@/shared/deployment';
import { STATIC_HTML_LANGUAGE } from '@/shared/i18n';
import { theme } from '@/shared/theme';

const pageStyles = `body { background-color: ${theme.colors.cream}; }`;

/** HTML document around every statically rendered web page. */
export default function HtmlDocument({ children }: PropsWithChildren) {
  const { htmlAttributes, headNodes, bodyAttributes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang={STATIC_HTML_LANGUAGE}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: staleHtmlRecoveryScript }} />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={theme.colors.cream} />
        <title>Fretmate</title>
        <ScrollViewStyleReset />
        <style>{pageStyles}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
