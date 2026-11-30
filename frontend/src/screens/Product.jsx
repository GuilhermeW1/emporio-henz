import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../components/Button";
import { RecentViewCard } from "../components/RecentViewCart";
import { api } from "../services/api";
import { addProductToFolder, getUserFolders } from "../services/folder";
const COLOR_KEYWORDS = [
  {
    keywords: [
      "marrom",
      "itauba",
      "castanho",
      "tabaco",
      "imbuia",
      "nogueira",
      "amendoa",
    ],
    hex: "#4A3023",
  },
  {
    keywords: ["carvalho", "mel", "freijo", "amadeirado", "madeira", "cedro"],
    hex: "#A58D5F",
  },
  { keywords: ["preto", "preta", "ebano", "grafite"], hex: "#1D1D24" },
  {
    keywords: ["branco", "branca", "off white", "off-white", "neve"],
    hex: "#F5F5F5",
  },
  { keywords: ["cinza", "chumbo", "prata", "inox"], hex: "#8A8D91" },
  { keywords: ["bege", "areia", "creme", "champagne"], hex: "#D9C7B2" },
  { keywords: ["azul", "marinho", "turquesa"], hex: "#005CA1" },
  { keywords: ["verde", "oliva", "musgo", "menta"], hex: "#3B6E52" },
  { keywords: ["vermelho", "bordo", "vinho", "terracota"], hex: "#8B2626" },
  { keywords: ["amarelo", "mostarda", "dourado", "ouro"], hex: "#D4A017" },
  { keywords: ["rosa", "rose", "salmao"], hex: "#D98A9C" },
];

function getColorHex(colorName = "") {
  const normalized = colorName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // remove acentos ("Itaúba" -> "itauba")

  const match = COLOR_KEYWORDS.find(({ keywords }) =>
    keywords.some((kw) => normalized.includes(kw)),
  );

  return match ? match.hex : "#CBD5E1"; // cinza neutro caso não reconheça o nome
}

// TODO: refatorar classe enorme

