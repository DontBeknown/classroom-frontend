import { useEffect, useRef, useState } from 'react';
import { useTable } from '@refinedev/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { CreateButton } from '@/components/refine-ui/buttons/create';
import { DataTable } from '@/components/refine-ui/data-table/data-table';
import { Breadcrumb } from '@/components/refine-ui/layout/breadcrumb';
import { ListView } from '@/components/refine-ui/views/list-view';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShowButton } from '@/components/refine-ui/buttons/show';
import { DataTableSorter } from '@/components/refine-ui/data-table/data-table-sorter';
import { useIdentity } from '@/lib/identity';
import { DateFilters, filterValue } from '@/pages/list-filters';
import { JoinClass } from '@/pages/records';

type ClassListItem = {
    id: number;
    name: string;
    description: string;
    capacity: number;
    enrolledCount: number;
    capacityBand: 'available' | 'near' | 'full';
    status: 'active' | 'inactive' | 'archived';
    subject: { name: string; code: string };
    teacher: { name: string };
};

const columns: ColumnDef<ClassListItem>[] = [
    { accessorKey: 'name', header: ({ column }) => <span className="column-title">Class <DataTableSorter column={column} /></span> },
    {
        id: 'subject',
        accessorFn: ({ subject }) => `${subject.name} (${subject.code})`,
        header: 'Subject',
    },
    { id: 'teacher', accessorKey: 'teacher.name', header: 'Teacher' },
    {
        accessorKey: 'capacity',
        header: ({ column }) => <span className="column-title">Capacity <DataTableSorter column={column} /></span>,
        size: 145,
        cell: ({ row }) => <span>
            {row.original.enrolledCount ?? 0} / {row.original.capacity}
            {row.original.capacityBand === "full" && <Badge variant="destructive" className="ml-2">Full</Badge>}
            {row.original.capacityBand === "near" && <Badge variant="secondary" className="ml-2">Near capacity</Badge>}
        </span>,
    },
    {
        accessorKey: 'status',
        header: ({ column }) => <span className="column-title">Status <DataTableSorter column={column} /></span>,
        size: 100,
        cell: ({ row }) => (
            <Badge variant={row.original.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                {row.original.status}
            </Badge>
        ),
    },
    { accessorKey: 'description', header: 'Description', size: 250 },
    {
        id: 'details',
        size: 140,
        header: () => <p className="column-title">Details</p>,
        cell: ({ row }) => <ShowButton
            resource="classes"
            recordItemId={row.original.id}
            variant="outline"
            size="sm">View</ShowButton>
    }
];

const ClassesList = () => {
    const { role } = useIdentity();
    const tableContainer = useRef<HTMLDivElement>(null);
    const [tableWidth, setTableWidth] = useState(0);

    useEffect(() => {
        const container = tableContainer.current;
        if (!container) return;

        const observer = new ResizeObserver(() => setTableWidth(container.clientWidth));
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    const table = useTable<ClassListItem>({
        columns,
        state: {
            columnVisibility: {
                status: tableWidth >= 330,
                subject: tableWidth >= 500,
                teacher: tableWidth >= 650,
                capacity: tableWidth >= 750,
                description: tableWidth >= 1000,
            },
        },
        refineCoreProps: {
            resource: 'classes',
            pagination: { pageSize: 10, mode: 'server' },
            sorters: { mode: 'server' },
        },
    });
    const { tableQuery, filters, setFilters, setCurrentPage } = table.refineCore;
    const update = (field: string, value: string) => {
        setFilters([{ field, operator: field === "name" ? "contains" : "eq", value: value || undefined }]);
        setCurrentPage(1);
    };

    return (
        <ListView>
            <Breadcrumb />
            <h1 className="page-title">{role === "student" ? "My Classes" : "List of Classes"}</h1>
            {role === "student" && <JoinClass />}
            <div className="actions-row">
                <div className="search-field">
                    <Search className="search-icon" />
                    <Input
                        aria-label="Search by class name, subject name, or subject code"
                        placeholder="Search classes..."
                        className="pl-10 w-full"
                        value={filterValue(filters, "name")}
                        onChange={event => update("name", event.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Select value={filterValue(filters, "status") || "all"} onValueChange={value => update("status", value === "all" ? "" : value)}>
                        <SelectTrigger aria-label="Filter by status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={filterValue(filters, "capacity") || "all"} onValueChange={value => update("capacity", value === "all" ? "" : value)}>
                        <SelectTrigger aria-label="Filter by capacity"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Capacity</SelectItem>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="near">Near Capacity</SelectItem>
                            <SelectItem value="full">Full</SelectItem>
                        </SelectContent>
                    </Select>
                    {role === "admin" && <CreateButton />}
                </div>
            </div>
            <div ref={tableContainer} className="min-w-0">
                {tableQuery.isError ? (
                    <p role="alert" className="text-destructive">Could not load classes. {tableQuery.error.message}</p>
                ) : (
                    <DataTable table={table} />
                )}
            </div>
            <DateFilters filters={filters} onChange={update} />
        </ListView>
    );
};

export default ClassesList;
