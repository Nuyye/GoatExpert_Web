import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import MainLayout from "@/components/MainLayout";

export const metadata = {
  title: "GoatExpert - Sistem Pakar Diagnosis Penyakit Kambing",
  description:
    "Sistem Pakar Diagnosa Penyakit Kambing Menggunakan Metode Certainty Factor pada SMK Salafiyah Syafi'iyah",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <MainLayout>{children}</MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}