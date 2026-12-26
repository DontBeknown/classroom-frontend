import { Subject } from "../types";
import { DEPARTMENTS } from "../constants";

export const MOCK_SUBJECTS: Subject[] = [
    {
        id: 1,
        code: "CS101",
        name: "Introduction to Computer Science",
        department: DEPARTMENTS[0],
        description: "An introduction to programming, algorithms, and core computing concepts.",
        createdAt: new Date().toISOString(),
    },
    {
        id: 2,
        code: "BIO210",
        name: "Principles of Biology",
        department: DEPARTMENTS[1],
        description: "Explore cell biology, genetics, evolution, and organism diversity.",
        createdAt: new Date().toISOString(),
    },
    {
        id: 3,
        code: "BUS305",
        name: "Principles of Marketing",
        department: DEPARTMENTS[2],
        description: "Study customer needs, market research, and strategic promotion.",
        createdAt: new Date().toISOString(),
    },
];
