import { Outlet } from "react-router";
import "./App.css";
import { Footer } from "./components/Footer";
import Header from "./components/Header";
import { WhatsAppFloat } from "./components/WhatsAppFloat";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <WhatsAppFloat />
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
