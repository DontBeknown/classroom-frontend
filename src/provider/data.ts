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

        buildQueryParams: async ({ resource, pagination, filters }) => {
            const page = pagination?.currentPage ?? 1;
            const pageSize = pagination?.pageSize ?? 10;

            const params: Record<string, string | number> = { page, limit: pageSize };

            filters?.forEach((filter) => {
                const field = 'field' in filter ? filter.field : '';
                const value = String(filter.value);

                if (resource === 'subjects') {
                    if (field === 'department') params.department = value;
                    if (field === 'name' || field === 'code') params.search = value;
                }
                if (resource === 'classes') {
                    if (field === 'name') params.search = value;
                    if (field === 'status') params.status = value;
                }
                if (resource === 'users' && field === 'role' && filter.operator === 'eq') {
                    params.role = value;
                }
            })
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
            const json: CreateResponse = await respond.clone().json();

            return json.data ?? [];
        }
    },

    getOne: {
        getEndpoint: ({ resource, id }) => `${resource}/${id}`,

        mapResponse: async (respond) => {
            const json: GetOneResponse = await respond.clone().json();

            return json.data ?? [];
        }
    }
}


const { dataProvider } = createDataProvider(BACKEND_BASE_URL, option);

export { dataProvider };
