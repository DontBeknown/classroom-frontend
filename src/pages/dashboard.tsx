import { Activity, ArrowUpRight, BookOpen, Building2, CalendarDays, ChartNoAxesCombined, CircleAlert, GraduationCap, Plus, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { useRemote } from "@/lib/api";
import { catalog, detailsPath, displayDate, listPath, statusText, type Resource } from "./catalog";

type Point = { label: string; value: number };
type Snapshot = {
    users: number; departments: number; subjects: number; classes: number; enrollments: number;
    activeClasses: number; openSeats: number; capacityWarnings: number;
    trend: Point[]; byDepartment: Point[]; capacityStatus: Point[]; distribution: Point[];
    activity: { id: number; resource: Resource; recordId: string; action: string; label: string; createdAt: string }[];
};

const number = (value: number | undefined) => value === undefined ? "—" : value.toLocaleString();
const roleColors = { student: "var(--dashboard-mauve)", teacher: "var(--dashboard-blue)", admin: "var(--dashboard-pink)" };
const capacityColors = { Available: "var(--dashboard-teal)", "Near capacity": "var(--dashboard-peach)", Full: "var(--dashboard-red)" };
const chartTip = { border: "1px solid var(--border)", borderRadius: 9, background: "var(--card)", color: "var(--card-foreground)", fontSize: 13 };
const tooltipValue = (value: number) => number(value);
const chartLabel = (data: Point[]) => data.map(row => `${row.label}: ${row.value}`).join(", ");

function Donut({ data, colors, totalLabel }: { data: Point[]; colors: Record<string, string>; totalLabel: string }) {
    const total = data.reduce((sum, row) => sum + row.value, 0);
    const slices = total ? data.filter(row => row.value > 0) : [{ label: "", value: 1 }];
    const fill = (label: string) => colors[label] ?? "var(--muted)";
    return <>
        <div className="donut" role="img" aria-label={chartLabel(data) || "No data available"}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                    <Pie data={slices} dataKey="value" nameKey="label" innerRadius="68%" outerRadius="95%" startAngle={90} endAngle={-270} paddingAngle={slices.length > 1 ? 3 : 0} stroke="none" isAnimationActive={false}>
                        {slices.map(row => <Cell key={row.label} fill={fill(row.label)} />)}
                    </Pie>
                    {total > 0 && <Tooltip contentStyle={chartTip} formatter={tooltipValue} />}
                </PieChart>
            </ResponsiveContainer>
            <div className="donut-value" aria-hidden><strong>{number(total)}</strong><span>{totalLabel}</span></div>
        </div>
        <ul className="chart-legend">
            {data.map(row => <li key={row.label}><i style={{ background: fill(row.label) }} /><span>{statusText[row.label] ?? row.label}</span><strong>{number(row.value)}</strong></li>)}
        </ul>
    </>;
}

export default function Dashboard() {
    const { data, error, pending, reload } = useRemote<{ data: Snapshot }>("dashboard");
    const snapshot = data?.data;
    const metrics = [
        { title: "Total users", value: snapshot?.users, caption: "Across all roles", icon: UsersRound, href: "/users" },
        { title: "Departments", value: snapshot?.departments, caption: snapshot ? `${number(snapshot.subjects)} subjects offered` : "Academic departments", icon: Building2, href: "/departments" },
        { title: "Total classes", value: snapshot?.classes, caption: snapshot ? `${number(snapshot.activeClasses)} active classes` : "Across all statuses", icon: GraduationCap, href: "/classes" },
        { title: "Enrollments", value: snapshot?.enrollments, caption: snapshot ? `${number(snapshot.openSeats)} open seats in active classes` : "Student seats filled", icon: BookOpen, href: "/classes" },
    ];
    return <div className="page-stack dashboard">
        <Breadcrumb />
        <div className="page-intro dashboard-intro">
            <div><h1>Dashboard</h1><p>Track classroom activity, enrollment, and capacity.</p></div>
            <div className="dashboard-actions">
                <span className="date-chip"><CalendarDays size={16} />{new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date())}</span>
                <Button asChild><Link to="/classes/create"><Plus size={17} /> New class</Link></Button>
            </div>
        </div>
        {error && <div className="notice error" role="alert"><span>{error}</span><Button variant="outline" size="sm" onClick={reload}>Retry</Button></div>}
        {pending && <span className="sr-only" role="status">Loading dashboard statistics…</span>}
        <div className="overview-grid">
            {metrics.map(({ title, value, caption, icon: Icon, href }) => <Link to={href} className="surface metric-card" key={title}>
                <div className="metric-top"><span className="metric-icon"><Icon size={19} /></span><ArrowUpRight size={16} className="metric-arrow" /></div>
                <h2>{title}</h2><strong>{number(value)}</strong><p>{caption}</p>
            </Link>)}
        </div>
        {(snapshot?.capacityWarnings ?? 0) > 0 && <div className="notice warning">
            <CircleAlert size={19} /><span><strong>{snapshot?.capacityWarnings} active classes</strong> are at least 80% full.</span>
            <Link to={listPath("classes", { status: "active", capacity: "near" })} className="text-link">Near capacity</Link>
            <Link to={listPath("classes", { status: "active", capacity: "full" })} className="text-link">Full classes</Link>
        </div>}
        <div className="dashboard-grid">
            <section className="surface chart-panel chart-wide">
                <div className="chart-heading"><div><h2>Enrollment trends</h2><p>New enrollments over the last six months</p></div><ChartNoAxesCombined size={20} /></div>
                {snapshot ? <div className="trend-chart" role="img" aria-label={chartLabel(snapshot.trend)}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <AreaChart data={snapshot.trend} margin={{ top: 12, right: 16, bottom: 0, left: 0 }}>
                            <defs><linearGradient id="enrollment-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--dashboard-mauve)" stopOpacity={0.36} /><stop offset="100%" stopColor="var(--dashboard-mauve)" stopOpacity={0.04} /></linearGradient></defs>
                            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
                            <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                            <YAxis allowDecimals={false} width={34} axisLine={false} tickLine={false} domain={[0, (max: number) => Math.max(4, Math.ceil(max * 1.15))]} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                            <Tooltip contentStyle={chartTip} formatter={tooltipValue} />
                            <Area type="monotone" dataKey="value" name="Enrollments" stroke="var(--dashboard-mauve)" strokeWidth={2.5} fill="url(#enrollment-fill)" isAnimationActive={false} dot={{ r: 3, fill: "var(--dashboard-mauve)", strokeWidth: 0 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div> : <div className="chart-placeholder">{pending ? "Loading chart…" : "Data unavailable"}</div>}
            </section>
            <section className="surface chart-panel">
                <div className="chart-heading"><div><h2>User distribution</h2><p>Accounts by role</p></div><UsersRound size={20} /></div>
                {snapshot ? <Donut data={snapshot.distribution} totalLabel="Total users" colors={roleColors} /> : <div className="chart-placeholder">{pending ? "Loading chart…" : "Data unavailable"}</div>}
            </section>
            <section className="surface chart-panel chart-wide">
                <div className="chart-heading"><div><h2>Classes by department</h2><p>Active, inactive, and archived classes</p></div><Building2 size={20} /></div>
                {snapshot?.byDepartment.length ? <div className="department-chart" role="img" aria-label={chartLabel(snapshot.byDepartment)}>
                    <ResponsiveContainer width="100%" height={Math.max(248, snapshot.byDepartment.length * 30)} minWidth={0}>
                        <BarChart data={snapshot.byDepartment} layout="vertical" margin={{ top: 8, right: 18, left: 0, bottom: 2 }}>
                            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 4" />
                            <XAxis type="number" allowDecimals={false} domain={[0, (max: number) => Math.max(1, max)]} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis type="category" dataKey="label" width={120} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={label => label.length > 17 ? `${label.slice(0, 16)}…` : label} />
                            <Tooltip contentStyle={chartTip} formatter={tooltipValue} cursor={{ fill: "var(--muted)" }} />
                            <Bar dataKey="value" name="Classes" fill="var(--dashboard-blue)" radius={[0, 5, 5, 0]} maxBarSize={22} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div> : <div className="chart-placeholder">{snapshot ? "No departments to display." : pending ? "Loading chart…" : "Data unavailable"}</div>}
            </section>
            <section className="surface chart-panel">
                <div className="chart-heading"><div><h2>Capacity status</h2><p>Seat availability in active classes</p></div><GraduationCap size={20} /></div>
                {snapshot ? <Donut data={snapshot.capacityStatus} totalLabel="Active classes" colors={capacityColors} /> : <div className="chart-placeholder">{pending ? "Loading chart…" : "Data unavailable"}</div>}
            </section>
        </div>
        <section className="surface chart-panel">
            <div className="chart-heading"><div><h2>Recent activity</h2><p>Latest changes across the workspace</p></div><Activity size={20} /></div>
            {snapshot?.activity.length ? <ul className="activity-list">{snapshot.activity.map(item => {
                const Icon = catalog[item.resource].icon;
                return <li key={item.id}><span className="metric-icon"><Icon size={17} /></span>
                    <div><strong>{item.action === "Created" || item.action === "Updated" || item.action === "Deleted" ? `${item.action} ${catalog[item.resource].singular}` : item.action}</strong>
                        {item.action === "Deleted" ? <span>{item.label}</span> : <Link className="text-link" to={detailsPath(item.resource, item.recordId)}>{item.label}</Link>}</div>
                    <time dateTime={item.createdAt}>{displayDate(item.createdAt)}</time>
                </li>;
            })}</ul> : <p className="empty-state">{snapshot ? "No workspace activity yet." : pending ? "Loading activity…" : "Activity unavailable."}</p>}
        </section>
    </div>;
}
