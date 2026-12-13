import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { HighlightCard } from "../components/HighlightCard";
import { RecentViewCard } from "../components/RecentViewCart";
import { api } from "../services/api";
import { getUserFolders } from "../services/folder";

export function Favorites() {
  const { id } = useParams();
  const location = useLocation();
  const { token } = useAuth();
  const navigation = useNavigate();

  const [folder, setFolder] = useState(location.state?.folder || null);
  const [loading, setLoading] = useState(!location.state?.folder);
  const [products, setProducts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    if (folder && String(folder.id) === String(id)) {
      return;
    }

    async function fetchFolder() {
      try {
        setLoading(true);
        const folders = await getUserFolders(token);
        const found = folders.find((f) => String(f.id) === String(id));
        setFolder(found || null);
      } catch (error) {
        console.error("Erro ao carregar favorito:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFolder();
  }, [id, token, folder]);

  useEffect(() => {
    async function loadRelatedProducts() {
      try {
        const data = await api("GET", "/products");
        if (Array.isArray(data)) {
          setProducts(
            data.filter((item) => item.id !== Number(id)).slice(0, 4),
          );
        }
      } catch (error) {
        console.error("Falha ao carregar produtos relacionados:", error);
      }
    }

    loadRelatedProducts();
  }, [id]);

  // const handleShare = async () => {
  //   const shareData = {
  //     title: folder?.name || "Pasta de favoritos",
  //     text: `Confira minha pasta "${folder?.name}" no Empório Henz`,
  //     url: window.location.href,
  //   };

  //   if (navigator.share) {
  //     try {
  //       await navigator.share(shareData);
  //     } catch (err) {
  //       if (err.name !== "AbortError") {
  //         console.error("Erro ao compartilhar:", err);
  //       }
  //     }
  //   } else {
  //     await navigator.clipboard.writeText(window.location.href);
  //     toast.success("Link da pasta copiado!");
  //   }
  // };

  const handleRemoveProduct = async (productId) => {
    if (removingId) return;
    setRemovingId(productId);

    try {
      // Ajuste a rota abaixo caso no seu folder.js / backend o endpoint seja diferente
      await api("DELETE", `/folders/${folder.id}/products/${productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFolder((prev) => ({
        ...prev,
        products: prev.products.filter((item) => item.product.id !== productId),
      }));

      toast.success("Produto removido da pasta.");
    } catch (error) {
      console.error("Erro ao remover produto:", error);
      toast.error(error.message || "Erro ao remover produto da pasta.");
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <p className="p-6 text-zinc-500">Carregando pasta...</p>;
  if (!folder)
    return <p className="p-6 text-zinc-500">Pasta não encontrada.</p>;

  return (
    <div className="pr-4 pl-4 lg:max-w-[1200px] lg:mx-auto">
      <title>{`${folder.name} | Empório Henz`}</title>
      <meta name="description" content="Pastas de favoritos." />

      {/* Header Mobile */}
      <div className="flex items-center pt-5 lg:hidden">
        <button type="button" onClick={() => navigation(-1)}>
          <img src="/Back.svg" alt="voltar" className="h-6" />
        </button>
        <span className="text-gray-400 pl-4">Pasta de itens salvos</span>
      </div>

      {/* Título da pasta + Botões Compartilhar e Editar (estilo Figma) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-6 lg:mt-8">
        <h1 className="text-xl font-bold text-[#1D1D24]">{folder.name}</h1>

        <div className="flex items-center gap-2.5">
          {/* <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-2xs transition hover:bg-zinc-50 active:scale-95 cursor-pointer"
          >
            <span>Compartilhar</span>
            <img src="/share.svg" alt="compartilhar" className="h-4 w-4" />
          </button> */}

          {folder.products?.length > 0 && (
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition active:scale-95 cursor-pointer ${
                isEditing
                  ? "border-[#005CA1] bg-[#005CA1] text-white"
                  : "border-zinc-200 bg-white text-zinc-800 shadow-2xs hover:bg-zinc-50"
              }`}
            >
              <span>{isEditing ? "Concluir" : "Editar"}</span>
              {!isEditing && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Lista de Produtos Salvos */}
      <div className="flex flex-wrap gap-3 mb-12">
        {folder.products.length > 0 ? (
          folder.products.map((item) => {
            const prod = item.product;
            const isRemoving = removingId === prod.id;

            return (
              <div key={prod.id} className="relative">
                <HighlightCard product={prod} />

                {isEditing && (
                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleRemoveProduct(prod.id);
                    }}
                    title="Remover da pasta"
                    aria-label={`Remover ${prod.name} da pasta`}
                    className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700 active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isRemoving ? (
                      <span className="text-xs">...</span>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <span className="text-zinc-500">A pasta está vazia</span>
        )}
      </div>

      {/* Seção Recomendados */}
      <div className="lg:flex hidden flex-col">
        <hr className="w-full text-gray-200 mb-12" />

        <div className="mt-2 mb-17">
          <span className="font-bold block mb-3">Você também pode gostar</span>
          <div className="flex gap-4 overflow-x-auto px-4 pb-4 snap-x snap-mandatory scroll-pl-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:px-0 lg:[&>*:nth-child(n+5)]:hidden">
            {products.map((prod) => (
              <RecentViewCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
