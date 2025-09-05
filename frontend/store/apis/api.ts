"use client";

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/store";
import { logout, setCredentials } from "@/store/features/authSlice";
import type { Task, Status, Project, TaskImage } from "@/types";
import { GetTasksArgs } from "@/types";
const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/";

// Base query with auth header
const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// Intercept 401 → refresh → retry
const baseQueryWithReauth: typeof rawBaseQuery = async (args, api, extra) => {
  let result = await rawBaseQuery(args, api, extra);

  if (result.error && (result.error as any).status === 401) {
    const state = api.getState() as RootState;
    const refreshToken = state.auth.refreshToken;

    if (!refreshToken) {
      api.dispatch(logout());
      return result;
    }

    const refresh = await rawBaseQuery(
      {
        url: "/api/token/refresh/",
        method: "POST",
        body: { refresh: refreshToken },
      },
      api,
      extra
    );

    if ((refresh.data as any)?.access) {
      api.dispatch(
        setCredentials({
          access: (refresh.data as any).access,
          refresh: refreshToken,
        })
      );
      // retry original
      result = await rawBaseQuery(args, api, extra);
    } else {
      api.dispatch(logout());
    }
  }
 

  return result;
};

// Normalize different list shapes to Task[]
const normalizeTasks = (resp: unknown): Task[] => {
  if (Array.isArray(resp)) return resp as Task[];
  if (resp && typeof resp === "object") {
    const r: any = resp;
    if (Array.isArray(r.results)) return r.results as Task[];
    if (Array.isArray(r.items)) return r.items as Task[];
    if (Array.isArray(r.Tasks)) return r.Tasks as Task[];
  }
  return [];
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Tasks", "Project"], // <-- required when using provides/invalidates
  endpoints: (builder) => ({
    // --- Auth ---
    login: builder.mutation<
      { access: string; refresh: string },
      { username: string; password: string }
    >({
      query: (body) => ({ url: "/api/token/", method: "POST", body }),
    }),

    register: builder.mutation<
      { detail: string },
      { username: string; email: string; password: string }
    >({
      query: (body) => ({ url: "/api/users/register/", method: "POST", body }),
    }),

    profile: builder.query<{ username: string; email: string }, void>({
      query: () => ({ url: "/api/users/profile/", method: "GET" }),
    }),

    // --- Tasks ---
    getTasksList: builder.query<Task[], GetTasksArgs | void>({
      query: (args) => {
        const params: Record<string, any> = {};
        if (args?.project) params.project = args.project;
        if (args?.q) params.q = args.q; // ← ensure this is here
        return { url: "/todo/task/list", method: "GET", params };
      },
      providesTags: (result, error, args) => [
        { type: "Tasks", id: "LIST" },
        {
          type: "Tasks",
          id:
            args && (args as any).project
              ? String((args as any).project)
              : "ALL",
        },
      ],
    }),
    getProjectList: builder.query<Project[], void>({
      query: () => ({ url: "/todo/project/list", method: "GET" }),
      transformResponse: (response: unknown) => normalizeTasks(response),
      providesTags: ["Project"], // <-- lets mutations invalidate
    }),

    toggleTask: builder.mutation<void, { id: string; status: Status }>({
      query: ({ id, status }) => ({
        url: `/todo/task/detail/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Tasks"], // <-- triggers refetch of getTasksList
    }),

    createTask: builder.mutation<
      Task,
      {
        project?: number;
        title: string;
        description?: string;
        status: "todo" | "in_progress" | "done";
        priority: "low" | "medium" | "high";
        due_date?: string;
      }
    >({
      query: (body) => ({
        url: "/todo/task/list",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Tasks"],
    }),
    createProject: builder.mutation<
      Project,
      {
        title: string;
        description?: string;
      }
    >({
      query: (body) => ({
        url: "/todo/project/list",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Project"],
    }),
    listTaskImages: builder.query<TaskImage[], { taskId: number | string }>({
      query: ({ taskId }) => ({
        url: `/todo/task/${taskId}/images/`,
        method: "GET",
      }),
      providesTags: (res, err, args) => [
        { type: "Tasks", id: `images-${args.taskId}` },
      ],
    }),

    uploadTaskImages: builder.mutation<
      TaskImage[],
      { taskId: number; files: File[] }
    >({
      query: ({ taskId, files }) => {
        const fd = new FormData();
        // backend accepts either "files" (list) or "file" (single)
        // prefer "files" for multiple:
        files.forEach((f) => fd.append("files", f));

        return {
          url: `/todo/task/${taskId}/images/`, // with baseUrl = http://localhost:8000/api
          method: "POST",
          body: fd,
          // IMPORTANT: do NOT set headers here; let fetch set multipart boundary
        };
      },
    }),

    deleteTaskImage: builder.mutation<
      void,
      { imageId: number | string; taskId: number | string }
    >({
      query: ({ imageId }) => ({
        url: `/todo/task/images/${imageId}`,
        method: "DELETE",
      }),
      invalidatesTags: (res, err, args) => [
        { type: "Tasks", id: `images-${args.taskId}` },
        { type: "Tasks", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useProfileQuery,
  useGetTasksListQuery,
  useGetProjectListQuery,
  useToggleTaskMutation,
  useCreateTaskMutation,
  useCreateProjectMutation,
  useListTaskImagesQuery,
  useUploadTaskImagesMutation,
  useDeleteTaskImageMutation,
} = api;
