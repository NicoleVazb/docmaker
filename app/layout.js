import './globals.css'

export const metadata = { title: 'DocMaker' }

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:wght@400;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
