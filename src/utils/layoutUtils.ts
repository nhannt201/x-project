import {
  ComponentInitType,
  ComponentOption,
  ComponentType,
  GroupItemData,
  ReuseComponent,
} from "@/types/layout";
import { Layout } from "react-grid-layout";
import { v4 as uuid } from "uuid";
import { RxComponent1 } from "react-icons/rx";
import _sumBy from "lodash/sumBy";
import _has from "lodash/has";

export const LAYOUT_STEP_SCALE = 10;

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
      layout.w === layoutItem.w / LAYOUT_STEP_SCALE && // Chia lại để khôi phục kích thước ban đầu
      layout.h === layoutItem.h / LAYOUT_STEP_SCALE // Chia lại để khôi phục kích thước ban đầu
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
  // Biểu thức chính quy cho phép chữ cái, số, gạch ngang, gạch dưới, gạch chéo và dấu chấm
  const regex = /^[A-Za-z0-9-_.\/]+$/;

  // Kiểm tra xem input có khớp với biểu thức chính quy hay không
  if (!regex.test(input)) {
    return false;
  }

  // Ngăn chặn các chuỗi đường dẫn có thể dẫn đến directory traversal
  // Ví dụ: "/about/../admin" sẽ bị từ chối
  const pathSegments = input.split("/");
  for (const segment of pathSegments) {
    if (segment === "..") {
      return false;
    }
  }

  // Đảm bảo đường dẫn không bắt đầu hoặc kết thúc bằng dấu gạch chéo
  if (input.startsWith("/") || input.endsWith("/")) {
    return false;
  }

  return true;
};

export const getDropComponent = (
  _event: DragEvent,
  layoutItem: Layout,
  maxRows: number,
): ComponentInitType | object => {
  const componentData = _event.dataTransfer?.getData("componentData");
  if (!componentData) return {};

  const { type, data, height, width, name } = JSON.parse(componentData);
  if (layoutItem.y + height * LAYOUT_STEP_SCALE > maxRows) {
    layoutItem.y = maxRows - height * LAYOUT_STEP_SCALE;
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
      w: Math.round(comp.layout.w * LAYOUT_STEP_SCALE), // Multiply by 10 to simulate 0.1 step
      h: Math.round(comp.layout.h * LAYOUT_STEP_SCALE), // Multiply by 10 to simulate 0.1 step
      minW: 3,
      minH: 2,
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

// true là show và false là ẩn comp theo mặc định.
export function extractCompState(components: ComponentType[]): {
  [id: string]: boolean;
} {
  const result: { [id: string]: boolean } = {};

  function traverse(currentComponents: ComponentType[]) {
    for (const component of currentComponents) {
      const { id, data } = component;

      if (data && typeof data === "object") {
        if ("hiddenByDefault" in data) {
          result[id] = !Boolean(data.hiddenByDefault);
        } else {
          result[id] = true;
        }

        if (Array.isArray((data as GroupItemData).data)) {
          traverse((data as GroupItemData).data);
        }
      } else {
        result[id] = true;
      }
    }
  }

  traverse(components);

  return result;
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

export function isColorDark(hexColor: string): boolean {
  // Loại bỏ ký tự '#' nếu có
  const color = hexColor.replace("#", "");

  // Chuyển mã màu 3 ký tự thành 6 ký tự nếu cần
  const hex =
    color.length === 3
      ? color
          .split("")
          .map((c) => c + c)
          .join("")
      : color;

  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Tính toán độ sáng (luminance)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance < 0.5; // Trả về true nếu màu tối
}

export function countTotalComponent(items: ComponentType[]): number {
  return _sumBy(items, (item) => {
    let count = 0;

    // Kiểm tra nếu đối tượng có thuộc tính 'type'
    if (_has(item, "type") && item.type !== undefined) {
      count++;
    }

    // Kiểm tra nếu đối tượng có mảng con 'data.data' để đệ quy
    if (
      _has(item, "data") &&
      item.data &&
      Array.isArray((item.data as GroupItemData).data)
    ) {
      count += countTotalComponent((item.data as GroupItemData).data);
    }

    return count;
  });
}
