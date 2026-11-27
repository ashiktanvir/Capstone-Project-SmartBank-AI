import { configureStore } from '@reduxjs/toolkit';
import { smartBankApi } from '../services/smartBankApi';

export const store = configureStore({
    reducer: {
        [smartBankApi.reducerPath]: smartBankApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(smartBankApi.middleware),
});