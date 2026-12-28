import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, Copy, KeyRound, Pencil, Plus, RotateCw, Search, Trash2, UsersRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useTable } from "@refinedev/react-table";
import { useList } from "@refinedev/core";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { ListView } from "@/components/refine-ui/views/list-view";
import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { DateFilters, filterValue } from "./list-filters";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import UploadWidget from "@/components/upload-widget";
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants";
import { send, useRemote } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { catalog, days, detailsPath, displayDate, initials, statusText, type RecordRow, type Resource, type Schedule } from "./catalog";


type OnePayload = { data: RecordRow };
const columnLabels: Record<string, string> = { createdAt: "Created" };
const sortable = ["name", "email", "role", "code", "status", "capacity", "createdAt"];

function Pill({ value }: { value?: string }) {
    return value ? <Badge variant={value === "admin" || value === "active" ? "default" : "secondary"}>{statusText[value] ?? value}</Badge> : <>—</>;
}

export function Seats({ row }: { row: RecordRow }) {
    return <div className={`seats seats-${row.capacityBand ?? "available"}`}>
        <span>{row.enrolledCount ?? 0} / {row.capacity} seats{row.capacityBand === "full" ? " · Full" : row.capacityBand === "near" ? " · Near capacity" : ""}</span>
        <progress aria-label="Seats filled" max={row.capacity || 1} value={row.enrolledCount ?? 0} />
    </div>;
}

function Cell({ row, column, resource }: { row: RecordRow; column: string; resource: Resource }) {
    const Icon = catalog[resource].icon;
    if (column === "name") return <Link className="record-name" to={detailsPath(resource, row.id)}>
        <span className="record-icon">{resource === "users" ? initials(row.name) : <Icon size={15} />}</span>
        {row.name}
    </Link>;
    if (column === "capacity") return <Seats row={row} />;
    if (column === "status" || column === "role") return <Pill value={row[column]} />;
    if (column === "createdAt") return <>{displayDate(row.createdAt)}</>;
    if (column === "department" || column === "subject" || column === "teacher") return <>{row[column]?.name ?? "—"}</>;
    if (column === "code" || column === "email" || column === "description") return <>{row[column] || "—"}</>;
    return null;
}

function Notice({ error }: { error?: string }) {
    return error ? <p role="alert" className="notice error">{error}</p> : null;
}

export function Confirm({ title, description, children, onConfirm }: { title: string; description: string; children: ReactNode; onConfirm: () => void }) {
    return <AlertDialog>
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>Confirm</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>;
}

export function JoinClass() {
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    return <form className="join-form surface" onSubmit={async event => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get("code")).trim();
        setBusy(true);
        setError("");
        try {
            const result = await send<{ data: { id: number } }>("classes/join", "POST", { code });
            navigate(detailsPath("classes", result.data.id));
        } catch (error) { setError((error as Error).message); }
        finally { setBusy(false); }
    }}>
        <div><h2><KeyRound size={18} /> Join a class</h2><p>Enter the invite code shared by your teacher.</p></div>
        <div className="inline-form"><Input aria-label="Invite code" name="code" placeholder="Invite code" autoComplete="off" required maxLength={64} /><Button disabled={busy}>Join class</Button></div>
        <Notice error={error} />
    </form>;
}