export function Product() {
  const { token } = useAuth();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialProduct = location.state?.product || null;

  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const carouselRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(
    initialProduct?.images?.[0] || "",
  );
  const [selectedColor, setSelectedColor] = useState(
    initialProduct?.colors?.[0] || "",
  );
  const [visibility, setVisibility] = useState(false);
  console.log(product);
  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      try {
        const data = await api("GET", `/products/${id}`);
        if (!ignore) {
          setProduct(data);
          setSelectedImage(data.images?.[0] || "");
          setSelectedColor(data.colors?.[0] || "");
        }
      } catch (error) {
        console.error("Erro ao carregar produto:", error);
        if (!ignore) {
          toast.error("Produto não encontrado.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (id) {
      loadProduct();
    }

    return () => {
      ignore = true;
    };
  }, [id]);

  const openModal = () => {
    if (!token) {
      toast.info("Faça login para salvar produtos em pastas.");
      return;
    }
    setVisibility(true);
  };

  const handleSaveProduct = async (folderId) => {
    try {
      await addProductToFolder(token, folderId, Number(id));
      toast.success("Produto adicionado com sucesso");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Erro ao adicionar o produto");
    }
    setVisibility(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-zinc-500">
        Carregando produto...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-zinc-600">
        <p>Produto não encontrado.</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg bg-[#005CA1] px-4 py-2 text-sm text-white"
        >
          Voltar
        </button>
      </div>
    );
  }

  const numericPrice = Number(product.price) || 0;
  const [intPart, cents] = numericPrice.toFixed(2).split(".");
  const intFormatted = Number(intPart).toLocaleString("pt-BR");

  const images = product.images?.length
    ? product.images
    : ["/product/product-image.png"];
  const activeImage = selectedImage || images[0];

  const currentImageIndex = Math.max(0, images.indexOf(activeImage));

  const handleCarouselScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget;
    if (!clientWidth) return;
    const index = Math.round(scrollLeft / clientWidth);
    if (images[index] && images[index] !== activeImage) {
      setSelectedImage(images[index]);
    }
  };

  const scrollToImage = (index) => {
    setSelectedImage(images[index]);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({
        left: index * carouselRef.current.clientWidth,
        behavior: "smooth",
      });
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: `Confira ${product.name}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Erro ao compartilhar:", err);
        }
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link do produto copiado!");
    }
  };

  return (
    <div className="relative lg:max-w-300 lg:mx-auto">
      {/* MOBILE */}
      <div className="relative block lg:hidden">
        {/* Botão Voltar (topo esquerdo) */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Voltar"
          className="absolute top-4 left-4 z-10 h-11 w-11 bg-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition"
        >
          <img src="/Back.svg" alt="voltar" className="w-5 h-5" />
        </button>

        {/* Botões Favoritar e Compartilhar (topo direito) */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={openModal}
            aria-label="Salvar produto"
            className="h-11 w-11 bg-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition"
          >
            <img src="/Salvar.svg" alt="salvar" className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Compartilhar produto"
            className="h-11 w-11 bg-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition"
          >
            <img src="/share.svg" alt="compartilhar" className="w-5 h-5" />
          </button>
        </div>

        {/* Faixa deslizável de imagens (Swipe) */}
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, index) => (
            <div
              key={`${img}-${index}`}
              className="w-full shrink-0 snap-center aspect-square bg-[#F2F8FD]"
            >
              <img
                src={img}
                alt={`${product.name} - foto ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Bolinhas indicadoras (centro inferior) */}
        {images.length > 1 && (
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => scrollToImage(index)}
                aria-label={`Ir para imagem ${index + 1}`}
                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                  currentImageIndex === index
                    ? "bg-[#005CA1]"
                    : "bg-zinc-600/75"
                }`}
              />
            ))}
          </div>
        )}

        {/* Contador 1/5 (canto inferior direito) */}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 z-10 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#005CA1] shadow-sm backdrop-blur-xs">
            {currentImageIndex + 1}/{images.length}
          </div>
        )}
      </div>

      <div className="pr-4 pl-4 mt-4 lg:p-0 lg:flex lg:flex-col">
        <div className="lg:flex lg:mt-8">
          {/* DESKTOP GALERIA */}
          <div className="hidden lg:flex mr-9 min-w-[784px]">
            <div className="flex gap-3 flex-col">
              {images.map((img, index) => (
                <button
                  key={`${img}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 transition ${
                    activeImage === img
                      ? "border-[#005CA1]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`miniatura ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="rounded-xl overflow-hidden ml-4 relative">
              <img
                src={activeImage}
                alt={product.name}
                className="w-[687px] h-[687px] object-cover"
              />
              <div className="absolute top-5 right-5 flex gap-2">
                <button
                  type="button"
                  className=" w-11 h-11 bg-white rounded-xl flex justify-center items-center shadow cursor-pointer"
                  onClick={openModal}
                >
                  <img src="/Salvar.svg" alt="salvar" className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="h-11 w-11 bg-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition"
                >
                  <img
                    src="/share.svg"
                    alt="compartilhar"
                    className="w-5 h-5"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* INFORMAÇÕES DO PRODUTO */}
          <div className="flex flex-col justify-between flex-1">
            <div>
              <h1 className="text-xl font-semibold text-[#1D1D24]">
                {product.name}
              </h1>

              <div className="flex flex-wrap gap-1 mt-2">
                <span className="text-sm bg-[#007CD840] p-1 rounded-sm">
                  Fabricação: <span className="font-bold">20 dias uteis</span>
                </span>
                <span className="text-sm bg-[#007CD840] p-1 rounded-sm">
                  Com entrega e montagem
                </span>
              </div>

              {product.colors?.length > 0 && (
                <div className="mt-6">
                  <span>
                    Acabamento:{" "}
                    <span className="font-bold">{selectedColor}</span>
                  </span>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {product.colors.map((color) => {
                      const hex = getColorHex(color);
                      const isSelected = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          title={color}
                          onClick={() => setSelectedColor(color)}
                          style={{
                            backgroundColor: hex,
                            outlineColor: isSelected ? hex : "transparent",
                          }}
                          className={`h-10 w-10 rounded-full border border-black/15 outline-2 outline-offset-2 transition cursor-pointer ${
                            isSelected
                              ? "scale-105"
                              : "opacity-80 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="text-[#005CA1] mt-5 mb-2">
                <span className="text-lg mr-1">R$</span>
                <span className="text-4xl font-bold">{intFormatted}</span>
                <span className="align-super">{"," + cents}</span>
              </div>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Olá! Tenho interesse no produto: ${product.name}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center bg-[#005CA1] text-white w-full h-13 rounded-lg hover:bg-[#004a82] transition"
              >
                <img
                  src="/whatsapp-icon.svg"
                  alt="whatsapp-icon"
                  className="max-w-8 max-h-7 mr-2"
                />
                Entre em contato
              </a>

              {product.characteristics?.length > 0 && (
                <div className="mt-6">
                  <span className="font-bold block mb-1">
                    Principais características
                  </span>
                  <ul className="text-gray-700 space-y-1">
                    {product.characteristics.map((item, idx) => (
                      <li key={`${item}-${idx}`}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* TODO: colocar localizacao */}
            <div className="flex gap-4 bg-[#64646433]/20 rounded-2xl border border-gray-200 mt-8 p-3 items-center">
              <img src="/product/amostras.png" alt="amostras" />
              <div className="flex flex-col gap-1">
                <span className="font-bold">Experimente as amostras</span>
                <span className="text-sm text-gray-700">
                  Visite nossa loja e conheça de perto a qualidade dos materiais
                </span>
                <a
                  href="#localizacao"
                  className="flex items-center gap-1 text-[#005CA1] text-sm font-medium"
                >
                  <img src="/localPin.png" alt="pin" />
                  Ver localização
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* DESCRIÇÃO E ESPECIFICAÇÕES */}
        <div className="lg:max-w-[784px]">
          <div className="mt-8">
            <span className="font-bold block mb-2">Descrição do produto</span>
            <p className="text-gray-700 whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {product.productSpecs?.length > 0 && (
            <div className="mt-6 text-sm">
              <table className="w-full lg:border-collapse">
                <tbody>
                  {product.productSpecs.map((spec, idx) => (
                    <tr
                      key={`${spec.label}-${idx}`}
                      className={`py-2 transition-colors ${
                        idx % 2 === 0 ? "bg-white" : "bg-gray-200"
                      }`}
                    >
                      <td className="p-2 font-medium lg:w-1/2">{spec.label}</td>
                      <td className="p-2 lg:w-1/2">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-8 mb-17">
          <span className="font-bold block mb-1">Você também pode gostar</span>
          <RecentViewCard />
        </div>
      </div>

      <SaveModal
        isOpen={visibility}
        onClose={() => setVisibility(false)}
        onClick={handleSaveProduct}
      />
    </div>
  );
}

function SaveModal({ isOpen, onClose, onClick }) {
  const { token } = useAuth();
  const [folders, setFolders] = useState([]);

  useEffect(() => {
    if (!isOpen || !token) return;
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
  }, [isOpen, token]);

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

        <h2 className="text-xl font-bold text-gray-900 mb-6">Salvar produto</h2>

        {folders.map((folder) => (
          <button
            key={folder.id}
            type="button"
            onClick={() => onClick(folder.id)}
            className="flex w-full items-center justify-between border border-gray-300 rounded-2xl pr-4 mb-4 cursor-pointer hover:bg-gray-50"
          >
            <img src="/saveFavorite.png" alt="favoriteImage" />
            <span className="font-bold">{folder.name}</span>
            <img src="/plusBlue.svg" alt="mais" />
          </button>
        ))}

        <div className="flex flex-col gap-2">
          <Button
            imgPath={"/plus.svg"}
            onClick={() => console.log("criar pasta")}
          >
            Criar pasta
          </Button>
        </div>
      </div>
    </div>
  );
}
