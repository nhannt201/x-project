// Balance.tsx
"use client";

import React from "react";
import { FaCoins } from "react-icons/fa";
import Link from "next/link";

interface BalanceProps {
  balance: number;
}

const Balance: React.FC<BalanceProps> = ({ balance = 0 }) => {
  return (
    <div className="flex items-center space-x-2">
      <FaCoins className="text-yellow-400" />
      <p className="text-sm">Số dư:</p>
      <p className="text-sm font-semibold text-green-500">
        {(typeof balance === "object" ? 0 : balance).toLocaleString("vi-VN", {
          style: "currency",
          currency: "VND",
        })}
      </p>
      <Link href="/payment" prefetch>
        <button className="ml-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
          Nạp thêm
        </button>
      </Link>
    </div>
  );
};

export default Balance;
