import React, { useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

const DNSInstructions: React.FC = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <div className="bg-gray-100 p-4 rounded-md">
      <button
        type="button"
        onClick={toggleCollapse}
        className="flex items-center justify-between w-full text-left text-lg font-semibold mb-2 focus:outline-none"
      >
        <span>Cài Đặt DNS</span>
        {collapsed ? (
          <FiChevronDown className="text-blue-600" />
        ) : (
          <FiChevronUp className="text-blue-600" />
        )}
      </button>
      {!collapsed && (
        <div>
          <ol className="list-decimal list-inside space-y-3 text-sm">
            <li>
              Đăng nhập vào tài khoản DNS tại nhà cung cấp (GoDaddy, Namecheap,
              Cloudflare, v.v.).
            </li>
            <li>Quản lý DNS cho tên miền bạn muốn kết nối.</li>
            <li>
              Thêm bản ghi CNAME:
              <table className="min-w-full mt-2 text-sm border-collapse">
                <thead>
                  <tr>
                    <th className="px-2 py-1 border">Loại</th>
                    <th className="px-2 py-1 border">Tên</th>
                    <th className="px-2 py-1 border">Nội dung</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-2 py-1 border">CNAME</td>
                    <td className="px-2 py-1 border">
                      @ hoặc tên miền tùy chỉnh đã nhập
                    </td>
                    <td className="px-2 py-1 border">uyu.vn</td>
                  </tr>
                </tbody>
              </table>
            </li>
            <li>Lưu thay đổi và chờ 5 phút đến 48 giờ để DNS cập nhật.</li>
            <li>
              Kiểm tra kết nối bằng cách truy cập vào tên miền tùy chỉnh đã
              thêm.
            </li>
          </ol>
          <p className="mt-3 text-sm text-gray-700">
            Lưu ý: Các bước có thể khác nhau tùy nhà cung cấp DNS. Tham khảo tài
            liệu hoặc hỗ trợ kỹ thuật nếu cần.
          </p>
        </div>
      )}
    </div>
  );
};

export default DNSInstructions;
