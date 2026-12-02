import React from 'react';
import './globals.css';
import { ToastProvider } from '../context/ToastContext';

export const metadata = {
  title: 'GoatExpert - Sistem Pakar Diagnosis Penyakit Kambing',
  description: 'Aplikasi diagnosis penyakit kambing menggunakan metode Certainty Factor',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}