export function RecordList({ resource }: { resource: "users" | "departments" }) {
    const config = catalog[resource];
    const { query: departments } = useList<{ id: number; name: string }>({
        resource: "departments", pagination: { pageSize: 100 }, queryOptions: { enabled: resource === "users" },
    });
    const columns = useMemo<ColumnDef<RecordRow>[]>(() => config.columns.map(key => ({
        id: key,
        accessorKey: key,
        size: key === "description" || key === "email" ? 230 : 145,
        header: ({ column }) => <span className="column-title capitalize">{columnLabels[key] ?? key}
            {sortable.includes(key) && <DataTableSorter column={column} />}</span>,
        cell: ({ row }) => <Cell row={row.original} column={key} resource={resource} />,
    })), [config, resource]);
    const table = useTable<RecordRow>({
        columns,
        refineCoreProps: { resource, pagination: { pageSize: 10, mode: "server" }, sorters: { mode: "server" } },
    });
    const { tableQuery, filters, setFilters, setCurrentPage } = table.refineCore;
    const update = (field: string, value: string) => {
        setFilters([{ field, operator: field === "name" ? "contains" : "eq", value: value || undefined }]);
        setCurrentPage(1);
    };
    return <ListView>
        <Breadcrumb />
        <h1 className="page-title">List of {config.label}</h1>
        <div className="intro-row">
            <p>{resource === "users" ? "Manage student, teacher, and administrator accounts." : "Manage your academic departments."}</p>
            <div className="flex flex-wrap items-start gap-2">
                <div className="search-field">
                    <Search className="search-icon" />
                    <Input className="pl-10" aria-label={`Search ${config.label.toLowerCase()}`} placeholder="Search by name…" value={filterValue(filters, "name")} onChange={event => update("name", event.target.value)} />
                </div>
                {resource === "users" && <>
                    <select className="native-select w-auto" aria-label="Filter by role" value={filterValue(filters, "role")} onChange={event => update("role", event.target.value)}>
                        <option value="">All Roles</option><option value="admin">Admin</option><option value="teacher">Teacher</option><option value="student">Student</option>
                    </select>
                    <select className="native-select w-auto" aria-label="Filter by department" value={filterValue(filters, "departmentId")} onChange={event => update("departmentId", event.target.value)}>
                        <option value="">All Departments</option>
                        {departments.data?.data.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                    </select>
                </>}
                <CreateButton />
            </div>
        </div>
        <DateFilters filters={filters} onChange={update} />
        {departments.isError && <Notice error={departments.error.message} />}
        {tableQuery.isError ? <Notice error={tableQuery.error.message} /> : <DataTable table={table} />}
    </ListView>;
}

function Lookup({ label, path, initial, onChange, optional = false }: {
    label: string; path: string; initial?: { id: string | number; name: string }; onChange: (value: string) => void; optional?: boolean;
}) {
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState(initial);
    const { data, pending, error } = useRemote<{ data: RecordRow[] }>(`${path}${path.includes("?") ? "&" : "?"}${new URLSearchParams({ search: query, sort: "name", order: "asc", limit: "30" })}`);
    const choices = data?.data ?? [];
    const options = selected && !choices.some(row => String(row.id) === String(selected.id)) ? [selected, ...choices] : choices;
    return <div className="lookup">
        <label>Find {label.toLowerCase()}<div className="inline-form">
            <Input aria-label={`Find ${label.toLowerCase()}`} value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => {
                if (event.key === "Enter") { event.preventDefault(); setQuery(search.trim()); }
            }} maxLength={150} />
            <Button type="button" variant="outline" onClick={() => setQuery(search.trim())}>Search</Button>
        </div></label>
        <label>{label}<select className="native-select" required={!optional} value={selected?.id ?? ""} onChange={event => {
            setSelected(options.find(row => String(row.id) === event.target.value));
            onChange(event.target.value);
        }}>
            <option value="">{optional ? "None" : pending ? "Loading…" : choices.length ? `Select ${label.toLowerCase()}` : "No matches"}</option>
            {options.map(row => <option key={row.id} value={row.id}>{row.name}{'email' in row && row.email ? ` · ${row.email}` : ""}</option>)}
        </select></label>
        <Notice error={error} />
    </div>;
}

