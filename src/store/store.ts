import { configureStore } from "@reduxjs/toolkit";
import { recordsReducer } from "./records";

/** Makes a new store each time, so two people's requests never share one on the server. */
export const makeStore = () => configureStore({ reducer: { records: recordsReducer } });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
