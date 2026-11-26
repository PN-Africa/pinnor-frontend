
import Navbar from "@/components/layout/Navbar";
import { BookingProvider } from "@/context/BookingContext";
import { MockAuthProvider } from "@/context/MockAuthContext";
import "./globals.css";

export const metadata = {
  title: "Pinnor | Book a healthcare appointment",
  description:
    "Find a healthcare provider, see available appointment times and book without the walk-in wait.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <BookingProvider>
          <MockAuthProvider>
            <Navbar />

            <main>{children}</main>
          </MockAuthProvider>
        </BookingProvider>
      </body>
    </html>
  );
}