function FormFields({ resource, row }: { resource: Resource; row?: RecordRow }) {
    const [departmentId, setDepartmentId] = useState(row?.departmentId ? String(row.departmentId) : "");
    const [subjectId, setSubjectId] = useState(row?.subjectId ? String(row.subjectId) : "");
    const [teacherId, setTeacherId] = useState(row?.teacherId ?? "");
    const [schedule, setSchedule] = useState(() => (row?.schedules ?? []).map((entry, key) => ({ ...entry, key })));
    const [nextKey, setNextKey] = useState(schedule.length);
    const [banner, setBanner] = useState(row?.bannerUrl ? { url: row.bannerUrl, publicId: row.bannerCldPubId ?? "" } : null);
    const updateSchedule = (key: number, update: Partial<Schedule>) => setSchedule(entries => entries.map(entry => entry.key === key ? { ...entry, ...update } : entry));

    return <>
        <label>Name<Input name="name" defaultValue={row?.name} required maxLength={255} /></label>
        {resource === "users" ? <>
            <label>Email<Input type="email" name="email" required maxLength={254} defaultValue={row?.email} /></label>
            <label>Role<select className="native-select" name="role" defaultValue={row?.role ?? "student"}>
                <option value="student">Student</option><option value="teacher">Teacher</option><option value="admin">Admin</option>
            </select></label>
            {!row && <label>Initial password<Input type="password" name="password" required minLength={8} maxLength={128} autoComplete="new-password" /><small>Use at least eight characters.</small></label>}
        </> : <>
            {resource !== "classes" && <label>Code<Input name="code" defaultValue={row?.code} required maxLength={50} /></label>}
            <label>Description<Textarea name="description" defaultValue={row?.description} maxLength={resource === "classes" ? 10000 : 255} rows={3} /></label>
        </>}
        {(resource === "subjects" || resource === "users") && <>
            <Lookup path="departments" label="Department" initial={row?.department} onChange={setDepartmentId} optional={resource === "users"} />
            <input type="hidden" name="departmentId" value={departmentId} />
        </>}
        {resource === "classes" && <>
            <div className="form-grid">
                <Lookup path="subjects" label="Subject" initial={row?.subject} onChange={setSubjectId} />
                <Lookup path="users?role=teacher" label="Teacher" initial={row?.teacher} onChange={setTeacherId} />
            </div>
            <input type="hidden" name="subjectId" value={subjectId} />
            <input type="hidden" name="teacherId" value={teacherId} />
            <div className="form-grid">
                <label>Capacity<Input name="capacity" type="number" min={Math.max(1, row?.enrolledCount ?? 0)} max={2147483647} step={1} required defaultValue={row?.capacity ?? 50} /></label>
                <label>Status<select className="native-select" name="status" defaultValue={row?.status ?? "active"}>
                    <option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archived</option>
                </select></label>
            </div>
            <fieldset className="schedule-form">
                <legend>Weekly schedule</legend>
                {schedule.map(({ key, day, startTime, endTime }) => <div key={key} className="schedule-entry">
                    <label>Day<select className="native-select" value={day} onChange={event => updateSchedule(key, { day: event.target.value })}>{days.map(day => <option key={day}>{day}</option>)}</select></label>
                    <label>Starts<Input type="time" value={startTime} required onChange={event => updateSchedule(key, { startTime: event.target.value })} /></label>
                    <label>Ends<Input type="time" value={endTime} required onChange={event => updateSchedule(key, { endTime: event.target.value })} /></label>
                    <Button type="button" aria-label="Remove schedule entry" variant="ghost" size="icon" onClick={() => setSchedule(entries => entries.filter(entry => entry.key !== key))}><Trash2 size={16} /></Button>
                </div>)}
                <Button type="button" variant="outline" disabled={schedule.length >= 30} onClick={() => {
                    setSchedule(entries => [...entries, { key: nextKey, day: "Monday", startTime: "09:00", endTime: "10:00" }]);
                    setNextKey(value => value + 1);
                }}><Plus size={16} /> Add time</Button>
                <input type="hidden" name="schedules" value={JSON.stringify(schedule.map(({ day, startTime, endTime }) => ({ day, startTime, endTime })))} />
            </fieldset>
            {CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET && <div className="banner-form">
                <h2>Class banner</h2>
                <UploadWidget value={banner} onChange={setBanner} />
                {banner && <Button variant="ghost" type="button" onClick={() => setBanner(null)}>Remove banner</Button>}
                <input type="hidden" name="bannerUrl" value={banner?.url ?? ""} />
                <input type="hidden" name="bannerCldPubId" value={banner?.publicId ?? ""} />
            </div>}
        </>}
    </>;
}

