import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../components/Button";
import { api } from "../services/api";
import { createFolder, getUserFolders } from "../services/folder";

export function Saved() {
  const { user, token } = useAuth();

  const [visibility, setVisibility] = useState(false);
  const navigation = useNavigate();
  const [folders, setFolders] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!token || !user) return;
    let ignore = false;

    async function load() {
      try {
        const data = await getUserFolders(token);
        if (!ignore) setFolders(data);
      } catch (error) {
        console.error("Erro ao carregar pastas:", error);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [token, user]);

  // Fecha o menu de 3 pontinhos ao clicar fora
  useEffect(() => {
    if (!openMenuId) return;
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, [openMenuId]);

  const load = useCallback(async () => {
    const data = await getUserFolders(token);
    setFolders(data);
  }, [token]);

  const handleCreateFolder = useCallback(
    async (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        toast.warning("Digite um nome para a pasta.");
        return;
      }

      try {
        await createFolder(token, trimmed);
        await load();
        setVisibility(false);
        toast.success("Pasta criada com sucesso!");
      } catch (error) {
        toast.error(error.message || "Erro ao criar pasta.");
      }
    },
    [token, load],
  );

  const confirmDeleteFolder = async (folder) => {
    if (deletingId) return;
    setDeletingId(folder.id);

    try {
      await api("DELETE", `/folders/${folder.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFolders((prev) => prev.filter((item) => item.id !== folder.id));
      toast.success("Pasta excluída com sucesso.");
    } catch (error) {
      console.error("Erro ao excluir pasta:", error);
      toast.error(error.message || "Erro ao excluir a pasta.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteFolder = (folder) => {
    setOpenMenuId(null);

    toast.warning(
      ({ closeToast }) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Excluir a pasta <strong>"{folder.name}"</strong>?
          </p>
          <div className="flex justify-end gap-2 mt-1">
            <button
              type="button"
              onClick={closeToast}
              className="rounded-lg bg-white/20 px-3 py-1 text-xs font-semibold hover:bg-white/30 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                closeToast();
                confirmDeleteFolder(folder);
              }}
              className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 transition cursor-pointer"
            >
              Excluir
            </button>
          </div>
        </div>
      ),
      {
        toastId: `delete-folder-${folder.id}`,
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      },
    );
  };
  return (
    <div className="pr-4 pl-4 lg:max-w-300 lg:flex lg:flex-col lg:w-full lg:mx-auto">
      <title>Favoritos | Empório Henz</title>
      <meta name="description" content="Pastas de favoritos." />

      <div className="flex items-center pt-5">
        <button type="button" onClick={() => navigation(-1)}>
          <img src="/Back.svg" alt="voltar" className="h-6" />
        </button>
        <span className="text-gray-400 pl-4">Todos os itens salvos</span>
      </div>

      <div className="flex flex-col pt-7 pb-8">
        <span className="font-bold text-2xl">Salvos</span>
        <span>
          Organize seus produtos salvos em pastas para acessar depois.
        </span>
      </div>

      <div className="flex gap-3 flex-wrap">
        {!user && (
          <div className="mb-4">
            <span>Logue para criar e gerenciar seus favoritos</span>
          </div>
        )}

        {folders &&
          folders.map((item) => {
            const isDefault = item.name === "Favoritos";
            const isMenuOpen = openMenuId === item.id;

            return (
              <div
                key={item.id}
                className="relative w-full mb-4 lg:max-w-[380px]"
              >
                <Link
                  to={`/favoritos/${item.id}`}
                  state={{ folder: item }}
                  className="flex gap-5 relative w-full h-35 border rounded-2xl border-gray-200 hover:border-gray-300 transition overflow-hidden"
                >
                  <img
                    src="/favoriteImg.png"
                    alt="img"
                    className="h-full object-cover"
                  />
                  <div className="flex-col pr-10">
                    <span className="block font-bold text-lg pt-5">
                      {item.name}
                    </span>
                    {isDefault && (
                      <span className="block pt-1 text-sm text-gray-500">
                        Pasta padrão
                      </span>
                    )}

                    <span className="block pt-8 text-[#005CA1]">
                      {item.products?.length || 0} itens
                    </span>
                  </div>
                </Link>

                {/* Botão dos 3 pontinhos (fora do Link ou com stopPropagation) */}
                {!isDefault && (
                  <div className="absolute top-3 right-2 z-10">
                    <button
                      type="button"
                      aria-label="Opções da pasta"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenMenuId((prev) =>
                          prev === item.id ? null : item.id,
                        );
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 transition cursor-pointer"
                    >
                      <img src="/treDots.svg" alt="Opções" />
                    </button>

                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 mt-1 w-40 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg z-20"
                      >
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDeleteFolder(item)}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-50"
                        >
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
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                          </svg>
                          <span>
                            {deletingId === item.id
                              ? "Excluindo..."
                              : "Excluir pasta"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

        {folders.length < 1 && (
          <span className="pb-4 font-semibold">Nenhuma pasta encontrada</span>
        )}
      </div>

      {!user ? (
        <Button
          text="Login"
          className="mb-12"
          onClick={() => navigation("/login")}
        />
      ) : (
        <Button
          imgPath="/plus.svg"
          text="Criar pasta"
          className="mb-12"
          onClick={() => setVisibility(true)}
        />
      )}

      <CreateFolderModal
        isOpen={visibility}
        onClose={() => setVisibility(false)}
        onCreate={handleCreateFolder}
      />
    </div>
  );
}

function CreateFolderModal({ isOpen, onClose, onCreate }) {
  const [folderName, setFolderName] = useState("Apartamento dos sonhos");
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-500 hover:text-gray-700"
          aria-label="Fechar"
        >
          <img src="/close.svg" alt="fechar" />
        </button>

        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Criar uma pasta
        </h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nome da pasta
          </label>
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#005CA1]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={() => onCreate(folderName)}>Criar pasta</Button>

          <button
            type="button"
            onClick={onClose}
            className="w-full text-gray-700 font-semibold py-2 hover:text-gray-900"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
