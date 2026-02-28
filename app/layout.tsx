import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Henry Wiki — Your team's brain, organized",
  description: "Simple internal wiki and knowledge base for small teams. Organize your team's knowledge with spaces, pages, and powerful search.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
