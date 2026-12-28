import type { CrudFilter, LogicalFilter } from "@refinedev/core";
import { Input } from "@/components/ui/input";

export const filterValue = (filters: CrudFilter[], field: string): string =>
    filters.find((filter): filter is LogicalFilter => "field" in filter && filter.field === field)?.value ?? "";

export function DateFilters({ filters, onChange }: {
    filters: CrudFilter[];
    onChange: (field: string, value: string) => void;
}) {
    const from = filterValue(filters, "from");
    const to = filterValue(filters, "to");
    return <details className="text-sm">
        <summary className="cursor-pointer">{from || to ? "Date filters (active)" : "Filter by date"}</summary>
        <div className="mt-2 flex flex-wrap gap-2">
            <label className="space-y-1">Created from<Input type="date" value={from} max={to || undefined} onChange={event => onChange("from", event.target.value)} /></label>
            <label className="space-y-1">Created through<Input type="date" value={to} min={from || undefined} onChange={event => onChange("to", event.target.value)} /></label>
        </div>
    </details>;
}
