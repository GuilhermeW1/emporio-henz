// import { useState } from "react";
// import { toast } from "react-toastify";
// import { useAuth } from "../../../context/AuthContext.jsx";
// import { api } from "../../services/api";

// export function ProductModal({ product, categories, onClose, onSaved }) {
//   const isEditing = !!product;
//   const { token } = useAuth();

//   // Campos básicos
//   const [name, setName] = useState(product?.name || "");
//   const [description, setDescription] = useState(product?.description || "");
//   const [price, setPrice] = useState(product?.price ?? "");

//   // Categorias selecionadas (array de IDs numéricos)
//   const [selectedCategoryIds, setSelectedCategoryIds] = useState(
//     product?.categories?.map((c) => c.id) || [],
//   );

//   // Imagens já existentes (URLs) + novos arquivos selecionados
//   const [existingImages, setExistingImages] = useState(product?.images || []);
//   const [newFiles, setNewFiles] = useState([]); // [{ file, preview }]

//   // Arrays opcionais (cores, características, especificações)
//   const [colors, setColors] = useState(product?.colors || []);
//   const [colorInput, setColorInput] = useState("");

//   const [characteristics, setCharacteristics] = useState(
//     product?.characteristics || [],
//   );
//   const [charInput, setCharInput] = useState("");

//   const [productSpecs, setProductSpecs] = useState(product?.productSpecs || []);
//   const [specLabel, setSpecLabel] = useState("");
//   const [specValue, setSpecValue] = useState("");

//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");

//   const totalImagesCount = existingImages.length + newFiles.length;

//   // Toggle de categoria
//   function toggleCategory(catId) {
//     setSelectedCategoryIds((prev) =>
//       prev.includes(catId)
//         ? prev.filter((id) => id !== catId)
//         : [...prev, catId],
//     );
//   }

//   // Seleção de múltiplas imagens (máx 5 no total)
//   function handleFilesChange(e) {
//     const files = Array.from(e.target.files);
//     if (!files.length) return;

//     const availableSlots = 5 - totalImagesCount;
//     if (availableSlots <= 0) {
//       toast.warning("Limite máximo de 5 imagens atingido.");
//       return;
//     }

//     const accepted = files.slice(0, availableSlots).map((file) => ({
//       file,
//       preview: URL.createObjectURL(file),
//     }));

//     if (files.length > availableSlots) {
//       toast.warning(
//         `Apenas ${availableSlots} imagem(ns) foram adicionadas (máximo 5).`,
//       );
//     }

//     setNewFiles((prev) => [...prev, ...accepted]);
//     e.target.value = "";
//   }

//   function removeExistingImage(index) {
//     setExistingImages((prev) => prev.filter((_, i) => i !== index));
//   }

//   function removeNewFile(index) {
//     setNewFiles((prev) => prev.filter((_, i) => i !== index));
//   }

//   // Handlers de Cores
//   function handleAddColor() {
//     const trimmed = colorInput.trim();
//     if (!trimmed) return;

//     const exists = colors.some(
//       (c) => c.trim().toLowerCase() === trimmed.toLowerCase(),
//     );
//     if (exists) {
//       toast.warning("Essa cor já foi adicionada.");
//       return;
//     }

//     setColors((prev) => [...prev, trimmed]);
//     setColorInput("");
//   }

//   // Handlers de Características
//   function handleAddCharacteristic() {
//     const trimmed = charInput.trim();
//     if (!trimmed) return;
//     setCharacteristics((prev) => [...prev, trimmed]);
//     setCharInput("");
//   }

//   // Handlers de Especificações Técnicas
//   function handleAddSpec() {
//     if (!specLabel.trim() || !specValue.trim()) return;
//     setProductSpecs((prev) => [
//       ...prev,
//       { label: specLabel.trim(), value: specValue.trim() },
//     ]);
//     setSpecLabel("");
//     setSpecValue("");
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setError("");

//     if (totalImagesCount === 0) {
//       setError("É obrigatório cadastrar pelo menos 1 imagem para o produto.");
//       return;
//     }

//     if (selectedCategoryIds.length === 0) {
//       setError("Selecione pelo menos 1 categoria.");
//       return;
//     }

//     setSaving(true);
//     const toastId = toast.loading(
//       newFiles.length > 0 ? "Enviando imagens..." : "Salvando produto...",
//     );

//     try {
//       let uploadedUrls = [];

