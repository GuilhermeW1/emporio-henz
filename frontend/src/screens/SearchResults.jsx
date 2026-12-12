import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { HighlightCard } from "../components/HighlightCard";
import { api } from "../services/api";

export function SearchResults() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Parâmetros ativos na URL
  const name = searchParams.get("name") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const categoryName = searchParams.get("categoryName") || "";
  // const selectedColor = searchParams.get("color") || "";
  const minPriceParam = searchParams.get("minPrice") || "";
  const maxPriceParam = searchParams.get("maxPrice") || "";
  const sortOrder = searchParams.get("sort") || "relevancia";
  const search = searchParams.get("search") || "";

  // Estados locais dos inputs de preço (só aplicam ao clicar em "Filtrar")
  const [minPriceInput, setMinPriceInput] = useState(minPriceParam);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const queryString = searchParams.toString();

  useEffect(() => {
    setMinPriceInput(minPriceParam);
    setMaxPriceInput(maxPriceParam);
  }, [minPriceParam, maxPriceParam]);

  useEffect(() => {
    api("GET", "/categories")
      .then((data) => setCategories(data || []))
      .catch((err) => console.error("Erro ao carregar categorias:", err));
  }, []);

  // Busca produtos sempre que algum filtro da URL mudar
  useEffect(() => {
    let ignore = false;

    async function fetchProducts() {
      setLoading(true);
      try {
        const apiParams = new URLSearchParams();
        if (search.trim()) apiParams.set("search", search.trim());
        if (name.trim()) apiParams.set("name", name.trim());
        if (categoryId) apiParams.set("categoryId", categoryId);
        if (minPriceParam) apiParams.set("minPrice", minPriceParam);
        if (maxPriceParam) apiParams.set("maxPrice", maxPriceParam);
        // if (selectedColor) apiParams.set("color", selectedColor);
        if (sortOrder) apiParams.set("sort", sortOrder);

        const qs = apiParams.toString();
        const data = await api("GET", qs ? `/products?${qs}` : "/products");
        if (!ignore) setProducts(data || []);
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        if (!ignore) setProducts([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      ignore = true;
    };
  }, [
    name,
    categoryId,
    minPriceParam,
    maxPriceParam,
    sortOrder,
    search,
    queryString,
  ]);

  // // Extrai cores únicas disponíveis nos produtos listados
  // const availableColors = useMemo(() => {
  //   const set = new Set();
  //   products.forEach((prod) => {
  //     if (Array.isArray(prod.colors)) {
  //       prod.colors.forEach((c) => {
  //         if (c) set.add(c);
  //       });
  //     }
  //   });
  //   return Array.from(set);
  // }, [products]);

  // Conta quantos filtros estão ativos (para o badge no mobile)
  const activeFiltersCount = [
    categoryId,
    // selectedColor,
    minPriceParam || maxPriceParam,
  ].filter(Boolean).length;

  // Handlers de filtro
  const handleToggleCategory = (cat) => {
    const next = new URLSearchParams(searchParams);
    if (String(cat.id) === categoryId) {
      next.delete("categoryId");
      next.delete("categoryName");
    } else {
      next.set("categoryId", String(cat.id));
      next.set("categoryName", cat.name);
    }
    setSearchParams(next);
  };

  // const handleToggleColor = (color) => {
  //   const next = new URLSearchParams(searchParams);
  //   if (color === selectedColor) {
  //     next.delete("color");
  //   } else {
  //     next.set("color", color);
  //   }
  //   setSearchParams(next);
  // };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);

    if (minPriceInput.trim()) next.set("minPrice", minPriceInput.trim());
    else next.delete("minPrice");

    if (maxPriceInput.trim()) next.set("maxPrice", maxPriceInput.trim());
    else next.delete("maxPrice");

    setSearchParams(next);
    setIsMobileFilterOpen(false);
  };

  const handleClearFilters = () => {
    const next = new URLSearchParams();
    if (name) next.set("name", name); // mantém apenas o termo buscado
    setSearchParams(next);
    setIsMobileFilterOpen(false);
  };

  const handleSortChange = (e) => {
    const next = new URLSearchParams(searchParams);
    next.set("sort", e.target.value);
    setSearchParams(next);
  };

  // Conteúdo reutilizado na Sidebar (Desktop) e no Drawer (Mobile)
  const renderFiltersContent = () => (
    <div className="space-y-6">
      <title>Pesquisa | Empório Henz</title>
      <meta name="description" content="Resultado da busca por termos." />
      {/* Filtro: Categoria */}
      {categories.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-bold text-[#1D1D24]">Categoria</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = String(cat.id) === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleToggleCategory(cat)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition cursor-pointer ${
                    isSelected
                      ? "border-[#99C7EB] bg-[#D9ECFA] font-medium text-[#005CA1]"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {isSelected && <span className="text-[10px]">✕</span>}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <hr className="border-gray-200" />

      {/* Filtro: Cor
      {availableColors.length > 0 && (
        <>
          <div>
            <h3 className="mb-3 text-xs font-bold text-[#1D1D24]">Cor</h3>
            <div className="flex flex-wrap gap-2.5">
              {availableColors.map((color) => {
                const isSelected = color === selectedColor;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleToggleColor(color)}
                    title={color}
                    aria-label={`Filtrar por cor ${color}`}
                    style={{ backgroundColor: color }}
                    className={`h-7 w-7 rounded-full border transition cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-[#005CA1] ring-offset-2 border-white"
                        : "border-gray-300 hover:scale-105"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <hr className="border-gray-200" />
        </>
      )} */}

      {/* Filtro: Faixa de preço */}
      <form onSubmit={handleApplyPrice} className="space-y-4">
        <h3 className="text-xs font-bold text-[#1D1D24]">Faixa de preço</h3>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              De
            </label>
            <input
              type="number"
              min="0"
              placeholder="R$ mín"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-[#1D1D24] outline-none focus:border-[#005CA1]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Até
            </label>
            <input
              type="number"
              min="0"
              placeholder="R$ máx"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-[#1D1D24] outline-none focus:border-[#005CA1]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-[#005CA1] py-2.5 text-xs font-semibold text-white transition hover:bg-[#004a82] cursor-pointer"
        >
          Filtrar
        </button>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-medium text-gray-600 hover:text-[#005CA1] cursor-pointer"
          >
            <span>✕</span>
            <span>Limpar filtros</span>
          </button>
        )}
      </form>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:py-10">
      {/* Drawer de Filtros no Mobile */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <div className="relative z-10 flex h-full w-4/5 max-w-xs flex-col bg-white p-5 shadow-2xl overflow-y-auto">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1D1D24]">Filtros</h2>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 text-gray-500"
              >
                ✕
              </button>
            </div>
            {renderFiltersContent()}
          </div>
        </div>
      )}

      {/* Layout Principal: Sidebar (Desktop) + Resultados */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block lg:border-r lg:border-gray-200 lg:pr-4">
          <h2 className="mb-5 text-lg font-bold text-[#1D1D24]">Filtros</h2>
          {renderFiltersContent()}
        </aside>

        {/* Coluna da Direita: Cabeçalho + Grid de Produtos */}
        <main className="min-w-0">
          {/* Voltar no Mobile */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-2 flex items-center gap-2 text-xs text-gray-500 lg:hidden"
          >
            <img src="/Back.svg" alt="voltar" className="h-3.5 w-3.5" />
            <span>Busca</span>
          </button>

          {/* Barra superior de resultados + Ordenação */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-sm text-[#1D1D24] lg:text-base">
              {name ? (
                <>
                  Exibindo resultados para{" "}
                  <span className="font-bold">"{name}"</span>
                </>
              ) : categoryName ? (
                <>
                  Exibindo resultados para{" "}
                  <span className="font-bold">{categoryName}</span>
                </>
              ) : search ? (
                <>
                  Exibindo resultados para{" "}
                  <span className="font-bold">{search}</span>
                </>
              ) : (
                <span className="font-bold">Todos os produtos</span>
              )}
            </h1>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              {/* Botão Filtros (Mobile) */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D24] lg:hidden"
              >
                <span className="font-semibold">Filtros</span>
                {activeFiltersCount > 0 && (
                  <span className="font-bold text-[#005CA1]">
                    ({activeFiltersCount})
                  </span>
                )}
              </button>

              {/* Ordenação */}
              <div className="flex items-center gap-2">
                <span className="text-xs  font-semibold">Ordem:</span>
                <select
                  value={sortOrder}
                  onChange={handleSortChange}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D24] outline-none focus:border-[#005CA1] cursor-pointer"
                >
                  <option value="relevancia">Relevância</option>
                  <option value="menor-preco">Menor preço</option>
                  <option value="maior-preco">Maior preço</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grid de Produtos */}
          {loading ? (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-gray-500">
              Buscando produtos...
            </div>
          ) : products.length === 0 ? (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-xl border border-gray-100 bg-gray-50/50 p-6 text-center">
              <p className="text-base font-medium text-[#1D1D24]">
                Nenhum produto encontrado com esses filtros.
              </p>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-lg bg-[#005CA1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004a82] cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-5">
              {products.map((prod) => {
                return <HighlightCard product={prod} key={prod.id} />;
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
