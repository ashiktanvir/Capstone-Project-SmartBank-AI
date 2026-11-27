import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/';

const rawBaseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

const baseQueryWithAuthReset = async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result?.error?.status === 401) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
    }
    return result;
};

export const smartBankApi = createApi({
    reducerPath: 'smartBankApi',
    baseQuery: baseQueryWithAuthReset,
    tagTypes: ['Profile', 'Account', 'LoanProduct', 'LoanApplication', 'AIRecommendation'],
    endpoints: (builder) => ({
        // Auth & Customer Profile
        registerUser: builder.mutation({
            query: (userData) => ({
                url: 'auth/register/',
                method: 'POST',
                body: userData,
            }),
        }),
        loginUser: builder.mutation({
            query: (credentials) => ({
                url: 'auth/login/',
                method: 'POST',
                body: credentials,
            }),
            invalidatesTags: ['Profile', 'Account', 'LoanApplication'],
        }),
        getProfile: builder.query({
            query: () => 'auth/profile/',
            providesTags: ['Profile'],
        }),

        // Bank Accounts & Account Statement
        getAccounts: builder.query({
            query: () => 'accounts/',
            providesTags: ['Account'],
        }),
        getAccountStatement: builder.query({
            query: ({ accountId, startDate = '', endDate = '' }) => {
                const params = new URLSearchParams();
                if (startDate) params.append('start_date', startDate);
                if (endDate) params.append('end_date', endDate);
                const queryString = params.toString();
                return `accounts/${accountId}/statement/${queryString ? `?${queryString}` : ''}`;
            },
            providesTags: ['Account'],
        }),

        transferFunds: builder.mutation({
            query: ({ accountId, recipient_account_number, amount, note }) => ({
                url: `accounts/${accountId}/transfer/`,
                method: 'POST',
                body: { recipient_account_number, amount, note },
            }),
            invalidatesTags: ['Account'],
        }),

        // Loan Products & Applications
        getLoanProducts: builder.query({
            query: () => 'loan-products/',
            providesTags: ['LoanProduct'],
        }),
        getLoanApplications: builder.query({
            query: () => 'loan-applications/',
            providesTags: ['LoanApplication'],
        }),
        submitLoanApplication: builder.mutation({
            query: (applicationData) => ({
                url: 'loan-applications/',
                method: 'POST',
                body: applicationData,
            }),
            invalidatesTags: ['LoanApplication'],
        }),
        reviewLoanApplication: builder.mutation({
            query: ({ id, status, remarks }) => ({
                url: `loan-applications/${id}/review/`,
                method: 'PATCH',
                body: { status, remarks },
            }),
            invalidatesTags: ['LoanApplication', 'Account'],
        }),

        // Public Platform Statistics
        getPublicStats: builder.query({
            query: () => 'loan-products/public_stats/',
            providesTags: ['LoanApplication'],
        }),

        // Gemini AI Loan Advisor
        getAIRecommendations: builder.query({
            query: () => 'ai/recommendations/',
            providesTags: ['AIRecommendation'],
        }),
        askAIAdvisor: builder.mutation({
            query: (payload) => ({
                url: 'ai/recommend/',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['AIRecommendation'],
        }),
    }),
});

export const {
    useRegisterUserMutation,
    useLoginUserMutation,
    useGetProfileQuery,
    useGetAccountsQuery,
    useGetAccountStatementQuery,
    useGetLoanProductsQuery,
    useGetPublicStatsQuery,
    useGetLoanApplicationsQuery,
    useSubmitLoanApplicationMutation,
    useReviewLoanApplicationMutation,
    useGetAIRecommendationsQuery,
    useAskAIAdvisorMutation,
    useTransferFundsMutation,
} = smartBankApi;