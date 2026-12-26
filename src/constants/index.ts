export const DEPARTMENTS = [
    'CS',
    'Math',
    'English',
    'Chemistry'
] as const

export type Department = typeof DEPARTMENTS[number];

export const DEPARTMENT_OPTION = DEPARTMENTS.map((dept) => ({
    value: dept,
    label: dept
}))
