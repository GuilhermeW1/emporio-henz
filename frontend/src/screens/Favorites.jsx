import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { getUserFolders } from "../services/folder";

export function Favorites() {
  const { id } = useParams();
  const location = useLocation();
  const { token } = useAuth();
  const navigation = useNavigate();

  const [folder, setFolder] = useState(location.state?.folder || null);
  const [loading, setLoading] = useState(!location.state?.folder);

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

  if (loading) return <p>Carregando pasta...</p>;
  if (!folder) return <p>Pasta não encontrada.</p>;

  return (
    <div className="pr-4 pl-4 lg:max-w-[1200px] lg:mx-auto">
      <div className="flex items-center pt-5 lg:hidden">
        <button type="button" onClick={() => navigation(-1)}>
          <img src="Back.svg" alt="voltar" className="h-6" />
        </button>
        <span className="text-gray-400 pl-4">Pasta de itens salvos</span>
      </div>
      <span className="pt-6 pb-6 block font-bold lg:mt-8">
        Apartamento dos sonhos{" "}
      </span>

      <div className="flex gap-3 mb-12">
        {folder.products.length > 0 ? (
          <>
            <span>folder.products[0].id</span>
          </>
        ) : (
          <>
            <span>A pasta esta vazia</span>
          </>
        )}
      </div>

      {/* TODO: colocar carocel de sugestoes */}
      <div className="lg:flex hidden flex-col">
        <hr className="w-full text-gray-200 mb-12" />
        <span>Voce tambem pode gostar</span>
      </div>
    </div>
  );
}
