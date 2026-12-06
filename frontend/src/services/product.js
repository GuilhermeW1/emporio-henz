import { api } from "./api";

// GET /products (aceita filtros opcionais: { name, categoryId })
export async function getAllProducts(filters = {}) {
  const params = new URLSearchParams();

  if (filters.name) params.append("name", filters.name);
  if (filters.categoryId) params.append("categoryId", filters.categoryId);

  const query = params.toString() ? `?${params.toString()}` : "";
  const products = await api("GET", `/products${query}`);
  return products;
}

// GET /products/:id
export async function getProductById(productId) {
  const product = await api("GET", `/products/${productId}`);
  return product;
}

// POST /products (requer token de admin)
export async function createProduct(token, productData) {
  const response = await api("POST", "/products", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: {
      name: productData.name,
      description: productData.description,
      price: Number(productData.price),
      categoryIds: productData.categoryIds, // ex: [1, 2]
      images: productData.images, // array de strings (1 a 5 imagens)
      colors: productData.colors ?? [],
      characteristics: productData.characteristics ?? [],
      productSpecs: productData.productSpecs ?? [],
    },
  });

  return response;
}

// PUT ou PATCH /products/:id (requer token de admin)
export async function updateProduct(token, productId, productData) {
  const response = await api("PUT", `/products/${productId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: {
      name: productData.name,
      description: productData.description,
      price: Number(productData.price),
      categoryIds: productData.categoryIds,
      images: productData.images,
      colors: productData.colors ?? [],
      characteristics: productData.characteristics ?? [],
      productSpecs: productData.productSpecs ?? [],
    },
  });

  return response;
}

// DELETE /products/:id (requer token de admin)
export async function deleteProduct(token, productId) {
  const response = await api("DELETE", `/products/${productId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
}
