import { PrismaClient } from "@prisma/client";
import { Product } from "../models/Product.js";

const prisma = new PrismaClient();

export const registerProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      categoryIds,
      images,
      colors,
      characteristics,
      productSpecs,
    } = req.body ?? {};

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        error: "É obrigatório cadastrar pelo menos 1 imagem para o produto.",
      });
    }

    if (images && images.length > 5) {
      return res
        .status(400)
        .json({ error: "Um produto cadastrado pode ter no maximo 5 imagens" });
    }

    if (Array.isArray(colors)) {
      const normalizedColors = colors.map((c) => c?.trim().toLowerCase());
      const uniqueColors = new Set(normalizedColors);

      if (uniqueColors.size !== normalizedColors.length) {
        return res
          .status(400)
          .json({ error: "Não é permitido cadastrar cores duplicadas." });
      }
    }

    const productModel = new Product(
      null,
      name,
      categoryIds,
      0,
      description,
      Number(price),
      images,
      colors ?? [],
      characteristics ?? [],
      productSpecs ?? [],
    );

    const foundCategories = await prisma.category.findMany({
      where: { id: { in: productModel.categoryIds } },
    });

    if (foundCategories.length !== productModel.categoryIds.length) {
      return res.status(404).json({
        error: "Uma ou mais categorias informadas nao foram encontradas",
      });
    }

    const newProduct = await prisma.product.create({
      data: {
        name: productModel.name,
        description: productModel.description,
        price: productModel.price,
        colors: productModel.colors,
        characteristics: productModel.characteristics,
        productSpecs: productModel.productSpecs,
        images: productModel.images,
        categories: {
          connect: productModel.categoryIds.map((id) => ({ id })),
        },
      },
      include: {
        categories: { select: { id: true, name: true } },
      },
    });

    return res.status(201).json({
      message: "Produto cadastrado!",
      product: newProduct,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const { name, categoryId, minPrice, maxPrice, sort, search } = req.query;

    const conditions = [];

    if (search && search.trim()) {
      const words = search.trim().split(/\s+/);

      words.forEach((word) => {
        conditions.push({
          OR: [
            { name: { contains: word, mode: "insensitive" } },
            { description: { contains: word, mode: "insensitive" } },
            {
              categories: {
                some: {
                  name: { contains: word, mode: "insensitive" },
                },
              },
            },
          ],
        });
      });
    }

    if (name) {
      conditions.push({
        contains: name.trim(),
        mode: "insensitive",
      });
    }

    if (categoryId) {
      conditions.push({
        categories: {
          some: {
            id: Number(categoryId),
          },
        },
      });
    }

    if (minPrice || maxPrice) {
      const priceFilter = {};
      if (minPrice) priceFilter.gte = Number(minPrice);
      if (maxPrice) priceFilter.lte = Number(maxPrice);
      conditions.push({
        price: priceFilter,
      });
    }

    let orderBy = { id: "desc" };
    if (sort === "maior-preco") orderBy = { price: "desc" };
    if (sort === "menor-preco") orderBy = { price: "asc" };

    const products = await prisma.product.findMany({
      where: conditions.length > 0 ? { AND: conditions } : {},
      orderBy,
      include: {
        categories: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getProductsById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: "ID de produto inválido" });
    }

    //incrementa o viewcount
    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        viewCount: { increment: 1 },
      },
      include: {
        categories: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json(product);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Produto nao encontrado" });
    }
    return res.status(500).json({ error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      categoryIds,
      images,
      colors,
      characteristics,
      productSpecs,
    } = req.body ?? {};

    const productId = Number(id);

    if (!productId || isNaN(productId)) {
      return res.status(400).json({ error: "ID de produto é invalido" });
    }

    if (
      images !== undefined &&
      (!Array.isArray(images) || images.length === 0)
    ) {
      return res
        .status(400)
        .json({ error: "O produto deve ter pelo menos 1 imagem." });
    }

    if (images && images.length > 5) {
      return res
        .status(400)
        .json({ error: "Um produto cadastrado pode ter no maximo 5 imagens " });
    }

    if (Array.isArray(colors)) {
      const normalizedColors = colors.map((c) => c?.trim().toLowerCase());
      if (new Set(normalizedColors).size !== normalizedColors.length) {
        return res
          .status(400)
          .json({ error: "Não é permitido cadastrar cores duplicadas." });
      }
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return res.status(404).json({ error: "Produto nao encontrado " });
    }

    const productModel = new Product(
      productId,
      name,
      categoryIds,
      existingProduct.viewCount,
      description,
      Number(price),
      images ?? existingProduct.images,
      colors ?? existingProduct.colors,
      characteristics ?? existingProduct.characteristics,
      productSpecs ?? existingProduct.productSpecs,
    );

    const foundCategories = await prisma.category.findMany({
      where: { id: { in: productModel.categoryIds } },
    });

    if (foundCategories.length !== productModel.categoryIds.length) {
      return res.status(404).json({
        error: "Uma ou mais categorias informadas nao foram encontradas",
      });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productModel.id },
      data: {
        name: productModel.name,
        description: productModel.description,
        price: productModel.price,
        colors: productModel.colors,
        characteristics: productModel.characteristics,
        productSpecs: productModel.productSpecs,
        images: productModel.images,
        categories: {
          set: productModel.categoryIds.map((catId) => ({ id: catId })),
        },
      },
      include: {
        categories: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({
      message: "Produto atualizado com sucesso!",
      product: updatedProduct,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const existingProduct = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!existingProduct) {
      return res.status(404).json({ error: "Produto nao encontrado" });
    }

    await prisma.product.delete({ where: { id: Number(id) } });

    return res.status(200).json({ message: "Produto removido com sucesso" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
