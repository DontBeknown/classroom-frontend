import { createDataProvider, CreateDataProviderOptions } from "@refinedev/rest";
import { BACKEND_BASE_URL } from "../constants";
import { CreateResponse, GetOneResponse, ListResponse } from "@/types";
import { HttpError } from "@refinedev/core";

if (!BACKEND_BASE_URL) {
    throw new Error("Missing environment variable: VITE_BACKEND_BASE_URL");
}

const buildHttpError = async (response: Response): Promise<HttpError> => {
    let message = 'Request Failed';

    try {
        const payload = await response.json();
        const detail = payload?.message || payload?.error;
        if (typeof detail === 'string' && detail) message = detail;
    }
    catch (error) {

    }

    return {
        message,
        statusCode: response.status,
    }
}

const option: CreateDataProviderOptions = {
    getList: {
        getEndpoint: ({ resource }) => resource,

        buildQueryParams: async ({ pagination, filters, sorters }) => {
            const page = pagination?.currentPage ?? 1;
            const pageSize = pagination?.pageSize ?? 10;

            const params: Record<string, string | number> = { page, limit: pageSize };

            filters?.forEach((filter) => {
                const field = 'field' in filter ? filter.field : '';
                if (filter.value === undefined || filter.value === null || filter.value === "") return;
                const value = String(filter.value);
                if (["name", "code", "search"].includes(field)) params.search = value;
                if (["department", "departmentId", "role", "status", "capacity", "from", "to"].includes(field)) params[field] = value;
            });
            if (sorters?.[0]) {
                params.sort = sorters[0].field;
                params.order = sorters[0].order;
            }
            return params;
        },

        mapResponse: async (respond) => {
            if (!respond.ok) {
                throw await buildHttpError(respond);
            }
            const payload: ListResponse = await respond.clone().json();
            return payload.data ?? [];
        },

        getTotalCount: async (respond) => {
            if (!respond.ok) {
                throw await buildHttpError(respond);
            }
            const payload: ListResponse = await respond.clone().json();

            return payload.pagination?.total ?? payload.data?.length ?? 0;
        }
    },

    create: {
        getEndpoint: ({ resource }) => resource,

        buildBodyParams: async ({ variables }) => variables,

        mapResponse: async (respond) => {
            if (!respond.ok) throw await buildHttpError(respond);
            const json: CreateResponse = await respond.clone().json();

            return json.data ?? [];
        }
    },

    getOne: {
        getEndpoint: ({ resource, id }) => `${resource}/${id}`,

        mapResponse: async (respond) => {
            if (!respond.ok) throw await buildHttpError(respond);
            const json: GetOneResponse = await respond.clone().json();

            return json.data ?? [];
        }
    }
}


const { dataProvider } = createDataProvider(BACKEND_BASE_URL, option, { credentials: "include" });

export { dataProvider };
