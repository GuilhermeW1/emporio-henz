import { useNavigate } from "react-router";
import { ColorSnippet } from "./ColorSnippet";

export function RecentViewCard({ product }) {
  const navigate = useNavigate();

  const numericPrice = Number(product?.price ?? 1900);
  const [intPart, cents] = numericPrice.toFixed(2).split(".");
  const reais = Number(intPart).toLocaleString("pt-BR");

  const handleClick = () => {
    if (product?.id) {
      navigate(`/produto/${product.id}`, { state: { product } });
    }
  };

  return (
    <div
      onClick={handleClick}
      className="h-[374px] w-70 shrink-0 snap-start bg-[#F2F8FD] rounded-xl shadow-md shadow-gray-300 overflow-hidden cursor-pointer transition hover:shadow-lg"
    >
      <div className="relative h-70 w-70 overflow-hidden">
        <img
          src={product?.images[0]}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />

        <ColorSnippet colors={product.colors} />
      </div>

      <div className="bg-white h-[95px] flex flex-col justify-center pl-8 pr-4 items-start rounded-b-2xl">
        <span className="line-clamp-1 text-sm text-[#1D1D24]">{name}</span>
        <div className="font-bold text-[#005CA1]">
          <span className="text-2xl">R$ {reais}</span>
          <span className="text-sm align-super">,{cents}</span>
        </div>
        <span className="block text-sm text-[#005CA1]">Até 10x no cartão</span>
      </div>
    </div>
  );
}
