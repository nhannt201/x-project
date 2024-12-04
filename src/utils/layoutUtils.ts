import {
  ComponentData,
  ComponentInitType,
  ComponentOption,
  ComponentType,
  GroupItemData,
  ReuseComponent,
} from "@/types/layout";
import { Layout } from "react-grid-layout";
import { v4 as uuid } from "uuid";
import { RxComponent1 } from "react-icons/rx";
import _has from "lodash/has";
import _forEach from "lodash/forEach";
import _isArray from "lodash/isArray";
import _isObject from "lodash/isObject";
import _get from "lodash/get";
import _cloneDeep from "lodash/cloneDeep";
import _isString from "lodash/isString";
import { DEFAULT_STEP_SCALE } from "@/utils/constant";

export const isLayoutEqual = (
  newLayout: Layout[],
  components: ComponentType[],
): boolean => {
  if (newLayout.length !== components.length) return false;

  return newLayout.every((layoutItem) => {
    const compType = components.find((c) => c.id === layoutItem.i);
    if (!compType) return false;

    const { layout } = compType;
    return (
      layout.x === layoutItem.x &&
      layout.y === layoutItem.y &&
      layout.w === layoutItem.w / DEFAULT_STEP_SCALE && // Chia lại để khôi phục kích thước ban đầu
      layout.h === layoutItem.h / DEFAULT_STEP_SCALE // Chia lại để khôi phục kích thước ban đầu
    );
  });
};

export const isValidKeywordPath = (input: string): boolean => {
  const disallowedPaths = [
    "robots.txt",
    "sitemap.xml",
    ".htaccess",
    "favicon.ico",
    "humans.txt",
    "site.webmanifest",
    "security.txt",
    "package.json",
    "manifest.json",
    ".env",
    "browserconfig.xml",
    "crossdomain.xml",
    "ads.txt",
    "LICENSE.md",
    "LICENSE.txt",
    ".well-known",
    ".mp4",
    ".mp3",
    ".png",
    ".jpg",
    ".webp",
    ".xml",
    ".js",
    ".sh",
    ".env",
    ".json",
    ".lock",
    ".ico",
    ".css",
    ".py",
    ".rb",
    ".exe",
    ".bat",
    ".cmd",
    ".dll",
    ".htaccess",
    ".config",
    ".git",
    ".yml",
    ".msi",
    ".sh",
  ];

  const disallowedPathsRegex = new RegExp(
    `\\b(${disallowedPaths.map((path) => path.replace(".", "\\.")).join("|")})\\b`,
    "i",
  );
  return !disallowedPathsRegex.test(input);
};

export const isValidCustomPath = (input: string): boolean => {
  const regex = /^[A-Za-z0-9-_.\/]+$/;

  if (!regex.test(input)) {
    return false;
  }

  // Ví dụ: "/about/../admin" sẽ bị từ chối
  const pathSegments = input.split("/");
  for (const segment of pathSegments) {
    if (segment === "..") {
      return false;
    }
  }

  return !(input.startsWith("/") || input.endsWith("/"));
};

export const getDropComponent = (
  _event: DragEvent,
  layoutItem: Layout,
  maxRows: number,
): ComponentInitType | object => {
  const componentData = _event.dataTransfer?.getData("componentData");
  if (!componentData) return {};

  const { type, data, height, width, name } = JSON.parse(componentData);
  if (layoutItem.y + height * DEFAULT_STEP_SCALE > maxRows) {
    layoutItem.y = maxRows - height * DEFAULT_STEP_SCALE;
  }
  return {
    type,
    data,
    height,
    width,
    name,
  };
};

export const convertLayouts = (
  components: ComponentType[],
  isPreview: boolean = false,
) => {
  return components.map((comp) => {
    const isGroup = comp.type === "group";
    return {
      i: comp.id,
      x: comp.layout.x,
      y: comp.layout.y,
      w: Math.round(comp.layout.w * DEFAULT_STEP_SCALE), // Multiply by 10 to simulate 0.1 step
      h: Math.round(comp.layout.h * DEFAULT_STEP_SCALE), // Multiply by 10 to simulate 0.1 step
      minW: 1,
      minH: 1,
      isResizable: isPreview ? false : !isGroup,
    };
  });
};

export function createSelectionGroup(
  layout: Layout[],
  components: ComponentType[],
  multiSelectedComponents: string[],
): ComponentType {
  const selectedComponents = components.filter((item) =>
    multiSelectedComponents.includes(item.id),
  );
  const selectedLayouts = layout.filter((item) =>
    multiSelectedComponents.includes(item.i),
  );

  const minX = Math.min(...selectedLayouts.map((item) => item.x));
  const minY = Math.min(...selectedLayouts.map((item) => item.y));
  const maxX = Math.max(...selectedLayouts.map((item) => item.x + item.w));
  const maxY = Math.max(...selectedLayouts.map((item) => item.y + item.h));

  const id = uuid();

  const groupLayout = {
    i: id,
    x: minX,
    y: minY,
    w: (maxX - minX) / 10,
    h: (maxY - minY) / 10,
    isResizable: false,
  };

  // const convertNewCompIds = selectedComponents.map((c) => {
  //   const newId = uuid();
  //   return {
  //     ...c,
  //     id: newId,
  //     layout: {
  //       ...c.layout,
  //       i: newId,
  //     },
  //   };
  // });

  return {
    id,
    type: "group",
    layout: groupLayout,
    name: `Nhóm ${multiSelectedComponents.length} thành phần`,
    data: {
      data: selectedComponents,
      layout: groupLayout,
    },
  };
}

