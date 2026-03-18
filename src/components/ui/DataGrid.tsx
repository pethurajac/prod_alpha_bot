import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./button";
import Pagination from "./pagination1";
import { RotateCcw, Search } from "lucide-react";

type Data = { [key: string]: any };

export type ColumnDefinition = {
  key: string;
  label: string;
  type?: string;
  disableSearch?: boolean;
  filterType?: "text" | "number" | "date" | "dropdown";
  filterOptions?: { label: string; value: string }[] | string[];
  renderCell?: (row: Data, column: ColumnDefinition) => any | string;
};

interface DataGridProps {
  data: Data[];
  title?: string;
  columns: ColumnDefinition[];
  headClassName?: string;
  bodyClassName?: string;
  hidePagination?: boolean;
  currentPage?: number;
  totalPages?: number;

  onPageChange?: (page: number) => void;
  rowsPerPage?: number;
  onRowsPerPageChange?: (val: number) => void;
  isNavigate?: boolean;
  rowClickable?: boolean;
  onFilterChange?: (value: Record<string, string>) => void; // updated
  loading?: boolean;
}

const DataGrid: React.FC<DataGridProps> = ({
  data,
  title,
  columns,
  hidePagination = false,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  rowsPerPage = 5,
  onRowsPerPageChange,
  rowClickable = false,
  onFilterChange,
  loading = false,
}) => {
  const navigate = useNavigate();
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>(
    {},
  );

  const handleColumnSearchChange = (columnKey: string, value: string) => {
    setColumnFilters((prev) => ({
      ...prev,
      [columnKey]: value,
    }));
  };

  const SkeletonRow: React.FC<{ columns: ColumnDefinition[] }> = ({
    columns,
  }) => (
    <tr className="border-b border-white/5">
      {columns.map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="animate-pulse h-3 bg-white/10 rounded-full w-full"></div>
        </td>
      ))}
    </tr>
  );

  const renderFilterInput = (col: ColumnDefinition) => {
    const value = columnFilters[col.key] || "";

    const baseInputClass =
      "w-full px-4 py-2 bg-white/5 text-white text-xs rounded-xl border border-white/10 focus:border-[#B2A4FF]/50 focus:ring-1 focus:ring-[#B2A4FF]/50 outline-none transition-all placeholder:text-white/20";

    switch (col.filterType) {
      case "number":
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleColumnSearchChange(col.key, e.target.value)}
            className={baseInputClass}
          />
        );

      case "date":
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => handleColumnSearchChange(col.key, e.target.value)}
            className={baseInputClass}
          />
        );

      case "dropdown":
        return (
          <select
            value={value}
            onChange={(e) => handleColumnSearchChange(col.key, e.target.value)}
            className={`${baseInputClass} appearance-none cursor-pointer`}
          >
            <option value="" className="bg-[#1a1b21]">
              All
            </option>
            {col.filterOptions?.map((opt) => {
              const option =
                typeof opt === "string" ? { label: opt, value: opt } : opt;

              return (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-[#1a1b21]"
                >
                  {option.label}
                </option>
              );
            })}
          </select>
        );

      case "text":
      default:
        return (
          <input
            type="text"
            placeholder={`Filter...`}
            value={value}
            onChange={(e) => handleColumnSearchChange(col.key, e.target.value)}
            className={baseInputClass}
          />
        );
    }
  };

  return (
    <div className="w-full bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 shadow-2xl overflow-hidden transition-all duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 gap-4 border-b border-white/5">
        {title && (
          <div className="space-y-1">
            <h3 className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
              {title}
            </h3>
            <p className="text-white text-xl font-black tracking-tight uppercase">
              Registry Details
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {data.length >= 0 && (
            <>
              <Button
                variant="premium"
                size="lg"
                onClick={() => {
                  const cleanedFilters = Object.fromEntries(
                    Object.entries(columnFilters).filter(
                      ([_, v]) => v.trim() !== "",
                    ),
                  );
                  onFilterChange?.(cleanedFilters);
                }}
                className="flex-1 sm:flex-none h-10 px-6 rounded-xl text-[11px]"
              >
                <Search size={14} className="mr-2" />
                <span>Execute Search</span>
              </Button>

              <button
                onClick={() => {
                  setColumnFilters({});
                  onFilterChange?.({});
                }}
                className="h-10 px-4 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.95]"
                title="Reset Filters"
              >
                <RotateCcw size={14} className="text-[#B2A4FF]" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-white/[0.02] text-[#B2A4FF] whitespace-nowrap border-b border-white/5">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.15em]"
                >
                  {col.label}
                </th>
              ))}
            </tr>

            {/* Column search */}
            <tr className="bg-white/[0.01]">
              {columns.map((col) => (
                <th key={`search-${col.key}`} className="px-6 py-3">
                  {!col.disableSearch ? renderFilterInput(col) : <div />}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: rowsPerPage }).map((_, i) => (
                <SkeletonRow key={`skeleton-${i}`} columns={columns} />
              ))
            ) : data?.length > 0 ? (
              data.map((row, i) => (
                <tr
                  key={row._id || i}
                  className={`
                    group transition-all duration-200
                    ${
                      row.primary
                        ? "bg-[#B2A4FF]/5 hover:bg-[#B2A4FF]/10 text-[#B2A4FF]"
                        : "hover:bg-white/[0.03] text-white/70 hover:text-white"
                    }
                    ${rowClickable ? "cursor-pointer" : ""}
                  `}
                >
                  {columns.map((col, j) => (
                    <td
                      key={j}
                      className="px-6 py-4 text-xs font-bold tabular-nums"
                    >
                      {col.renderCell
                        ? col.renderCell(row, col)
                        : (row[col.key] ?? "--")}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center py-20">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/20">
                      <Search size={24} />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">
                      No matching records found
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!hidePagination && (
        <div className="flex flex-col sm:flex-row justify-between items-center p-6 gap-6 border-t border-white/5 bg-white/[0.01]">
          <div className="flex items-center gap-4 text-[11px] font-black uppercase tracking-widest text-white/40">
            <span>Visual Density</span>
            <div className="relative">
              <select
                value={rowsPerPage}
                onChange={(e) =>
                  onRowsPerPageChange?.(parseInt(e.target.value))
                }
                className="appearance-none bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white outline-none cursor-pointer hover:bg-white/10 transition-all font-black text-[10px]"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size} className="bg-[#1a1b21]">
                    {size} Rows
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="scale-90 sm:scale-100 transition-transform">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange ?? (() => {})}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DataGrid;
