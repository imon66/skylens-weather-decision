import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Skylens - Weather Decision Assistant',
  description: 'Your personal weather decision guide with actionable insights, comfort scores, and micro-forecasts',
  keywords: ['weather', 'forecast', 'temperature', 'skylens', 'weather assistant', 'next.js', 'react'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Google Sans with variable font support - weights 400-700, optical sizing */}
        <link 
          href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap" 
          rel="stylesheet" 
        />
        {/* Inter as fallback with full weight range */}
        <link 
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap" 
          rel="stylesheet" 
        />
        {/* Prevent flash of light theme - set dark mode immediately */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'light') {
                    document.documentElement.classList.remove('dark');
                  } else {
                    // Default to dark mode
                    document.documentElement.classList.add('dark');
                    if (!theme) localStorage.setItem('theme', 'dark');
                  }
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
        {/* Set dark background color immediately to prevent white flash */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html { background-color: #0F0F0F; }
              html:not(.dark) { background-color: #FAFAFA; }
            `,
          }}
        />
      </head>
      <body className="bg-transparent">{children}</body>
    </html>
  );
}
