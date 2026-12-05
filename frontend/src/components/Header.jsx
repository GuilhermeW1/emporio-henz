import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../services/api";
import { RECENT_SEARCHES_KEY, SearchOverlay } from "./SearchOverlay"; // ajuste o caminho conforme sua pasta

// TODO: refatorar header e searchbar / overlay
export default function Header() {
  const { isAdmin } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [desktopQuery, setDesktopQuery] = useState("");
  const navigate = useNavigate();

  const [isDesktopDropdownOpen, setIsDesktopDropdownOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [categories, setCategories] = useState([]);
  const desktopSearchRef = useRef(null);

  const handleNavigate = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // Carrega categorias uma vez
  useEffect(() => {
    api("GET", "/categories")
      .then((data) => setCategories(data || []))
      .catch((err) => console.error("Erro ao carregar categorias:", err));
  }, []);

  // Sincroniza buscas recentes sempre que abrir o dropdown
  useEffect(() => {
    async function saveRecent(saved) {
      await setRecentSearches(saved);
    }
    if (!isDesktopDropdownOpen) return;
    const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
    saveRecent(saved);
  }, [isDesktopDropdownOpen]);

  // Fecha o dropdown ao clicar fora dele
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(event.target)
      ) {
        setIsDesktopDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const saveRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const current = JSON.parse(
      localStorage.getItem(RECENT_SEARCHES_KEY) || "[]",
    );
    const updated = [
      clean,
      ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 5);

    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleDesktopSearch = (e) => {
    e.preventDefault();
    const trimmed = desktopQuery.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    setIsDesktopDropdownOpen(false);
    navigate(`/busca?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectDesktopTerm = (term) => {
    setDesktopQuery(term);
    saveRecentSearch(term);
    setIsDesktopDropdownOpen(false);
    navigate(`/busca?q=${encodeURIComponent(term)}`);
  };

  const filteredDesktopCategories = desktopQuery.trim()
    ? categories.filter((cat) =>
        cat.name.toLowerCase().includes(desktopQuery.trim().toLowerCase()),
      )
    : categories;

  return (
    <>
      {/* Overlay de busca em tela cheia (Mobile) */}
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Backdrop do menu lateral mobile */}
      <div
        onClick={() => setIsMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-black transition-opacity duration-300 ${
          isMenuOpen
            ? "opacity-50 visible"
            : "opacity-0 invisible pointer-events-none"
        }`}
      ></div>

      {/* Menu lateral mobile */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-2/4 max-w-sm shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="w-full min-h-38 flex items-center justify-center bg-[#123854]">
          <img className="h-12 w-[222px]" src="/hamburger-sm-logo.png" alt="" />
        </div>

        {/* TODO: Renderizar as categorias */}
        <div className="bg-[#005CA1] h-full pt-10 pl-6 text-white">
          <div className="flex flex-col gap-6">
            <button
              onClick={() => console.log("quarto")}
              className="block font-bold text-sm w-full text-left"
            >
              Quarto
            </button>
            <button
              onClick={() => console.log("Sala")}
              className="block font-bold text-sm w-full text-left"
            >
              Sala de Estar
            </button>
            <button
              onClick={() => console.log("jantar")}
              className="block font-bold text-sm w-full text-left"
            >
              Sala de Jantar
            </button>
            <button
              onClick={() => console.log("cozinha")}
              className="block font-bold text-sm w-full text-left"
            >
              Cozinha
            </button>
            <button
              onClick={() => console.log("escritorio")}
              className="block font-bold text-sm w-full text-left"
            >
              Escritorio
            </button>
            <button
              onClick={() => console.log("banheiro")}
              className="block font-bold text-sm w-full text-left"
            >
              Banheiro
            </button>
          </div>

          <hr className="border-t border-[#fff] max-w-38 opacity-30 mt-6 pb-6" />

          <div className="gap-8 flex flex-col">
            <button
              onClick={() => handleNavigate("/salvos")}
              className="font-bold text-sm w-full text-left flex-row flex gap-3"
            >
              <img src="/Salvar.png" alt="salvos" className="h-5 w-5" />
              Salvos
            </button>

            <button
              onClick={() => handleNavigate("/sobre")}
              className="font-bold text-sm w-full text-left flex-row flex gap-3"
            >
              <img src="/Market.png" alt="sobre" className="h-5 w-5" />
              Sobre a Loja
            </button>

            <button
              onClick={() => handleNavigate("/conta")}
              className="font-bold text-sm w-full text-left flex-row flex gap-3"
            >
              <img src="/Perfil.png" alt="conta" className="h-5 w-5" />
              Minha Conta
            </button>

            <button
              onClick={() => console.log("Sair")}
              className="font-bold text-sm w-full text-left flex-row flex gap-3"
            >
              <img src="/Sair.png" alt="sair" className="h-5 w-5" />
              Sair
            </button>
          </div>
        </div>
      </div>

      {/* Header principal */}
      <header className="lg:h-[111px] lg:pt-0 h-[152px] w-full bg-[#123854] flex-col pt-4 relative z-30">
        <div className="lg:h-[77px] max-w-[380px] lg:max-w-full mx-auto w-full flex h-8 items-center justify-between">
          <button onClick={() => setIsMenuOpen(true)}>
            <img src="/Menu.png" alt="menu" className="h-6.5 w-6.5 lg:hidden" />
          </button>

          <button onClick={() => handleNavigate("/")}>
            <img
              src="/logo-small.png"
              alt="logo"
              className="w-32 h-8 lg:pl-8 lg:mt-4"
            />
          </button>

          {/* Barra de busca Desktop com Dropdown */}
          <div
            ref={desktopSearchRef}
            className="relative hidden mx-auto w-full max-w-150 lg:block mt-4"
          >
            <form
              onSubmit={handleDesktopSearch}
              className="w-full h-[45px] flex items-center justify-between bg-white rounded-lg"
            >
              <input
                type="text"
                value={desktopQuery}
                onFocus={() => setIsDesktopDropdownOpen(true)}
                onChange={(e) => {
                  setDesktopQuery(e.target.value);
                  if (!isDesktopDropdownOpen) setIsDesktopDropdownOpen(true);
                }}
                className="w-full pl-4 text-sm text-[#1D1D24] outline-none placeholder:text-[#646464B2]"
                placeholder="Busque por móveis para sua casa"
              />

              {desktopQuery && (
                <button
                  type="button"
                  onClick={() => setDesktopQuery("")}
                  aria-label="Limpar busca"
                  className="mr-2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  ✕
                </button>
              )}

              <button
                type="submit"
                aria-label="Buscar"
                className="pr-4 cursor-pointer"
              >
                <img src="/Busca.svg" alt="Busca" className="text-[#1D1D24]" />
              </button>
            </form>

            {/* Caixa branca simples logo abaixo do input */}
            {isDesktopDropdownOpen &&
              (recentSearches.length > 0 ||
                filteredDesktopCategories.length > 0) && (
                <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 rounded-xl bg-white p-6 shadow-xl">
                  <div
                    className={`grid gap-8 ${
                      recentSearches.length > 0 &&
                      filteredDesktopCategories.length > 0
                        ? "grid-cols-2"
                        : "grid-cols-1"
                    }`}
                  >
                    {/* Coluna Esquerda: Buscas recentes */}
                    {recentSearches.length > 0 && (
                      <div>
                        <h3 className="mb-3 text-sm font-bold text-[#1D1D24]">
                          Buscas recentes
                        </h3>
                        <ul className="space-y-3">
                          {recentSearches.map((term) => (
                            <li key={term}>
                              <button
                                type="button"
                                onClick={() => handleSelectDesktopTerm(term)}
                                className="flex w-full items-center gap-3 text-left text-sm text-gray-700 hover:text-[#005CA1] transition-colors cursor-pointer"
                              >
                                <span className="text-gray-400">↺</span>
                                <span>{term}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Coluna Direita: Categorias */}
                    {filteredDesktopCategories.length > 0 && (
                      <div>
                        <h3 className="mb-3 text-sm font-bold text-[#1D1D24]">
                          Categorias
                        </h3>
                        <ul className="space-y-3">
                          {filteredDesktopCategories.slice(0, 6).map((cat) => (
                            <li key={cat.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectDesktopTerm(cat.name)
                                }
                                className="flex w-full items-center gap-3 text-left text-sm text-gray-700 hover:text-[#005CA1] transition-colors cursor-pointer"
                              >
                                <img
                                  src="/Busca.svg"
                                  alt=""
                                  className="h-4 w-4 opacity-50"
                                />
                                <span>{cat.name}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
          </div>

          {/* Links de navegação */}
          <div className="lg:gap-6 gap-4 flex lg:pr-8 lg:items-center lg:mt-4">
            {isAdmin && (
              <Link
                to="/admin"
                className="lg:h-[46px] lg:flex lg:flex-col lg:items-center"
              >
                <img
                  src="/dashboard.svg"
                  alt="dashboard"
                  className="hidden lg:block h-6 w-6"
                />
                <span className="text-white text-sm hidden lg:block">
                  Dashboard
                </span>
              </Link>
            )}

            <Link
              to="/sobre"
              className="lg:h-[46px] lg:flex lg:flex-col lg:items-center"
            >
              <img
                src="/Loja.svg"
                alt="loja"
                className="hidden lg:block h-6 w-6"
              />
              <span className="text-white text-sm hidden lg:block">
                Sobre a loja
              </span>
            </Link>

            <Link
              to="/salvos"
              className="lg:h-[46px] lg:flex lg:flex-col lg:items-center"
            >
              <img src="/Salvar.png" alt="salvar" className="h-6.5 w-6.5" />
              <span className="text-white text-sm hidden lg:block">Salvos</span>
            </Link>

            <Link
              to="/conta"
              className="lg:h-[46px] lg:flex lg:flex-col lg:items-center"
            >
              <img src="/Perfil.png" alt="perfil" className="h-6.5 w-6.5" />
              <span className="text-white text-sm hidden lg:block">
                Minha conta
              </span>
            </Link>
          </div>
        </div>

        {/* Barra de busca Mobile (aciona o SearchOverlay) */}
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="lg:hidden mx-auto w-full max-w-[380px] h-[45px] flex mt-4 items-center justify-between bg-white rounded-lg text-left"
        >
          <span className="pl-4 text-sm text-[#646464B2]">
            Busque por móveis para sua casa
          </span>
          <img src="/Busca.svg" alt="Buscar" className="pr-4 text-[#1D1D24]" />
        </button>

        {/* Faixa azul inferior */}
        <div className="bg-[#007CD8] h-[34px] mt-[12px] flex w-full justify-center items-center gap-1">
          <img src="/Vector.svg" alt="cart" />
          <span className="text-white block text-sm">
            Entrega e montagem em todo Vale do Taquari
          </span>
        </div>
      </header>
    </>
  );
}
