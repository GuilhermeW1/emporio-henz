import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HighlightCard } from "../components/HighlightCard";
import { RecentViewCard } from "../components/RecentViewCart";
import { SectionCard } from "../components/SectionCard";
import { api } from "../services/api";

export function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    async function getCategories() {
      try {
        const [categoryData, productData] = await Promise.all([
          api("GET", "/categories"),
          api("GET", "/products"),
        ]);

        setProducts(productData.slice(0, 4));
        setCategories(categoryData);
      } catch (error) {
        console.error("Falha ao carregar categorias", error);
      }
    }

    getCategories();
  }, []);

  function handleCategoryClick(category) {
    navigate(`/busca?categoryName=${encodeURIComponent(category.name)}`);
  }

  return (
    <>
      <div className="h-94 lg:h-100 bg-[#007CD840] flex relative overflow-hidden ">
        <div className="w-full max-w-7xl mx-auto px-6 h-full flex lg:items-center items-start justify-between relative overflow-hidden">
          <div className="z-20 py-6 lg:pl-19 sm:p-0">
            <h1 className="text-[26px]/6.5 text-[#123854]">
              Móveis para <br /> <span className="font-bold">transformar</span>{" "}
              <br />o seu lar
            </h1>

            <div className="hidden w-[330px] h-[102px] bg-white rounded-2xl lg:flex items-center justify-center mt-11">
              <img
                src="/hero-card.svg"
                alt="hero-card"
                fetchPriority="high"
                className="w-[294px] h-[73px]"
              />
            </div>
          </div>

          {/* mobile */}
          <div className="flex lg:hidden">
            <img
              src="/background-blue.png"
              alt="fundo"
              fetchPriority="high"
              className="absolute bottom-8 right-0 z-0"
            />
            <img
              src="/chair.png"
              alt="cadeira"
              fetchPriority="high"
              className="absolute right-0.5 -bottom-7"
            />
          </div>

          {/* desktop */}
          <div className="hidden lg:flex">
            <img
              src="/hero-background-lg.png"
              alt="fundo"
              fetchPriority="high"
              className="absolute bottom-0 right-0 z-0 object-contain"
            />
            <img
              src="/hero-img-lg.png"
              alt="cadeira desktop"
              fetchPriority="high"
              className="absolute right-26 -bottom-4"
            />
          </div>
        </div>
      </div>

      <div className="relative -mt-10  max-w-[1200px] mx-auto px-3 lg:px-0">
        <div className="flex flex-wrap gap-3 justify-center">
          {categories.map((category) => {
            return (
              <SectionCard
                key={category.id}
                name={category.name}
                imgPath={category.imageUrl}
                onClick={() => handleCategoryClick(category)}
              />
            );
          })}
        </div>

        <hr className="border-t border-[#6464644D] my-12 lg:hidden" />

        <span className="mb-3 block lg:my-12 font-bold">Destaques</span>

        <div className="flex flex-wrap gap-3 justify-center">
          {products.length > 0 ? (
            products.map((product) => {
              return <HighlightCard product={product} key={product.id} />;
            })
          ) : (
            <div>
              <span>Nenhum produto encontrado</span>
            </div>
          )}
        </div>

        <hr className="border-t border-[#6464644D] my-12" />

        <section className="mx-auto w-full max-w-[1200px] py-6">
          <h2 className="mb-4 px-4 text-base font-bold text-[#1D1D24] lg:px-0 lg:text-xl">
            Mais relevantes
          </h2>

          {/* Mobile: carrossel horizontal com snap | Desktop: linha fixa sem scroll (máx. 4 cards) */}
          <div className="flex gap-4 overflow-x-auto px-4 pb-4 snap-x snap-mandatory scroll-pl-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden  lg:overflow-visible lg:px-0 lg:[&>*:nth-child(n+5)]:hidden">
            {products.map((prod) => (
              <RecentViewCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
