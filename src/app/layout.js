import Sidebar from "../../components/Sidebar";
import "./globals.css";

export const metadata = {
  title: "ExpenseZen Dashboard",
  description: "Admin panel for ExpenseZen",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-offwhite text-gray-800">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-4 sm:p-6 ">{children}</main>
        </div>
      </body>
    </html>
  );
}
