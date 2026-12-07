import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export const RECENT_SEARCHES_KEY = "@emporio_henz:recent_searches";

export function SearchOverlay({ isOpen, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    async function saveRecent(saved) {
      await setRecentSearches(saved);
    }

    const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
    saveRecent(saved);

    api("GET", "/categories")
      .then((data) => setCategories(data || []))
      .catch((err) => console.error("Erro ao carregar categorias:", err));

    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Busca produtos enquanto digita (com debounce)
  useEffect(() => {
    if (!isOpen) return;
    async function setProd() {
      await setProducts([]);
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setProd();
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api(
          "GET",
          `/products?search=${encodeURIComponent(trimmed)}`,
        );
        setProducts((data || []).slice(0, 6));
      } catch (error) {
        console.error("Erro na busca:", error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, isOpen]);

  const saveRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [
      clean,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== clean.toLowerCase(),
      ),
    ].slice(0, 5);

    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    saveRecentSearch(query);
    onClose();
    navigate(`/busca?search=${encodeURIComponent(query.trim())}`);
  };

  const handleSelectTerm = (term) => {
    saveRecentSearch(term);
    onClose();
    navigate(`/busca?search=${encodeURIComponent(term)}`);
  };

  const handleSelectProduct = (product) => {
    saveRecentSearch(query || product.name);
    onClose();
    navigate(`/produtos/${product.id}`, { state: { product } });
  };

  if (!isOpen) return null;

  const filteredCategories = query.trim()
    ? categories.filter((cat) =>
        cat.name.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : categories;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden ">
      {/* Barra superior de busca */}
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-screen items-center gap-3 border-b border-gray-200 px-4 py-3"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar busca"
          className="shrink-0 p-1 text-gray-700"
        >
          <img src="/Back.svg" alt="voltar" className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center rounded-xl border border-[#005CA1] px-3 py-2">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busque por móveis para sua casa"
            className="min-w-0 flex-1 text-sm text-gray-900 outline-none placeholder:text-[#646464B2]"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca"
              className="mr-2 shrink-0 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}

          <button type="submit" aria-label="Pesquisar" className="shrink-0">
            <img src="/Busca.svg" alt="Buscar" className="h-5 w-5" />
          </button>
        </div>
      </form>

      {/* Conteúdo */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {!query.trim() ? (
          /* INPUT VAZIO: Buscas recentes + Categorias cadastradas */
          <div className="space-y-6">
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
                        onClick={() => handleSelectTerm(term)}
                        className="flex w-full items-center gap-3 text-left text-sm text-gray-700"
                      >
                        <span className="text-gray-400">↺</span>
                        <span>{term}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {recentSearches.length > 0 && filteredCategories.length > 0 && (
              <hr className="border-gray-200" />
            )}

            {filteredCategories.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-bold text-[#1D1D24]">
                  Categorias
                </h3>
                <ul className="space-y-3">
                  {filteredCategories.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTerm(cat.name)}
                        className="flex w-full items-center gap-3 text-left text-sm text-gray-700"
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
        ) : (
          /* DIGITANDO: Categorias filtradas + Produtos */
          <div className="space-y-5">
            {filteredCategories.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-bold text-[#1D1D24]">
                  Categorias
                </h3>
                <ul className="space-y-3">
                  {filteredCategories.slice(0, 3).map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTerm(cat.name)}
                        className="flex w-full items-center gap-3 text-left text-sm text-gray-700"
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

            {filteredCategories.length > 0 && products.length > 0 && (
              <hr className="border-gray-200" />
            )}

            <div>
              <h3 className="mb-3 text-sm font-bold text-[#1D1D24]">
                Produtos
              </h3>

              {loading ? (
                <p className="text-sm text-gray-400">Buscando...</p>
              ) : products.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Nenhum produto encontrado para "{query}".
                </p>
              ) : (
                <div className="space-y-3">
                  {products.map((prod) => {
                    const [intPart, cents] = (Number(prod.price) || 0)
                      .toFixed(2)
                      .split(".");
                    const reais = Number(intPart).toLocaleString("pt-BR");

                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleSelectProduct(prod)}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        <img
                          src={prod.images?.[0] || "/product/product-image.png"}
                          alt={prod.name}
                          className="h-16 w-16 shrink-0 rounded-lg bg-gray-100 object-cover"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-[#1D1D24]">
                            {prod.name}
                          </span>
                          <div className="font-bold text-[#005CA1]">
                            <span className="text-sm">R$ {reais}</span>
                            <span className="align-super text-[10px]">
                              ,{cents}
                            </span>
                          </div>
                          <span className="text-xs text-[#005CA1]">
                            Até 10x no cartão
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
