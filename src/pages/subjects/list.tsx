import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { useMemo } from "react";
import { useList } from "@refinedev/core";
import { Link } from "react-router";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { useTable } from "@refinedev/react-table";
import { Subject } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { useIdentity } from "@/lib/identity";
import { detailsPath } from "@/pages/catalog";
import { DateFilters, filterValue } from "@/pages/list-filters";


const SubjectList = () => {
    const { role } = useIdentity();
    const { query: departments } = useList<{ id: number; name: string }>({
        resource: "departments",
        pagination: { pageSize: 100 },
        sorters: [{ field: "name", order: "asc" }],
    });

    const subjecttable = useTable<Subject>({
        columns: useMemo<ColumnDef<Subject>[]>(() => [
            {
                id: 'code',
                accessorKey: 'code',
                size: 100,
                header: ({ column }) => <p className="column-title ml-2">Code <DataTableSorter column={column} /></p>,
                cell: ({ getValue }) => <Badge>{getValue<string>()}</Badge>
            },
            {
                id: 'name',
                accessorKey: 'name',
                size: 200,
                header: ({ column }) => <p className="column-title ml-2">Name <DataTableSorter column={column} /></p>,
                cell: ({ row }) => <Link className="text-foreground hover:underline" to={detailsPath("subjects", row.original.id)}>{row.original.name}</Link>,
                filterFn: 'includesString'
            },
            {
                id: 'department',
                accessorKey: 'department.name',
                size: 150,
                header: () => <p className="column-title ml-2">Department</p>,
                cell: ({ getValue }) => <Badge variant="secondary">{getValue<string>()}</Badge>,
            },
            {
                id: 'description',
                accessorKey: 'description',
                size: 300,
                header: () => <p className="column-title ml-2">Description</p>,
                cell: ({ getValue }) => <span className="text-foreground">{getValue<string>()}</span>,
            }
        ], []),
        refineCoreProps: {
            resource: 'subjects',
            pagination: { pageSize: 10, mode: 'server' },
            sorters: { mode: "server" },
        }
    });
    const { filters, setFilters, setCurrentPage, tableQuery } = subjecttable.refineCore;
    const update = (field: string, value: string) => {
        setFilters([{ field, operator: field === "name" ? "contains" : "eq", value: value || undefined }]);
        setCurrentPage(1);
    };
    return (
        <ListView>
            <Breadcrumb />
            <h1 className="page-title">List of Subjects</h1>
            <div className="intro-row">
                <p> Quick access to essential metrics and management tools.</p>
                <div className="action-row">
                    <div className="search-field">
                        <Search className="search-icon" />
                        <Input
                            type="text"
                            aria-label="Search by name"
                            placeholder="Search by name..."
                            className="pl-10 w-full"
                            value={filterValue(filters, "name")}
                            onChange={event => update("name", event.target.value)}
                        />
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                        <Select value={filterValue(filters, "departmentId") || "all"} onValueChange={value => update("departmentId", value === "all" ? "" : value)}>
                            <SelectTrigger aria-label="Filter by department">
                                <SelectValue placeholder="Filter by department" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    All Departments
                                </SelectItem>
                                {departments.data?.data.map(department => (
                                    <SelectItem key={department.id}
                                        value={String(department.id)}>
                                        {department.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {role === "admin" && <CreateButton />}
                    </div>
                </div>
            </div>

            {departments.isError && <p role="alert" className="text-destructive">{departments.error.message}</p>}
            {tableQuery.isError ? <p role="alert" className="text-destructive">{tableQuery.error.message}</p> : <DataTable table={subjecttable} />}
            <DateFilters filters={filters} onChange={update} />
        </ListView>
    );
};

export default SubjectList;
