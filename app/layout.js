import './globals.css';

export const metadata = {
  title: 'Arhiva 09 — Escape Room',
  description: 'Explorează trei niveluri 3D la persoana întâi, descifrează indiciile și deblochează ieșirea.',
};

export const viewport = { viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return <html lang="ro"><body>{children}</body></html>;
}
