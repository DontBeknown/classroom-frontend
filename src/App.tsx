import { ArrowUpRight, Home } from "lucide-react";
import { Link, Navigate, Outlet, Route, Routes, BrowserRouter, useSearchParams } from "react-router";
import { Refine, type AuthProvider } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import routerProvider, { DocumentTitleHandler, UnsavedChangesNotifier } from "@refinedev/react-router";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { Layout } from "@/components/refine-ui/layout/layout";
import { ThemeProvider } from "@/components/refine-ui/theme/theme-provider";
import { Toaster } from "@/components/refine-ui/notification/toaster";
import { useNotificationProvider } from "@/components/refine-ui/notification/use-notification-provider";
import { dataProvider } from "@/provider/data";
import { send, useRemote } from "@/lib/api";
import { IdentityContext, type Identity } from "@/lib/identity";
import { catalog, detailsPath, listPath, type Resource } from "@/pages/catalog";
import { RecordDetail, RecordForm, RecordList } from "@/pages/records";
import SubjectList from "@/pages/subjects/list";
import ClassesList from "@/pages/classes/list";
import ClassesShow from "@/pages/classes/show";
import ClassesCreate from "@/pages/classes/create";
import { SignIn } from "@/pages/sign-in";
import Dashboard from "@/pages/dashboard";
import "./App.css";
import "./classroom.css";

const resources: Resource[] = ["subjects", "classes", "users", "departments"];

function SearchResults() {
    const [params] = useSearchParams();
    const query = (params.get("q") ?? "").trim();
    const { data, pending, error } = useRemote<{ data: { resource: Resource; results: { id: string | number; name: string; subtitle?: string }[] }[] }>(
        query ? `search?${new URLSearchParams({ q: query })}` : null,
    );
    return <div className="page-stack"><Breadcrumb />
        <div className="page-intro"><div><h1>Search results</h1><p>{query ? `Results for “${query}”` : "Enter a name, email address, or code in the search bar."}</p></div></div>
        {pending && <p role="status">Searching…</p>}
        {error && <p role="alert" className="notice error">{error}</p>}
        {data && !data.data.some(group => group.results.length) && <div className="empty-state surface">No records match your search.</div>}
        {data?.data.filter(group => group.results.length).map(({ resource, results }) => <section key={resource} className="surface search-group">
            <h2>{catalog[resource].label}</h2>
            {results.map(row => <Link key={row.id} to={detailsPath(resource, row.id)}>
                <span>{row.name}{row.subtitle && <small>{row.subtitle}</small>}</span><ArrowUpRight size={16} />
            </Link>)}
            <Link className="text-link" to={listPath(resource, { name: query })}>View all {catalog[resource].label.toLowerCase()}</Link>
        </section>)}
    </div>;
}

function Session() {
    const { data, pending, error, reload } = useRemote<{ user: Identity } | null>("auth/get-session");
    if (pending) return <main className="screen-status" role="status">Loading Classroom…</main>;
    if (error) return <main className="screen-status"><p role="alert">{error}</p><Button onClick={reload}>Retry</Button></main>;
    if (!data?.user) return <SignIn onSuccess={reload} />;
    return <Workspace user={data.user} reload={reload} />;
}

function Workspace({ user, reload }: { user: Identity; reload: () => void }) {
    const isAdmin = user.role === "admin";
    const allowed = resources.filter(resource => isAdmin || resource === "classes" || (user.role === "teacher" && resource !== "users"));
    const registered = allowed.map(name => {
        const Icon = catalog[name].icon;
        return {
            name, list: `/${name}`, show: `/${name}/show/:id`,
            ...(isAdmin ? { create: `/${name}/create`, edit: `/${name}/edit/:id` } : {}),
            meta: { label: catalog[name].label, icon: <Icon /> },
        };
    });
    const authProvider: AuthProvider = {
        check: async () => ({ authenticated: true }),
        getIdentity: async () => ({ ...user, fullName: user.name }),
        login: async ({ email, password }) => {
            try {
                await send("auth/sign-in/email", "POST", { email, password });
                reload();
                return { success: true };
            } catch (error) { return { success: false, error: error as Error }; }
        },
        logout: async () => {
            try {
                await send("auth/sign-out", "POST", {});
                reload();
                return { success: true };
            } catch (error) { return { success: false, error: error as Error }; }
        },
        onError: async error => {
            if (error.statusCode === 401) reload();
            return { error };
        },
    };
    return <IdentityContext.Provider value={user}>
        <RefineKbarProvider>
            <DevtoolsProvider>
                <Refine authProvider={authProvider} dataProvider={dataProvider}
                    notificationProvider={useNotificationProvider()} routerProvider={routerProvider}
                    resources={[...(isAdmin ? [{ name: "dashboard", list: "/", meta: { label: "Home", icon: <Home /> } }] : []), ...registered]}
                    options={{ syncWithLocation: true, warnWhenUnsavedChanges: true, projectId: "AMdBIF-0lJvaC-V7JHAS", disableTelemetry: true }}>
                    <Routes>
                        <Route element={<Layout><Outlet /></Layout>}>
                            <Route index element={isAdmin ? <Dashboard /> : <Navigate replace to="/classes" />} />
                            <Route path="search" element={<SearchResults />} />
                            {allowed.map(resource => <Route key={resource} path={resource}>
                                <Route index element={resource === "subjects" ? <SubjectList /> : resource === "classes" ? <ClassesList /> : <RecordList key={resource} resource={resource} />} />
                                {isAdmin && <Route path="create" element={resource === "classes" ? <ClassesCreate /> : <RecordForm key={`create-${resource}`} resource={resource} />} />}
                                {isAdmin && <Route path="edit/:id" element={<RecordForm key={`edit-${resource}`} resource={resource} editing />} />}
                                <Route path="show/:id" element={resource === "classes" ? <ClassesShow /> : <RecordDetail key={resource} resource={resource} />} />
                                <Route path=":id" element={resource === "classes" ? <ClassesShow /> : <RecordDetail key={resource} resource={resource} />} />
                            </Route>)}
                            <Route path="*" element={<div className="empty-state surface"><h1>Page unavailable</h1><Link className="text-link" to="/">Return to your workspace</Link></div>} />
                        </Route>
                    </Routes>
                    <Toaster />
                    <RefineKbar />
                    <UnsavedChangesNotifier />
                    <DocumentTitleHandler />
                </Refine>
                <DevtoolsPanel />
            </DevtoolsProvider>
        </RefineKbarProvider>
    </IdentityContext.Provider>;
}

export default function App() {
    return <BrowserRouter><ThemeProvider><Session /></ThemeProvider></BrowserRouter>;
}
