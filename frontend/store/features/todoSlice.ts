"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Priority, Status } from "@/types";

type TodoUiState = {
  query: string;
  activeStatuses: Status[];
  activePriorities: Priority[];
  activeLabelIds: string[];
  isNewOpen: boolean;
};

const initialState: TodoUiState = {
  query: "",
  activeStatuses: ["todo", "in_progress"],
  activePriorities: ["low", "medium", "high"],
  activeLabelIds: [],
  isNewOpen: false,
};

const todoSlice = createSlice({
  name: "todoUI",
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },
    toggleStatus: (state, action: PayloadAction<Status>) => {
      const s = action.payload;
      state.activeStatuses = state.activeStatuses.includes(s)
        ? state.activeStatuses.filter((x) => x !== s)
        : [...state.activeStatuses, s];
    },
    togglePriority: (state, action: PayloadAction<Priority>) => {
      const p = action.payload;
      state.activePriorities = state.activePriorities.includes(p)
        ? state.activePriorities.filter((x) => x !== p)
        : [...state.activePriorities, p];
    },
    toggleLabel: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      state.activeLabelIds = state.activeLabelIds.includes(id)
        ? state.activeLabelIds.filter((x) => x !== id)
        : [...state.activeLabelIds, id];
    },
    openNew: (state) => {
      state.isNewOpen = true;
    },
    closeNew: (state) => {
      state.isNewOpen = false;
    },
    resetFilters: (state) => {
      state.query = "";
      state.activeStatuses = ["todo", "in_progress"];
      state.activePriorities = ["low", "medium", "high"];
      state.activeLabelIds = [];
    },
  },
});

export const {
  setQuery,
  toggleStatus,
  togglePriority,
  toggleLabel,
  openNew,
  closeNew,
  resetFilters,
} = todoSlice.actions;

export default todoSlice.reducer;

// Selectors
export const selectTodoQuery = (s: any) => s.todoUI.query as string;
export const selectTodoStatuses = (s: any) =>
  s.todoUI.activeStatuses as Status[];
export const selectTodoPriorities = (s: any) =>
  s.todoUI.activePriorities as Priority[];
export const selectTodoLabelIds = (s: any) =>
  s.todoUI.activeLabelIds as string[];
export const selectIsNewOpen = (s: any) => s.todoUI.isNewOpen as boolean;


