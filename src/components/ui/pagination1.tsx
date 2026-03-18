import React from "react";
import { FaChevronLeft, FaChevronRight, FaChevronDown } from "react-icons/fa";
import { Button } from "./button";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  totalPages,
  currentPage,
  onPageChange,
}) => {
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    pages.push(1);
    if (startPage > 2) pages.push("...");
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    if (endPage < totalPages - 1) pages.push("...");
    pages.push(totalPages);

    return pages;
  };

  const handlePageSelect = (page: number) => {
    onPageChange(page);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-2xl border border-white/10">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all disabled:opacity-20 disabled:hover:bg-transparent"
        >
          <FaChevronLeft size={10} />
        </button>

        <div className="flex items-center gap-1 px-1">
          {getPageNumbers().map((page, index) =>
            typeof page === "number" ? (
              <Button
                key={index}
                variant={currentPage === page ? "premium" : "ghost"}
                onClick={() => onPageChange(page)}
                className={`w-9 h-9 rounded-xl text-[11px] font-black ${
                  currentPage === page
                    ? "text-black"
                    : "text-white/40 hover:bg-white/10"
                }`}
              >
                {page}
              </Button>
            ) : (
              <span
                key={index}
                className="w-6 text-center text-white/20 font-black"
              >
                {page}
              </span>
            ),
          )}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all disabled:opacity-20 disabled:hover:bg-transparent"
        >
          <FaChevronRight size={10} />
        </button>
      </div>

      <div className="relative">
        <select
          value={currentPage}
          onChange={(e) => handlePageSelect(Number(e.target.value))}
          className="appearance-none bg-white/5 border border-white/10 rounded-2xl h-11 px-5 pr-10 text-[11px] font-black uppercase tracking-widest text-white outline-none cursor-pointer hover:bg-white/10 transition-all"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <option key={page} value={page} className="bg-[#1a1b21] text-white">
              Jump to Page {page}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
          <FaChevronDown size={10} />
        </div>
      </div>
    </div>
  );
};

export default Pagination;
