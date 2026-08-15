import { configureStore } from "@reduxjs/toolkit"
// import simulationReducer from "./simulationSlice"
import authReducer from "./authSlice"
// import questionReducer from "./questionSlice"
// import scenarioReducer from "./scenarioSlice"
// import analyticsReducer from "./analyticsSlice"
// import assessmentReducer from "./assessmentSlice"

export const store = configureStore({
  reducer: {
    // simulation: simulationReducer,
    auth: authReducer,
    // questions: questionReducer,
    // scenarios: scenarioReducer,
    // analytics: analyticsReducer,
    // assessments: assessmentReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
