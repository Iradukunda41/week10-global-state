import { createAction } from "@reduxjs/toolkit";

// Shared event: the session ended (logout). Slices react to it in extraReducers.
export const sessionEnded = createAction("session/ended");
