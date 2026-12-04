import {
  createAction,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit'

import type { RootState } from '@project/Store/store'
import type {
  AgentRegistrationForm,
  AgentRegistrationRecord,
  RegistrationStatus,
} from '@project/Types/Features/agent'

// ─── Reset action ─────────────────────────────────────────────────────────

export const resetAgentState = createAction('agent/reset')

// ─── Initial State ────────────────────────────────────────────────────────

const initialState: {
  currentRegistration: AgentRegistrationForm | null
  currentRegistrationId: string | null
  registrationStatus: RegistrationStatus | null
  registrations: AgentRegistrationRecord[]
  loading: boolean
  error: string | null
} = {
  currentRegistration: null,
  currentRegistrationId: null,
  registrationStatus: null,
  registrations: [],
  loading: false,
  error: null,
}

// ─── Slice ────────────────────────────────────────────────────────────────

const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    setCurrentRegistration(
      state,
      action: PayloadAction<AgentRegistrationForm>
    ) {
      state.currentRegistration = action.payload
    },
    updateRegistrationStep(
      state,
      action: PayloadAction<{ step: string; data: Record<string, unknown> }>
    ) {
      if (state.currentRegistration) {
        state.currentRegistration = {
          ...state.currentRegistration,
          ...action.payload.data,
        }
      }
    },
    setRegistrationStatus(state, action: PayloadAction<RegistrationStatus>) {
      state.registrationStatus = action.payload
    },
    setRegistrations(state, action: PayloadAction<AgentRegistrationRecord[]>) {
      state.registrations = action.payload
    },
    addRegistration(state, action: PayloadAction<AgentRegistrationRecord>) {
      state.registrations.push(action.payload)
    },
    updateRegistrationRecord(
      state,
      action: PayloadAction<AgentRegistrationRecord>
    ) {
      const index = state.registrations.findIndex(
        (r) => r.id === action.payload.id
      )
      if (index !== -1) {
        state.registrations[index] = action.payload
      }
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
    },
    clearCurrentRegistration(state) {
      state.currentRegistration = null
      state.currentRegistrationId = null
      state.registrationStatus = null
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetAgentState, () => initialState)
  },
})

// ─── Actions ──────────────────────────────────────────────────────────────

export const {
  setCurrentRegistration,
  updateRegistrationStep,
  setRegistrationStatus,
  setRegistrations,
  addRegistration,
  updateRegistrationRecord,
  setLoading,
  setError,
  clearCurrentRegistration,
} = agentSlice.actions

// ─── Selectors ────────────────────────────────────────────────────────────

const selectAgentState = (state: RootState) => state.agent

export const selectCurrentRegistration = createSelector(
  selectAgentState,
  (state) => state.currentRegistration
)

export const selectCurrentRegistrationId = createSelector(
  selectAgentState,
  (state) => state.currentRegistrationId
)

export const selectRegistrationStatus = createSelector(
  selectAgentState,
  (state) => state.registrationStatus
)

export const selectRegistrations = createSelector(
  selectAgentState,
  (state) => state.registrations
)

export const selectAgentLoading = createSelector(
  selectAgentState,
  (state) => state.loading
)

export const selectAgentError = createSelector(
  selectAgentState,
  (state) => state.error
)

export default agentSlice
