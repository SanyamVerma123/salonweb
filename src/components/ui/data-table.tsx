import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  render?: (item: T, index: number) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T = Record<string, unknown>> {
  items: T[];
  columns: DataTableColumn<T>[];
  keyField?: string;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function getStatusVariant(status: string) {
  switch (status) {
    case 'pending': return 'pending' as const;
    case 'confirmed': return 'confirmed' as const;
    case 'completed': return 'completed' as const;
    case 'cancelled': return 'cancelled' as const;
    case 'Paid': case 'paid': return 'success' as const;
    case 'Unpaid': case 'unpaid': return 'danger' as const;
    default: return 'secondary' as const;
  }
}

export function DataTable({
  items,
  columns,
  keyField,
  isLoading = false,
  emptyMessage = "No results.",
  className,
}: {
  items: any[];
  columns: DataTableColumn<any>[];
  keyField?: string;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}) {
  if (isLoading) {
    return (
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)}>
      <div className="relative w-full overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className={col.headerClassName}>{col.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length > 0 ? (
              items.map((item, index) => (
                <motion.tr
                      key={String(keyField ? (item as Record<string, unknown>)[keyField as string] : index)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.3, ease: "easeInOut" }}
                  className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                >
                  {columns.map((col) => (
                    <TableCell key={col.key} className={col.cellClassName}>
                      {col.render ? col.render(item, index) : String((item as Record<string, unknown>)[col.key] ?? '')}
                    </TableCell>
                  ))}
                </motion.tr>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export { Avatar, AvatarFallback, AvatarImage, Badge };
