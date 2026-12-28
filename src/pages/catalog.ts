import { BookOpen, Building2, GraduationCap, UsersRound } from "lucide-react";

export const catalog = {
    users: { label: "Users", singular: "user", icon: UsersRound, columns: ["name", "email", "role", "department", "createdAt"] },
    departments: { label: "Departments", singular: "department", icon: Building2, columns: ["name", "code", "description", "createdAt"] },
    subjects: { label: "Subjects", singular: "subject", icon: BookOpen, columns: ["name", "code", "department", "createdAt"] },
    classes: { label: "Classes", singular: "class", icon: GraduationCap, columns: ["name", "subject", "teacher", "status", "capacity"] },
} as const;
export type Resource = keyof typeof catalog;
export type Schedule = { day: string; startTime: string; endTime: string };
type Related = { id: number | string; name: string; code?: string; description?: string; image?: string };
export type RecordRow = Related & {
    createdAt?: string;
    updatedAt?: string;
    email?: string;
    role?: string;
    description?: string;
    departmentId?: number;
    department?: Related;
    subjectId?: number;
    subject?: Related;
    teacherId?: string;
    teacher?: Related;
    status?: string;
    capacity?: number;
    enrolledCount?: number;
    capacityBand?: "available" | "near" | "full";
    inviteCode?: string;
    bannerUrl?: string;
    bannerCldPubId?: string;
    schedules?: Schedule[];
};

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const displayDate = (date?: string | null) => {
    if (!date) return "—";
    const value = new Date(date);
    return Number.isFinite(value.getTime())
        ? new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(value)
        : "—";
};
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
export const statusText: Record<string, string> = { active: "Active", inactive: "Inactive", archived: "Archived", admin: "Admin", teacher: "Teacher", student: "Student" };
export const detailsPath = (resource: Resource, id: string | number) => `/${resource}/show/${encodeURIComponent(id)}`;
export const listPath = (resource: Resource, filters: Record<string, string>) => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([field, value], index) => {
        query.set(`filters[${index}][field]`, field);
        query.set(`filters[${index}][operator]`, field === "name" ? "contains" : "eq");
        query.set(`filters[${index}][value]`, value);
    });
    return `/${resource}?${query}`;
};