//       if (newFiles.length > 0) {
//         const formData = new FormData();
//         newFiles.forEach((item) => {
//           formData.append("images", item.file);
//         });

//         const uploadResponse = await api("POST", "/upload", {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//           body: formData,
//         });

//         uploadedUrls =
//           uploadResponse.urls ||
//           (uploadResponse.imageUrl ? [uploadResponse.imageUrl] : []);

//         toast.update(toastId, { render: "Salvando produto..." });
//       }
//       const finalImages = [...existingImages, ...uploadedUrls];

//       const payload = {
//         name: name.trim(),
//         description: description.trim(),
//         price: Number(price),
//         categoryIds: selectedCategoryIds,
//         images: finalImages,
//         colors,
//         characteristics,
//         productSpecs,
//       };
//       if (isEditing) {
//         await api("PUT", `/products/${product.id}`, {
//           headers: { Authorization: `Bearer ${token}` },
//           body: payload,
//         });
//       } else {
//         await api("POST", "/products", {
//           headers: { Authorization: `Bearer ${token}` },
//           body: payload,
//         });
//       }

//       toast.update(toastId, {
//         render: isEditing
//           ? "Produto atualizado com sucesso!"
//           : "Produto cadastrado com sucesso!",
//         type: "success",
//         isLoading: false,
//         autoClose: 3000,
//       });

//       onSaved();
//       onClose();
//     } catch (err) {
//       const errorMessage = err.message || "Erro ao salvar o produto.";
//       setError(errorMessage);

//       toast.update(toastId, {
//         render: errorMessage,
//         type: "error",
//         isLoading: false,
//         autoClose: 4000,
//       });
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//       <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
//         <h2 className="mb-4 text-lg font-bold text-zinc-900">
//           {isEditing ? "Editar Produto" : "Novo Produto"}
//         </h2>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           {/* Nome e Preço */}
//           <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//             <div className="sm:col-span-2">
//               <label className="mb-1 block text-sm font-medium text-zinc-700">
//                 Nome do Produto *
//               </label>
//               <input
//                 type="text"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 required
//                 className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//             </div>

//             <div>
//               <label className="mb-1 block text-sm font-medium text-zinc-700">
//                 Preço (R$) *
//               </label>
//               <input
//                 type="number"
//                 step="0.01"
//                 min="0"
//                 value={price}
//                 onChange={(e) => setPrice(e.target.value)}
//                 required
//                 className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//             </div>
//           </div>

//           {/* Descrição */}
//           <div>
//             <label className="mb-1 block text-sm font-medium text-zinc-700">
//               Descrição *
//             </label>
//             <textarea
//               rows={3}
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//               required
//               className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
//             />
//           </div>

//           {/* Categorias */}
//           <div>
//             <label className="mb-1.5 block text-sm font-medium text-zinc-700">
//               Categorias *
//             </label>
//             <div className="flex flex-wrap gap-2">
//               {categories.map((cat) => {
//                 const active = selectedCategoryIds.includes(cat.id);
//                 return (
//                   <button
//                     key={cat.id}
//                     type="button"
//                     onClick={() => toggleCategory(cat.id)}
//                     className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
//                       active
//                         ? "border-zinc-900 bg-zinc-900 text-white"
//                         : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
//                     }`}
//                   >
//                     {cat.name}
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Imagens (1 a 5) */}
//           <div>
//             <label className="mb-1 block text-sm font-medium text-zinc-700">
//               Imagens ({totalImagesCount}/5) *
//             </label>
//             <input
//               type="file"
//               accept="image/*"
//               multiple
//               disabled={totalImagesCount >= 5}
//               onChange={handleFilesChange}
//               className="w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-zinc-200 disabled:opacity-50"
//             />

//             {totalImagesCount > 0 && (
//               <div className="mt-3 grid grid-cols-5 gap-2">
//                 {existingImages.map((url, idx) => (
//                   <div key={`existing-${idx}`} className="group relative">
//                     <img
//                       src={url}
//                       alt={`Imagem ${idx + 1}`}
//                       className="h-20 w-full rounded-lg border border-zinc-200 object-cover"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => removeExistingImage(idx)}
//                       className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white shadow"
//                     >
//                       ×
//                     </button>
//                   </div>
//                 ))}