export function RecordForm({ resource, editing = false }: { resource: Resource; editing?: boolean }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const config = catalog[resource];
    const path = editing ? `${resource}/${encodeURIComponent(id ?? "")}` : resource;
    const { data, pending, error } = useRemote<OnePayload>(editing ? path : null);
    const [saveError, setSaveError] = useState("");
    const [busy, setBusy] = useState(false);
    const back = editing && id ? detailsPath(resource, id) : `/${resource}`;

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const body: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
        if (resource === "classes") body.schedules = JSON.parse(String(body.schedules));
        setBusy(true);
        setSaveError("");
        try { const saved = await send<OnePayload>(path, editing ? "PUT" : "POST", body); navigate(detailsPath(resource, saved.data.id)); }
        catch (error) { setSaveError((error as Error).message); }
        finally { setBusy(false); }
    };

    const View = editing ? EditView : CreateView;
    return <View className={resource === "classes" ? "class-view" : undefined}>
        {editing ? <EditViewHeader resource={resource} title={`Edit ${config.singular}`} /> : <CreateViewHeader resource={resource} title={`Create ${config.singular}`} />}
        {data && <p className="text-muted-foreground">{data.data.name}</p>}
        {pending && <p role="status">Loading record…</p>}
        <Notice error={error} />
        {(!editing || data) && <form className="surface editor form-stack" onSubmit={submit}>
            <fieldset className="form-stack" disabled={busy}>
                <FormFields key={data?.data.id ?? "new"} resource={resource} row={data?.data} />
            </fieldset>
            <Notice error={saveError} />
            <div className="form-actions"><Button asChild variant="outline"><Link to={back}>Cancel</Link></Button><Button type="submit" disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : `Create ${config.singular}`}
            </Button></div>
        </form>}
    </View>;
}

type Student = { id: string; name: string; email: string; createdAt?: string | null };
export function Roster({ row, onUpdate }: { row: RecordRow; onUpdate: () => void }) {
    const path = `classes/${row.id}`;
    const { data, pending, error, reload } = useRemote<{ data: Student[] }>(`${path}/enrollments`);
    const [studentId, setStudentId] = useState("");
    const [lookupKey, setLookupKey] = useState(0);
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState("");
    async function update(method: "POST" | "DELETE", student: string) {
        setBusy(true);
        setFailure("");
        try {
            await send(`${path}/enrollments${method === "DELETE" ? `/${encodeURIComponent(student)}` : ""}`, method, method === "POST" ? { studentId: student } : undefined);
            setStudentId("");
            setLookupKey(key => key + 1);
            reload();
            onUpdate();
        } catch (error) { setFailure((error as Error).message); }
        finally { setBusy(false); }
    }
    return <section className="surface detail-panel">
        <h2><UsersRound size={19} /> Enrolled students</h2>
        <Notice error={error || failure} />
        {pending && <p role="status">Loading roster…</p>}
        {data?.data.length === 0 && <p className="muted">No students are enrolled.</p>}
        {!!data?.data.length && <div className="table-scroll"><table><thead><tr><th>Student</th><th>Email</th><th>Enrolled</th><th><span className="sr-only">Action</span></th></tr></thead><tbody>
            {data.data.map(student => <tr key={student.id}>
                <td>{student.name}</td><td>{student.email}</td><td>{displayDate(student.createdAt)}</td>
                <td><Confirm title={`Remove ${student.name}?`} description="This frees their seat in the class." onConfirm={() => void update("DELETE", student.id)}>
                    <Button variant="ghost" size="sm" disabled={busy}>Unenroll</Button>
                </Confirm></td>
            </tr>)}
        </tbody></table></div>}
        {row.status === "active" && row.capacityBand !== "full" && <form className="roster-form" onSubmit={event => {
            event.preventDefault();
            if (studentId) void update("POST", studentId);
        }}>
            <fieldset className="lookup" disabled={busy}>
                <Lookup key={lookupKey} path={`${path}/students`} label="Student" onChange={setStudentId} />
                <Button type="submit" disabled={!studentId || busy}><Plus size={16} /> Enroll student</Button>
            </fieldset>
        </form>}
    </section>;
}

