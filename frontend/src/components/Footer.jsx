import { Link } from "react-router";

export function Footer() {
  return (
    <footer className=" bg-[rgb(18,56,84)] w-full">
      <div className="h-[500px] flex-col justify-center pl-3 pr-3 text-sm lg:hidden">
        <div className="pt-8 flex justify-center">
          <img
            src="/logo-footer.png"
            alt="logo"
            loading="lazy"
            decoding="async"
            className="max-w-[130px] max-h-[110px]"
          />
        </div>

        <span className="block text-white pt-8 pb-4 font-bold ">
          Categorias
        </span>

        <div className="text-white flex justify-between">
          <div className="flex flex-col gap-1">
            <Link to="/busca" className="block">
              Quarto
            </Link>
            <Link to="/busca" className="block">
              Sala de estar
            </Link>
            <Link to="/busca" className="blok">
              Sala de jantar
            </Link>
          </div>

          <div className="gap-1 flex flex-col">
            <Link to="/busca" className="block">
              Cozinha
            </Link>
            <Link to="/busca" className="block">
              Escritorio
            </Link>
            <Link to="/busca" className="block">
              Banheiro
            </Link>
          </div>

          <div></div>
        </div>

        <span className="block text-white pt-8 pb-4 font-bold text-sm">
          Empório Henz
        </span>

        <Link to="/sobre" className="text-white block mt-6 text-sm">
          Sobre a loja
        </Link>

        <span className="text-white block mt-4 text-sm">
          Rua General Neto, 317 - Centro, Cruzeiro do Sul - RS, 95930-000
        </span>

        <div className="flex gap-2 mt-4">
          <img
            src="/whatsapp-icon.svg"
            alt="whatsapp"
            loading="lazy"
            decoding="async"
            className="max-w-6 max-h-6"
          />
          <img
            src="/instagram-icon.svg"
            alt="instagram"
            loading="lazy"
            decoding="async"
            className="max-w-6 max-h-6"
          />
        </div>
      </div>

      {/* desktop */}
      <div className="w-full bg-[#123854] text-white py-10 hidden lg:block">
        <div className="max-w-7xl mx-auto px-6 flex flex-row items-start justify-evenly gap-12">
          <div className="shrink-0 pt-1">
            <img
              src="/logo-footer-lg.png"
              loading="lazy"
              decoding="async"
              alt="logo"
            />
          </div>

          <div className="flex gap-16 items-start">
            {/* Coluna de Categorias */}
            <div>
              <h3 className="font-bold text-base mb-4">Categorias</h3>
              <div className="flex gap-8 text-sm">
                <ul className="space-y-3">
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Quarto
                    </Link>
                  </li>
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Sala de estar
                    </Link>
                  </li>
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Sala de jantar
                    </Link>
                  </li>
                </ul>
                <ul className="space-y-3">
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Cozinha
                    </Link>
                  </li>
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Escritório
                    </Link>
                  </li>
                  <li>
                    <Link to="/busca" className="hover:underline">
                      Banheiro
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="text-sm max-w-xs">
              <h3 className="font-bold text-base mb-4">Empório Henz</h3>
              <Link to="/sobre" className="block mb-3 hover:underline">
                Sobre a loja
              </Link>
              <p className="text-gray-200 leading-relaxed mb-4">
                Rua General Neto, 317 - Centro,
                <br />
                Cruzeiro do Sul - RS, 95930-000
              </p>
              <div className="flex gap-3">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/whatsapp-icon.svg"
                  alt="whatsapp"
                  className="w-7 h-7"
                />
                <img
                  loading="lazy"
                  decoding="async"
                  src="/instagram-icon.svg"
                  alt="instagram"
                  className="w-7 h-7"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
