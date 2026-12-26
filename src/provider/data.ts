import { DataProvider, GetListParams, GetListResponse, BaseRecord } from "@refinedev/core";
import { MOCK_SUBJECTS } from "./mockData";

export const dataProvider: DataProvider = {
    getList: async <TData extends BaseRecord = BaseRecord>({ resource, filters = [] }:
        GetListParams): Promise<GetListResponse<TData>> => {
        if (resource !== 'subjects') {
            return { data: [] as TData[], total: 0 };
        }
        const data = MOCK_SUBJECTS.filter((subject) => filters.every((filter) => {
            if (!("field" in filter)) return true;

            const value = subject[filter.field as keyof typeof subject];
            if (filter.operator === "eq") return value === filter.value;
            if (filter.operator === "contains") {
                return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
            }
            return true;
        }));

        return {
            data: data as unknown as TData[],
            total: data.length,
        }
    },
    getOne: async () => { throw new Error("Method not implemented."); },
    create: async () => { throw new Error("Method not implemented."); },
    update: async () => { throw new Error("Method not implemented."); },
    deleteOne: async () => { throw new Error("Method not implemented."); },

    getApiUrl: () => '',
}