//                 {newFiles.map((item, idx) => (
//                   <div key={`new-${idx}`} className="group relative">
//                     <img
//                       src={item.preview}
//                       alt={`Nova ${idx + 1}`}
//                       className="h-20 w-full rounded-lg border border-blue-300 object-cover"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => removeNewFile(idx)}
//                       className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white shadow"
//                     >
//                       ×
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Cores */}
//           <div>
//             <label className="mb-1 block text-sm font-medium text-zinc-700">
//               Cores disponíveis
//             </label>
//             <div className="flex gap-2">
//               <input
//                 type="text"
//                 value={colorInput}
//                 onChange={(e) => setColorInput(e.target.value)}
//                 onKeyDown={(e) =>
//                   e.key === "Enter" && (e.preventDefault(), handleAddColor())
//                 }
//                 placeholder="Ex: Preto Fosco"
//                 className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddColor}
//                 className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200"
//               >
//                 Adicionar
//               </button>
//             </div>
//             {colors.length > 0 && (
//               <div className="mt-2 flex flex-wrap gap-1.5">
//                 {colors.map((color, idx) => (
//                   <span
//                     key={idx}
//                     className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1 text-xs text-zinc-800"
//                   >
//                     {color}
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setColors((prev) => prev.filter((_, i) => i !== idx))
//                       }
//                       className="text-zinc-500 hover:text-red-600"
//                     >
//                       ×
//                     </button>
//                   </span>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Características */}
//           <div>
//             <label className="mb-1 block text-sm font-medium text-zinc-700">
//               Características
//             </label>
//             <div className="flex gap-2">
//               <input
//                 type="text"
//                 value={charInput}
//                 onChange={(e) => setCharInput(e.target.value)}
//                 onKeyDown={(e) =>
//                   e.key === "Enter" &&
//                   (e.preventDefault(), handleAddCharacteristic())
//                 }
//                 placeholder="Ex: Resistente à água"
//                 className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddCharacteristic}
//                 className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200"
//               >
//                 Adicionar
//               </button>
//             </div>
//             {characteristics.length > 0 && (
//               <ul className="mt-2 space-y-1">
//                 {characteristics.map((char, idx) => (
//                   <li
//                     key={idx}
//                     className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-1 text-xs text-zinc-700"
//                   >
//                     <span>• {char}</span>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCharacteristics((prev) =>
//                           prev.filter((_, i) => i !== idx),
//                         )
//                       }
//                       className="text-red-600 hover:underline"
//                     >
//                       Remover
//                     </button>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>

//           {/* Especificações Técnicas */}
//           <div>
//             <label className="mb-1 block text-sm font-medium text-zinc-700">
//               Especificações Técnicas
//             </label>
//             <div className="flex gap-2">
//               <input
//                 type="text"
//                 value={specLabel}
//                 onChange={(e) => setSpecLabel(e.target.value)}
//                 placeholder="Campo (ex: Peso)"
//                 className="w-1/3 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//               <input
//                 type="text"
//                 value={specValue}
//                 onChange={(e) => setSpecValue(e.target.value)}
//                 onKeyDown={(e) =>
//                   e.key === "Enter" && (e.preventDefault(), handleAddSpec())
//                 }
//                 placeholder="Valor (ex: 1.5 kg)"
//                 className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddSpec}
//                 className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200"
//               >
//                 Adicionar
//               </button>
//             </div>
//             {productSpecs.length > 0 && (
//               <div className="mt-2 space-y-1">
//                 {productSpecs.map((spec, idx) => (
//                   <div
//                     key={idx}
//                     className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-1 text-xs text-zinc-700"
//                   >
//                     <span>
//                       <strong>{spec.label}:</strong> {spec.value}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setProductSpecs((prev) =>
//                           prev.filter((_, i) => i !== idx),
//                         )
//                       }
//                       className="text-red-600 hover:underline"
//                     >
//                       Remover
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {error && <p className="text-sm text-red-600">{error}</p>}

//           {/* Botões de ação */}
//           <div className="flex justify-end gap-3 border-t border-zinc-100 pt-4">
//             <button
//               type="button"
//               onClick={onClose}
//               className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
//             >
//               Cancelar
//             </button>
//             <button
//               type="submit"
//               disabled={saving}
//               className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
//             >
//               {saving ? "Salvando..." : "Salvar"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { toast } from "react-toastify";
import { COLOR_KEYWORDS } from "../../../constants/colors.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import { api } from "../../services/api";

