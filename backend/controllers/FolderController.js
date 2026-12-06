import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getUserFolders = async (req, res) => {
  console.log("getUserFolders");
  try {
    const userId = Number(
      req.currentUser?.id ?? req.currentUser?.sub ?? req.currentUser?.userId,
    );

    if (!userId) {
      console.log("No id provided");
      return res.status(400).json({ error: "Id do usuario esta vazio" });
    }

    const folders = await prisma.folder.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        products: {
          orderBy: {
            createdAt: "desc",
          },
          include: {
            product: true,
          },
        },
      },
    });

    return res.status(200).json(folders);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Erro interno ao procurar pelas pastas do usuario" });
  }
};

export const createFolder = async (req, res) => {
  console.log("createFolder");
  try {
    const userId = Number(
      req.currentUser?.id ?? req.currentUser?.sub ?? req.currentUser?.userId,
    );

    if (!userId) {
      console.log("No id provided");
      return res.status(400).json({ error: "Id do usuario esta vazio" });
    }

    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "O nome da pasta e obrigatorio" });
    }

    const folder = await prisma.folder.create({
      data: {
        name: name.trim(),
        userId: userId,
      },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    return res.status(201).json(folder);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Erro interno ao criar a pasta do usuario" });
  }
};

export const deleteFolder = async (req, res) => {
  console.log("deleteFolder");
  try {
    const userId = Number(
      req.currentUser?.id ?? req.currentUser?.sub ?? req.currentUser?.userId,
    );

    if (!userId) {
      console.log("No id provided");
      return res.status(400).json({ error: "Id do usuario esta vazio" });
    }

    const folderId = Number(req.params.id);

    if (!folderId) {
      return res.status(400).json({ error: "Id da pasta invalido ou vazio" });
    }

    // Verifica se a pasta existe e realmente pertence ao usuario logado
    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: userId,
      },
    });

    if (!folder) {
      return res
        .status(404)
        .json({ error: "Pasta nao encontrada ou acesso negado" });
    }

    await prisma.folder.delete({
      where: {
        id: folderId,
      },
    });

    return res.status(200).json({ message: "Pasta deletada com sucesso" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Erro interno ao deletar a pasta do usuario" });
  }
};
export const addProductToFolder = async (req, res) => {
  console.log("addProductToFolder");
  try {
    const folderId = Number(req.params.folderId);
    const productId = Number(req.params.productId);
    const userId = Number(
      req.currentUser?.id ?? req.currentUser?.sub ?? req.currentUser?.userId,
    );
    if (!userId || Number.isNaN(userId)) {
      console.log("No valid userId provided");
      return res
        .status(401)
        .json({ error: "Id do usuario invalido ou ausente" });
    }

    if (!folderId || Number.isNaN(folderId)) {
      console.log("No valid folder id provided");
      return res.status(400).json({ error: "Id da pasta e invalido" });
    }

    if (!productId || Number.isNaN(productId)) {
      console.log("No valid product id provided");
      return res.status(400).json({ error: "Id do produto e invalido" });
    }

    const [folder, product] = await Promise.all([
      prisma.folder.findFirst({
        where: { id: folderId, userId },
      }),
      prisma.product.findUnique({
        where: { id: productId },
      }),
    ]);

    if (!folder) {
      console.log("Folder not found or does not belong to user");
      return res.status(404).json({ error: "Pasta nao encontrada" });
    }

    if (!product) {
      console.log("Product not found");
      return res.status(404).json({ error: "Produto nao encontrado" });
    }

    const folderProd = await prisma.folderProd.upsert({
      where: {
        folderId_productId: {
          folderId,
          productId,
        },
      },
      update: {},
      create: {
        folderId,
        productId,
      },
      include: {
        product: true,
      },
    });

    return res.status(201).json(folderProd);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Erro interno ao adicionar produto na pasta" });
  }
};

export const removeProductFromFolder = async (req, res) => {
  console.log("removeProductFromFolder");
  try {
    const folderId = Number(req.params.folderId);
    const productId = Number(req.params.productId);
    const userId = Number(
      req.currentUser?.id ??
        req.currentUser?.sub ??
        req.currentUser?.userId ??
        req.params.userId,
    );

    if (!userId || Number.isNaN(userId)) {
      console.log("No valid userId provided");
      return res
        .status(401)
        .json({ error: "Id do usuario invalido ou ausente" });
    }

    if (!folderId || Number.isNaN(folderId)) {
      console.log("No valid folder id provided");
      return res.status(400).json({ error: "Id da pasta e invalido" });
    }

    if (!productId || Number.isNaN(productId)) {
      console.log("No valid product id provided");
      return res.status(400).json({ error: "Id do produto e invalido" });
    }

    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId,
      },
    });

    if (!folder) {
      console.log("Folder not found or does not belong to user");
      return res.status(404).json({ error: "Pasta nao encontrada" });
    }

    const deleted = await prisma.folderProd.deleteMany({
      where: {
        folderId,
        productId,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({ error: "Produto nao estava nesta pasta" });
    }

    return res.status(200).json({
      message: "Produto removido da pasta com sucesso",
      folderId,
      productId,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Erro interno ao remover produto da pasta" });
  }
};
