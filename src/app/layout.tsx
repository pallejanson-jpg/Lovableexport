import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'My SWG',
  description: 'A digital backbone for property data.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap" rel="stylesheet" />
        
        <link rel="stylesheet" href="https://unpkg.com/devextreme@23.2.3/dist/css/dx.light.css" />
        <link rel="stylesheet" href="/vendor/assetplusviewer/assetplusviewer.css" />

        <style>{`
          .scrollbar-thin {
            scrollbar-width: thin;
            scrollbar-color: #52525b transparent;
          }
          .scrollbar-thin::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          .scrollbar-thin::-webkit-scrollbar-track {
            background: transparent;
          }
          .scrollbar-thin::-webkit-scrollbar-thumb {
            background-color: #52525b;
            border-radius: 3px;
          }
        `}</style>
      </head>
      <body className="font-sans antialiased dx-device-desktop dx-device-generic dx-theme-material dx-theme-material-typography" style={{ height: "100%", margin: "0px" }}>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
        <Toaster />

        {/* Scripts moved to the end of body to ensure DOM is ready before they execute */}
        <script src="https://unpkg.com/devextreme@23.2.3/dist/js/dx.all.js"></script>
        <script src="/vendor/assetplusviewer/assetplusviewer.umd.min.js"></script>
      </body>
    </html>
  );
}
