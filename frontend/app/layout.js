import "./globals.css";
import ConditionalNavbar from "./components/ConditionalNavbar";
import LoadingOverlay from "./components/LoadingOverlay";
import { Toaster } from "react-hot-toast";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import { AuthProvider } from "./context/AuthContext";

export const metadata = {
  metadataBase: new URL("https://shimantosarkar.dev"),
  title: {
    default: "Shimanto Sarkar – Full Stack Developer | Portfolio",
    template: "%s | Shimanto Sarkar",
  },
  description:
    "Portfolio of Shimanto Sarkar — Full Stack Web Developer specializing in Next.js, Node.js, and MongoDB.",
  keywords: [
    "Shimanto Sarkar",
    "Full Stack Developer",
    "Next.js Developer",
    "Node.js Developer",
    "MERN Stack",
    "Portfolio",
    "Web Developer Bangladesh",
    "iamshimanto",
    "shimanto dev",
    "shimanto full stack developer",
    "shimanto portfolio",
    "shimanto backend developer",
    "website developer bangladesh",
    "shimantosarkar.dev",
    "shimanto mern stack developer",
    "shimanto web developer",
  ],
  other: {
    "google-site-verification": "-tvqxNUbPqTjeZD-q8IhL7_Amgf4hfoJjJ7nRxOayG8",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>
        <AuthProvider>
          <Toaster position="top-right" reverseOrder={false} />
          <LoadingOverlay />
          <ConditionalNavbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
