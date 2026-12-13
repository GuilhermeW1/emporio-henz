import { useLocation } from "react-router";

// Rotas onde o botão NÃO deve aparecer (ajuste conforme suas rotas)
const HIDDEN_ROUTES = ["/login", "/cadastro", "/admin"];

export function WhatsAppFloat() {
  const { pathname } = useLocation();

  const shouldHide = HIDDEN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (shouldHide) return null;

  const phone = "5551999999999"; // Coloque o número da loja com DDI (55) + DDD
  const message = encodeURIComponent(
    "Olá! Vim pelo site gostaria de saber mais sobre os produtos",
  );

  return (
    <a
      href={`https://wa.me/${phone}?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      title="Falar no WhatsApp"
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-110 hover:bg-[#20bd5a] active:scale-95"
    >
      <img src="/whatsapp-white.svg" alt="WhatsApp" className="h-7 w-7" />
    </a>
  );
}