export function Invite({ row, reload }: { row: RecordRow; reload: () => void }) {
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    return <section className="surface detail-panel">
        <h2><KeyRound size={19} /> Invite code</h2>
        <p className="muted">{row.status === "active" ? "Share this code with students to let them join." : "Invite codes can be used when the class is active."}</p>
        <Notice error={error} />
        <div className="invite-actions">
            <code>{row.inviteCode || "No code generated"}</code>
            {row.inviteCode && <Button variant="outline" onClick={async () => {
                setError("");
                try { await navigator.clipboard.writeText(row.inviteCode!); setCopied(true); }
                catch { setError("Select the invite code to copy it."); }
            }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy"}</Button>}
            <Confirm title={row.inviteCode ? "Replace invite code?" : "Generate an invite code?"}
                description={row.inviteCode ? "The current code will stop accepting new students immediately." : "Students can use the new code when the class is active."}
                onConfirm={async () => {
                    setError("");
                    setBusy(true);
                    try { await send(`classes/${row.id}/invite`, "POST"); setCopied(false); reload(); }
                    catch (error) { setError((error as Error).message); }
                    finally { setBusy(false); }
                }}>
                <Button variant="outline" disabled={busy}><RotateCw size={16} />{row.inviteCode ? "Rotate code" : "Generate code"}</Button>
            </Confirm>
        </div>
    </section>;
}

export function RecordDetail({ resource }: { resource: Exclude<Resource, "classes"> }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const identity = useIdentity();
    const path = `${resource}/${encodeURIComponent(id ?? "")}`;
    const { data, pending, error } = useRemote<OnePayload>(path);
    const [failure, setFailure] = useState("");
    const [deleting, setDeleting] = useState(false);
    const row = data?.data;
    const config = catalog[resource];
    const canDelete = identity.role === "admin" && !(resource === "users" && identity.id === id);
    return <div className="page-stack"><Breadcrumb />
        <Link className="back-link" to={`/${resource}`}><ArrowLeft size={15} /> Back to {config.label.toLowerCase()}</Link>
        {pending && !row && <p role="status">Loading record…</p>}
        <Notice error={error || failure} />
        {row && <>
            <div className="page-intro"><div><h1>{row.name}</h1>{row.description && <p>{row.description}</p>}</div>
                {identity.role === "admin" && <div className="detail-actions">
                    <Button variant="outline" asChild><Link to={`/${resource}/edit/${encodeURIComponent(row.id)}`}><Pencil size={16} /> Edit</Link></Button>
                    {canDelete && <Confirm title={`Delete ${row.name}?`} description="This permanently deletes the record. Records with dependencies must be cleared first."
                        onConfirm={async () => {
                            setFailure("");
                            setDeleting(true);
                            try { await send(path, "DELETE"); navigate(`/${resource}`); }
                            catch (error) { setFailure((error as Error).message); setDeleting(false); }
                        }}><Button variant="destructive" disabled={deleting}><Trash2 size={16} /> Delete</Button></Confirm>}
                </div>}
            </div>
            <section className="surface detail-panel">
                <h2 className="first-letter:uppercase">{config.singular} details</h2>
                <dl className="detail-grid">
                    {row.code && <div><dt>Code</dt><dd>{row.code}</dd></div>}
                    {row.email && <div><dt>Email</dt><dd>{row.email}</dd></div>}
                    {row.role && <div><dt>Role</dt><dd><Pill value={row.role} /></dd></div>}
                    {row.department && <div><dt>Department</dt><dd><Link className="text-link" to={detailsPath("departments", row.department.id)}>{row.department.name}</Link></dd></div>}
                    <div><dt>Created</dt><dd>{displayDate(row.createdAt)}</dd></div>
                    <div><dt>Last updated</dt><dd>{displayDate(row.updatedAt)}</dd></div>
                </dl>
            </section>
        </>}
    </div>;
}
