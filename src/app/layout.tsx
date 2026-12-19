import type { Metadata } from 'next';
import { NieveFondo } from '@/components/NieveFondo';
import './globals.css';

export const metadata: Metadata = {
  title: 'La Correspondencia de Santa',
  description:
    'Envía tu carta al Polo Norte y recibe una cálida postal de respuesta de Santa Claus.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative font-sans text-tinta fondo-papel-calido min-h-screen overflow-x-hidden">
        <NieveFondo />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
