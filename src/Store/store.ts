import {
  combineReducers,
  configureStore,
  type UnknownAction,
} from '@reduxjs/toolkit'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist'
import sessionStorage from 'redux-persist/es/storage'

import adminApi from './Api/admin.api'
import agentApi from './Api/agent.api'
import authApi from './Api/auth.api'
import { setStoreRef } from './Api/baseQuery'
import companyPicApi from './Api/companyPic.api'
import financeApi from './Api/finance.api'
import lspApi from './Api/lsp.api'
import masterDataApi from './Api/masterData.api'
import rbacApi from './Api/rbac.api'
import systemAdminApi from './Api/systemAdmin.api'
import agentSlice from './Feature/agent.slice'
import authSlice, { resetStore } from './Feature/auth.slice'
import rbacSlice from './Feature/rbac.slice'
import { createEncryptedStorage } from './encryptedStorage'

// ─── API slice registry ───────────────────────────────────────────────────────
// To add a new feature API:
//   1. Create src/Store/Api/feature.api.ts
//   2. Import it here and add it to apiSlices
//   3. Add its reducer to combineReducers below
// Middleware is concatenated individually per slice further down.

// ─── Persist config (auth slice only) ────────────────────────────────────────

const encryptedStorage = createEncryptedStorage(sessionStorage)

const authPersistConfig = {
  key: 'auth',
  storage: encryptedStorage,
  whitelist: [
    'accessToken',
    'refreshToken',
    'refreshTokenExpiryTime',
    'userInfo',
  ],
}

const persistedAuthReducer = persistReducer(
  authPersistConfig,
  authSlice.reducer
)

// ─── Root reducer ─────────────────────────────────────────────────────────────

const rootReducer = combineReducers({
  [authSlice.name]: persistedAuthReducer,
  [rbacSlice.name]: rbacSlice.reducer,
  [agentSlice.name]: agentSlice.reducer,
  [authApi.reducerPath]: authApi.reducer,
  [rbacApi.reducerPath]: rbacApi.reducer,
  [agentApi.reducerPath]: agentApi.reducer,
  [adminApi.reducerPath]: adminApi.reducer,
  [masterDataApi.reducerPath]: masterDataApi.reducer,
  [systemAdminApi.reducerPath]: systemAdminApi.reducer,
  [companyPicApi.reducerPath]: companyPicApi.reducer,
  [financeApi.reducerPath]: financeApi.reducer,
  [lspApi.reducerPath]: lspApi.reducer,
})

/**
 * Resettable root reducer.
 * Dispatching `resetStore()` wipes all state back to initial values.
 */
const resettableRootReducer = (
  state: ReturnType<typeof rootReducer> | undefined,
  action: UnknownAction
): ReturnType<typeof rootReducer> => {
  if (resetStore.match(action)) {
    return rootReducer(undefined, action)
  }
  return rootReducer(state, action)
}

// ─── Store ────────────────────────────────────────────────────────────────────

const isDev = import.meta.env.DEV

const store = configureStore({
  reducer: resettableRootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Only run immutability checks in development
      immutableCheck: isDev,
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      authApi.middleware,
      rbacApi.middleware,
      agentApi.middleware,
      adminApi.middleware,
      masterDataApi.middleware,
      systemAdminApi.middleware,
      companyPicApi.middleware,
      financeApi.middleware,
      lspApi.middleware
    ),
})

// ─── Types ────────────────────────────────────────────────────────────────────

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store

export const persistor = persistStore(store)

// Initialize the store ref in baseQuery's axios interceptor
setStoreRef(store)

export default store
