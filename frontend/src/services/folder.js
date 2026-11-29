import { api } from "./api";

export async function getUserFolders(token) {
  const folders = await api("GET", `/folders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return folders;
}

export async function createFolder(token, folderName) {
  const folder = await api("POST", "/folders", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: {
      name: folderName,
    },
  });
  return folder;
}

export async function deleteFolder(token, folderId) {
  const response = await api("DELETE", `/folders/${folderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response;
}

export async function addProductToFolder(token, folderId, productId) {
  const folderProd = await api(
    "POST",
    `/folders/${folderId}/products/${productId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return folderProd;
}

export async function removeProductFromFolder(token, folderId, productId) {
  const response = await api(
    "DELETE",
    `/folders/${folderId}/products/${productId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return response;
}
