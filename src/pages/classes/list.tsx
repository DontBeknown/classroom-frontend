import { useEffect, useRef, useState } from 'react';
import { useTable } from '@refinedev/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { CreateButton } from '@/components/refine-ui/buttons/create';
import { DataTable } from '@/components/refine-ui/data-table/data-table';
import { Breadcrumb } from '@/components/refine-ui/layout/breadcrumb';
import { ListView } from '@/components/refine-ui/views/list-view';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type ClassListItem = {
    id: number;
    name: string;
    description: string;
    capacity: number;
    status: 'active' | 'inactive' | 'archived';
    subject: { name: string; code: string };
    teacher: { name: string };
};

function ClassDetailsDialog({ item, trigger, onClose }: {
    item: ClassListItem;
    trigger: HTMLButtonElement | null;
    onClose: () => void;
}) {
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent
                className="max-h-[85dvh] overflow-y-auto whitespace-normal"
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    trigger?.focus();
                }}
            >
                <DialogTitle className="pr-8 wrap-anywhere">{item.name}</DialogTitle>
                <DialogDescription>Class details</DialogDescription>
                <dl className="grid gap-3 text-sm wrap-anywhere">
                    <div>
                        <dt className="font-medium">Subject</dt>
                        <dd>{item.subject.name} ({item.subject.code})</dd>
                    </div>
                    <div>
                        <dt className="font-medium">Teacher</dt>
                        <dd>{item.teacher.name}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">Capacity</dt>
                        <dd>{item.capacity}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">Status</dt>
                        <dd className="capitalize">{item.status}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">Description</dt>
                        <dd className="whitespace-pre-wrap">{item.description || 'No description provided.'}</dd>
                    </div>
                </dl>
            </DialogContent>
        </Dialog>
    );
}

const columns: ColumnDef<ClassListItem>[] = [
    {
        accessorKey: 'name',
        header: 'Class',
        cell: ({ row }) => (
            <button type="button" aria-haspopup="dialog" className="block w-full cursor-pointer truncate text-left">
                {row.original.name}
            </button>
        ),
    },
    {
        id: 'subject',
        accessorFn: ({ subject }) => `${subject.name} (${subject.code})`,
        header: 'Subject',
    },
    { id: 'teacher', accessorKey: 'teacher.name', header: 'Teacher' },
    { accessorKey: 'capacity', header: 'Capacity', size: 90 },
    {
        accessorKey: 'status',
        header: 'Status',
        size: 100,
        cell: ({ row }) => (
            <Badge variant={row.original.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                {row.original.status}
            </Badge>
        ),
    },
    { accessorKey: 'description', header: 'Description', size: 250 },
];

const ClassesList = () => {
    const tableContainer = useRef<HTMLDivElement>(null);
    const [tableWidth, setTableWidth] = useState(0);
    const [selectedClass, setSelectedClass] = useState<{
        item: ClassListItem;
        trigger: HTMLButtonElement | null;
    } | null>(null);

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
        },
    });
    const { tableQuery, filters, setFilters, setCurrentPage } = table.refineCore;
    const searchQuery = filters.find(filter => 'field' in filter && filter.field === 'name')?.value ?? '';
    const status = filters.find(filter => 'field' in filter && filter.field === 'status')?.value ?? 'all';

    return (
        <ListView>
            <Breadcrumb />
            <h1 className="page-title">List of Classes</h1>
            <div className="actions-row">
                <div className="search-field">
                    <Search className="search-icon" />
                    <Input
                        aria-label="Search by class name, subject name, or subject code"
                        placeholder="Search classes..."
                        className="pl-10 w-full"
                        value={searchQuery}
                        onChange={(event) => {
                            setFilters([{ field: 'name', operator: 'contains', value: event.target.value || undefined }]);
                            setCurrentPage(1);
                        }}
                    />
                </div>
                <div className="flex gap-2">
                    <Select value={status} onValueChange={(value) => {
                        setFilters([{ field: 'status', operator: 'eq', value: value === 'all' ? undefined : value }]);
                        setCurrentPage(1);
                    }}>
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
                    <CreateButton />
                </div>
            </div>
            <div ref={tableContainer} className="min-w-0">
                {tableQuery.isError ? (
                    <p role="alert" className="text-destructive">Could not load classes. {tableQuery.error.message}</p>
                ) : (
                    <DataTable
                        table={table}
                        onRowClick={(item, row) => setSelectedClass({
                            item,
                            trigger: row.querySelector('button[aria-haspopup="dialog"]'),
                        })}
                    />
                )}
            </div>
            {selectedClass && <ClassDetailsDialog {...selectedClass} onClose={() => setSelectedClass(null)} />}
        </ListView>
    );
};

export default ClassesList;
