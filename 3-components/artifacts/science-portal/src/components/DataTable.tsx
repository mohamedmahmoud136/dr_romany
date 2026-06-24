import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Column {
  key: string;
  header: string;
  render?: (value: any, item: any) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  searchable?: boolean;
}

export function DataTable({ columns, data, searchable = true }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = data.filter(item =>
    !searchTerm || Object.values(item).some(
      val => String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="space-y-3">
      {searchable && (
        <div className="flex items-center relative max-w-xs">
          <Search className="absolute left-3 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-8 pr-8 h-8 text-sm bg-muted/50 border-transparent focus:bg-background focus:border-input"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="rounded-xl border overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              {columns.map(col => (
                <TableHead key={col.key} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground h-9 px-4">
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence mode="popLayout">
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="text-center h-28 text-muted-foreground text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-8 h-8 opacity-20" />
                      <span>No results found</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((row, i) => (
                  <motion.tr
                    key={i}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    className="border-b last:border-0 transition-colors hover:bg-muted/30 group"
                    data-testid={`table-row-${i}`}
                  >
                    {columns.map(col => (
                      <TableCell key={col.key} className="px-4 py-3 text-sm">
                        {col.render ? col.render(row[col.key], row) : (
                          <span className="text-foreground/80">{row[col.key]}</span>
                        )}
                      </TableCell>
                    ))}
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>
      {filteredData.length > 0 && (
        <p className="text-xs text-muted-foreground text-right">
          {filteredData.length} of {data.length} record{data.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
