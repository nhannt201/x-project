"use server";
import { ComponentType } from "@/types/layout";
import { getUserInfo } from "@/app/actions/usersActions";
import {
  createReuseComponent,
  getReuseComponents,
  updateReuseComponent,
} from "@/services/componentServices";
import { sortLatestData } from "@/utils/commonUltils";

export async function addGroupComponent(config: ComponentType) {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  await createReuseComponent({ userId: userInfo.id, config });
}

export async function getGroupComponent() {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }
  const components = await getReuseComponents(userInfo.id);
  if (components === null) return [];

  return sortLatestData(components.data);
}

export async function updateGroupComponent({
  name,
  docId,
}: {
  name: string;
  docId: string;
}) {
  const reuseComps = await getGroupComponent();
  const currentUpdateComp = reuseComps.find((r) => r.documentId === docId);
  if (!currentUpdateComp) {
    throw new Error(
      "Bạn không có quyền quyền chỉnh sửa thành phần tái sử dụng này!",
    );
  }

  const components = await updateReuseComponent({
    name,
    reuseId: docId,
  });
  return components.data;
}

export async function deleteGroupComponent(docId: string) {
  const reuseComps = await getGroupComponent();
  const currentUpdateComp = reuseComps.find((r) => r.documentId === docId);
  if (!currentUpdateComp) {
    throw new Error("Bạn không có quyền quyền xóa thành phần tái sử dụng này!");
  }

  const components = await updateReuseComponent({
    isDeleted: true,
    reuseId: docId,
  });
  return components.data;
}
