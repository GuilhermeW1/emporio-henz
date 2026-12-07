import { Link } from "react-router";

export function HighlightCard({ product }) {
  const { price, name, images, id } = product;
  const numericPrice = Number(price) || 0;
  const [intPart, cents] = numericPrice.toFixed(2).split(".");
  const reais = Number(intPart).toLocaleString("pt-BR");

  return (
    <Link
      to={`/produto/${id}`}
      className="h-[279px] w-46 lg:w-[291px] lg:h-[384px] bg-[#F2F8FD] rounded-xl shadow-2xl shadow-gray-300"
    >
      <div className="h-46 w-46 lg:w-[291px] lg:h-[291px]">
        <img
          src={images[0] ?? ""}
          alt={name}
          loading="lazy"
          decoding="async"
          className="object-cover w-full h-full lg:w-[291px] lg:h-[291px]  h-[184px] w-[184px]"
        />
      </div>

      <div className="bg-white h-[95px] flex flex-col justify-center pl-8 items-start rounded-b-2xl">
        <span className="block text-sm text-[#1D1D24]">{name}</span>
        <div className="font-bold text-[#005CA1]">
          <span className="text-[20px]">R$ {reais}</span>
          <span className="text-sm align-super">,{cents}</span>
        </div>
        <span className="block text-sm text-[#005CA1]">Até 10x no cartão</span>
      </div>
    </Link>
  );
}

// {Array.isArray(prod.colors) && prod.colors.length > 0 && (
//                       <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-xs">
//                         {prod.colors.slice(0, 4).map((hex, idx) => (
//                           <span
//                             key={idx}
//                             style={{ backgroundColor: hex }}
//                             className="h-3.5 w-3.5 rounded-full border border-white"
//                           />
//                         ))}
//                       </div>
//                     )}
