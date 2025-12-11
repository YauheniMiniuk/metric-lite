import './globals.css';

export default function RootLayout({
  children,
  auth,
}: {
  children: React.ReactNode;
  auth: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>
        {/* Здесь рендерится основное приложение */}
        {children} 
        
        {/* А здесь поверх рендерится модалка, если URL совпал */}
        {auth}
      </body>
    </html>
  );
}