import "./globals.css";

export const metadata = {
  title: "Signl — AI Stock Intelligence",
  description: "AI-powered sentiment, earnings prediction, and macro regime analysis for serious investors.",
  openGraph: {
    title: "Signl — AI Stock Intelligence",
    description: "Real-time AI analysis: sentiment, earnings predictions, and macro regime convergence.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
