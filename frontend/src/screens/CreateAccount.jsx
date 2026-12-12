import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { formatPhone } from "../../utils/formatPhone";
import { Input } from "../components/Input";
import { PasswordInput } from "../components/PasswordInput";
import { api } from "../services/api";

export function CreateAccount() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "phone" ? formatPhone(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api("POST", "/users/register", {
        body: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.replace(/\D/g, ""),
        },
      });

      toast.success("Conta criada com sucesso! Faça login para continuar.");
      navigate("/login");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-screen bg-[#E0E0E0] pt-12 pr-12 pl-12 pb-15">
      <title>Criar Conta | Emoório Henz</title>
      <meta name="description" content="Criar conta." />
      <form
        onSubmit={handleSubmit}
        className="bg-white max-w-[935px] mx-auto lg:px-30 w-full rounded-2xl flex-col pt-12 flex items-center pb-12 gap-3"
      >
        <Input
          name="name"
          value={formData.name}
          onChange={handleChange}
          label="Nome"
          placeholder="Digite seu nome"
        />
        <Input
          name="email"
          value={formData.email}
          onChange={handleChange}
          label="E-mail"
          placeholder="Digite seu e-mail"
        />
        <Input
          name="phone"
          type="tel"
          maxLength={15}
          value={formData.phone}
          onChange={handleChange}
          label="Número de celular"
          placeholder="(51) 99999-9999"
        />

        <PasswordInput
          name="password"
          value={formData.password}
          onChange={handleChange}
          label="Digite sua senha"
          placeholder="Digite sua senha"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-[#005CA1] h-14 w-63 rounded-md text-white mt-10 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Criando conta..." : "Criar conta"}
        </button>

        <div className="gap-1 flex mt-3">
          <span className="opacity-50">Já tem uma conta?</span>
          <Link to="/login" className="font-bold">
            Entre
          </Link>
        </div>
      </form>
    </div>
  );
}