export const createUngroupItems = (selectedGroup: ComponentType) => {
  const { data: groupedItems, layout: oldLayoutGroup } =
    selectedGroup.data as GroupItemData;
  const { layout: newGroupLayout } = selectedGroup;
  const newX = newGroupLayout.x - oldLayoutGroup.x;
  const newY = newGroupLayout.y - oldLayoutGroup.y;
  return groupedItems.map((i) => {
    const { id, type, data, layout, name } = i;
    return {
      id,
      type,
      data,
      name,
      layout: {
        ...layout,
        x: layout.x + newX,
        y: layout.y + newY,
        i: id,
      },
    };
  });
};

export const isGroupItems = (
  components: ComponentType[],
  compId: string | null,
) => {
  if (compId === null) return false;

  const comp = components.find(
    (comp) => comp.id === compId && comp.type === "group",
  );
  return Boolean(comp);
};

export function extractCompState(components: ComponentType[]): {
  [id: string]: boolean;
} {
  const result: { [id: string]: boolean } = {};
  const processedIds = new Set<string>();

  function traverse(currentComponents: ComponentType[]) {
    _forEach(currentComponents, (component) => {
      const { id, data } = component;

      if (!id) return; // Bỏ qua nếu không có id

      // Kiểm tra nếu id đã được xử lý thì bỏ qua
      if (processedIds.has(id)) {
        return;
      }

      // Đánh dấu id đã được xử lý
      processedIds.add(id);

      if (_isObject(data)) {
        if (_has(data, "hiddenByDefault")) {
          result[id] = !Boolean(data.hiddenByDefault);
        } else {
          result[id] = true;
        }

        if (_isArray(_get(data, "data"))) {
          traverse(_get(data, "data") as ComponentType[]);
        }
      } else {
        result[id] = true;
      }
    });
  }

  traverse(components);

  return result;
}

function isGroupItemData(data: ComponentData): data is GroupItemData {
  return (data as GroupItemData).data !== undefined;
}
export function renewCompIds(data: ComponentData): ComponentData {
  if (isGroupItemData(data)) {
    const newData = _cloneDeep(data);

    // Bản đồ lưu trữ mối quan hệ giữa UID cũ và UID mới
    const uidMap: Record<string, string> = {};
    function updateComponentIds(comp: ComponentType): void {
      const oldId = comp.id;
      const newId = uuid();
      comp.id = newId;
      comp.layout.i = newId;

      // Lưu mối quan hệ UID cũ và UID mới vào bản đồ
      uidMap[oldId] = newId;

      if (comp.name) {
        comp.name = `Bản sao của ${comp.name}`;
      }

      // Nếu component là group, đệ quy cập nhật các thành phần con
      if (comp.type === "group" && isGroupItemData(comp.data)) {
        comp.data.data.forEach((child) => updateComponentIds(child));
      }
    }

    // Cập nhật ID cho tất cả các component ở cấp độ đầu tiên
    newData.data.forEach((component) => updateComponentIds(component));

    // Cập nhật ID cho layout và lưu vào bản đồ
    const oldLayoutId = newData.layout.i;
    const newLayoutId = uuid();
    newData.layout.i = newLayoutId;
    uidMap[oldLayoutId] = newLayoutId;

    let jsonString = JSON.stringify(newData);
    // Thay thế tất cả các UID cũ bằng UID mới trong chuỗi JSON
    for (const [oldUid, newUid] of Object.entries(uidMap)) {
      const regex = new RegExp(`"${oldUid}"`, "g");
      jsonString = jsonString.replace(regex, `"${newUid}"`);
    }

    return JSON.parse(jsonString);
  } else {
    return data;
  }
}

export function convertComponentOptions(
  components: ComponentType[],
): ComponentOption[] {
  const result: { value: string; label: string }[] = [];

  function traverse(currentComponents: ComponentType[]) {
    for (const component of currentComponents) {
      const { id, name, data } = component;

      if (name) {
        result.push({ value: id, label: name ?? "(Chưa có tên)" });
      }

      if (
        data &&
        typeof data === "object" &&
        Array.isArray((data as GroupItemData).data)
      ) {
        traverse((data as GroupItemData).data);
      }
    }
  }

  traverse(components);

  return result;
}

export function convertReuseList(
  reuseList: ReuseComponent[],
): ComponentInitType[] {
  return reuseList.map((r) => ({
    id: r.documentId,
    type: "group",
    name: r.name,
    data: r.config.data,
    icon: RxComponent1,
    width: r.config.layout.w,
    height: r.config.layout.h,
  }));
}

export function extractSectionIds(
  components: ComponentType[],
): Record<string, string> {
  const result: Record<string, string> = {};

  function traverse(comps: ComponentType[]) {
    _forEach(comps, (component) => {
      if (_isString(component.sectionId) && component.sectionId.trim() !== "") {
        result[component.id] = component.sectionId;
      }

      if (
        _has(component, "data.data") &&
        _isArray((component.data as GroupItemData).data)
      ) {
        traverse((component.data as GroupItemData).data);
      }
    });
  }

  traverse(components);
  return result;
}

export function convertSectionIdsToOptions(sectionIds: Record<string, string>) {
  return Object.entries(sectionIds).map(([id, sectionId]) => ({
    label: sectionId,
    value: id,
  }));
}