// Normaliza cores já salvas (seja hex "#4A3023" ou texto antigo "Itaúba") para o hex padrão
function normalizeInitialColors(rawColors = []) {
  if (!Array.isArray(rawColors)) return [];

  const normalized = rawColors
    .map((item) => {
      const clean = String(item || "").trim();
      if (!clean) return null;

      // Se já for um hex válido da paleta
      const byHex = COLOR_KEYWORDS.find(
        (c) => c.hex.toLowerCase() === clean.toLowerCase(),
      );
      if (byHex) return byHex.hex;

      // Se for texto antigo (ex: "Preto Fosco"), converte via keywords
      const noAccents = clean
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      const byKeyword = COLOR_KEYWORDS.find((c) =>
        c.keywords.some((kw) => noAccents.includes(kw)),
      );
      return byKeyword ? byKeyword.hex : clean;
    })
    .filter(Boolean);

  return Array.from(new Set(normalized));
}

export function ProductModal({ product, categories, onClose, onSaved }) {
  const isEditing = !!product;
  const { token } = useAuth();

  // Campos básicos
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price ?? "");

  // Categorias selecionadas (array de IDs numéricos)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(
    product?.categories?.map((c) => c.id) || [],
  );

  // Imagens já existentes (URLs) + novos arquivos selecionados
  const [existingImages, setExistingImages] = useState(product?.images || []);
  const [newFiles, setNewFiles] = useState([]);

  // Cores selecionadas (array de hexadecimais, ex: ["#4A3023", "#F5F5F5"])
  const [colors, setColors] = useState(() =>
    normalizeInitialColors(product?.colors),
  );

  const [characteristics, setCharacteristics] = useState(
    product?.characteristics || [],
  );
  const [charInput, setCharInput] = useState("");

  const [productSpecs, setProductSpecs] = useState(product?.productSpecs || []);
  const [specLabel, setSpecLabel] = useState("");
  const [specValue, setSpecValue] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalImagesCount = existingImages.length + newFiles.length;

  // Toggle de categoria
  function toggleCategory(catId) {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId],
    );
  }

  // Toggle de cor pela bolinha (adiciona ou remove o hex)
  function toggleColor(hex) {
    setColors((prev) =>
      prev.includes(hex) ? prev.filter((c) => c !== hex) : [...prev, hex],
    );
  }

  // Seleção de múltiplas imagens (máx 5 no total)
  function handleFilesChange(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const availableSlots = 5 - totalImagesCount;
    if (availableSlots <= 0) {
      toast.warning("Limite máximo de 5 imagens atingido.");
      return;
    }

    const accepted = files.slice(0, availableSlots).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    if (files.length > availableSlots) {
      toast.warning(
        `Apenas ${availableSlots} imagem(ns) foram adicionadas (máximo 5).`,
      );
    }

    setNewFiles((prev) => [...prev, ...accepted]);
    e.target.value = "";
  }

  function removeExistingImage(index) {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  }

  function removeNewFile(index) {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  }

  // Handlers de Características
  function handleAddCharacteristic() {
    const trimmed = charInput.trim();
    if (!trimmed) return;
    setCharacteristics((prev) => [...prev, trimmed]);
    setCharInput("");
  }

  // Handlers de Especificações Técnicas
  function handleAddSpec() {
    if (!specLabel.trim() || !specValue.trim()) return;
    setProductSpecs((prev) => [
      ...prev,
      { label: specLabel.trim(), value: specValue.trim() },
    ]);
    setSpecLabel("");
    setSpecValue("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (totalImagesCount === 0) {
      setError("É obrigatório cadastrar pelo menos 1 imagem para o produto.");
      return;
    }

    if (selectedCategoryIds.length === 0) {
      setError("Selecione pelo menos 1 categoria.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading(
      newFiles.length > 0 ? "Enviando imagens..." : "Salvando produto...",
    );

    try {
      let uploadedUrls = [];

      if (newFiles.length > 0) {
        const formData = new FormData();
        newFiles.forEach((item) => {
          formData.append("images", item.file);
        });

        const uploadResponse = await api("POST", "/upload", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        uploadedUrls =
          uploadResponse.urls ||
          (uploadResponse.imageUrl ? [uploadResponse.imageUrl] : []);

        toast.update(toastId, { render: "Salvando produto..." });
      }

      const finalImages = [...existingImages, ...uploadedUrls];

      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        categoryIds: selectedCategoryIds,
        images: finalImages,
        colors,
        characteristics,
        productSpecs,
      };

      if (isEditing) {
        await api("PUT", `/products/${product.id}`, {
          headers: { Authorization: `Bearer ${token}` },
          body: payload,
        });
      } else {
        await api("POST", "/products", {
          headers: { Authorization: `Bearer ${token}` },
          body: payload,
        });
      }

      toast.update(toastId, {
        render: isEditing
          ? "Produto atualizado com sucesso!"
          : "Produto cadastrado com sucesso!",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

      onSaved();
      onClose();
    } catch (err) {
      const errorMessage = err.message || "Erro ao salvar o produto.";
      setError(errorMessage);

      toast.update(toastId, {
        render: errorMessage,
        type: "error",
        isLoading: false,
        autoClose: 4000,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-bold text-zinc-900">
          {isEditing ? "Editar Produto" : "Novo Produto"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nome e Preço */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-zinc-700">
                Nome do Produto *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">
                Preço (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Descrição *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>

          {/* Categorias */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700">
              Categorias *
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Imagens (1 a 5) */}
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Imagens ({totalImagesCount}/5) *
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={totalImagesCount >= 5}
              onChange={handleFilesChange}
              className="w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-zinc-200 disabled:opacity-50"
            />

            {totalImagesCount > 0 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {existingImages.map((url, idx) => (
                  <div key={`existing-${idx}`} className="group relative">
                    <img
                      src={url}
                      alt={`Imagem ${idx + 1}`}
                      className="h-20 w-full rounded-lg border border-zinc-200 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {newFiles.map((item, idx) => (
                  <div key={`new-${idx}`} className="group relative">
                    <img
                      src={item.preview}
                      alt={`Nova ${idx + 1}`}
                      className="h-20 w-full rounded-lg border border-blue-300 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewFile(idx)}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cores disponíveis (Bolinhas selecionáveis) */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-medium text-zinc-700">
                Cores disponíveis ({colors.length} selecionada
                {colors.length === 1 ? "" : "s"})
              </label>
              {colors.length > 0 && (
                <button
                  type="button"
                  onClick={() => setColors([])}
                  className="text-xs text-zinc-500 hover:text-red-600"
                >
                  Limpar seleção
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              {COLOR_KEYWORDS.map((colorItem) => {
                const isSelected = colors.includes(colorItem.hex);
                const isLight =
                  colorItem.hex === "#F5F5F5" || colorItem.hex === "#D9C7B2";

                return (
                  <button
                    key={colorItem.hex}
                    type="button"
                    onClick={() => toggleColor(colorItem.hex)}
                    title={colorItem.label || colorItem.keywords[0]}
                    aria-label={colorItem.label || colorItem.keywords[0]}
                    aria-pressed={isSelected}
                    style={{ backgroundColor: colorItem.hex }}
                    className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-[#005CA1] ring-offset-2 border-zinc-400 scale-105"
                        : "border-zinc-300 hover:scale-105"
                    }`}
                  >
                    {isSelected && (
                      <span
                        className={`text-xs font-bold ${
                          isLight ? "text-zinc-900" : "text-white"
                        }`}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Características */}
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Características
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={charInput}
                onChange={(e) => setCharInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  (e.preventDefault(), handleAddCharacteristic())
                }
                placeholder="Ex: Resistente à água"
                className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCharacteristic}
                className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200"
              >
                Adicionar
              </button>
            </div>
            {characteristics.length > 0 && (
              <ul className="mt-2 space-y-1">
                {characteristics.map((char, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-1 text-xs text-zinc-700"
                  >
                    <span>• {char}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCharacteristics((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                      className="text-red-600 hover:underline"
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Especificações Técnicas */}
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Especificações Técnicas
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={specLabel}
                onChange={(e) => setSpecLabel(e.target.value)}
                placeholder="Campo (ex: Peso)"
                className="w-1/3 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              <input
                type="text"
                value={specValue}
                onChange={(e) => setSpecValue(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddSpec())
                }
                placeholder="Valor (ex: 1.5 kg)"
                className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSpec}
                className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200"
              >
                Adicionar
              </button>
            </div>
            {productSpecs.length > 0 && (
              <div className="mt-2 space-y-1">
                {productSpecs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-1 text-xs text-zinc-700"
                  >
                    <span>
                      <strong>{spec.label}:</strong> {spec.value}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setProductSpecs((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                      className="text-red-600 hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* Botões de ação */}
          <div className="flex justify-end gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
