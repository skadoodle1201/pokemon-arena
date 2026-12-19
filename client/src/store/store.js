import { configureStore } from "@reduxjs/toolkit";
import battleReducer from "./battleSlice.js";

export const store = configureStore({
  reducer: {
    battle: battleReducer,
  },
});
