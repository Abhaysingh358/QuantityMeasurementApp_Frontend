// 'use strict';

// // base URL — change port if your API runs on a different port
// const API_BASE = 'http://localhost:5231/api';

// // ES9 async/await + Promise based API class
// class ApiService {

//     // shared fetch wrapper — handles headers, errors, JSON parsing
//     static async _request(endpoint, method = 'GET', body = null, auth = false) {
//         const headers = { 'Content-Type': 'application/json' };

//         // attach JWT token if this is an authenticated request
//         if (auth) {
//             const token = TokenManager.get();
//             if (token) headers['Authorization'] = `Bearer ${token}`;
//         }

//         const config = { method, headers };
//         if (body) config.body = JSON.stringify(body);

//         try {
//             const response = await fetch(`${API_BASE}/${endpoint}`, config);
//             const data     = await response.json();

//             if (!response.ok) {
//                 // throw error message from API or fallback
//                 throw new Error(data.error || data.message || 'Something went wrong');
//             }

//             return data;

//         } catch (error) {
//             // rethrow so calling code can handle it
//             throw error;
//         }
//     }

//     // AUTH endpoints
//     static register(email, password) {
//         return ApiService._request('Auth/register', 'POST', { email, password });
//     }

//     static login(email, password) {
//         return ApiService._request('Auth/login', 'POST', { email, password });
//     }

//     static googleLogin(idToken) {
//         return ApiService._request('Auth/google', 'POST', { idToken });
//     }

//     static getMe() {
//         return ApiService._request('Auth/me', 'GET', null, true);
//     }

//     // QUANTITY MEASUREMENT endpoints
//     static compare(dto1, dto2) {
//         return ApiService._request('QuantityMeasurement/compare', 'POST', { dto1, dto2 }, true);
//     }

//     static convert(dto, targetUnit) {
//         return ApiService._request('QuantityMeasurement/convert', 'POST', { dto, targetUnit }, true);
//     }

//     static add(dto1, dto2) {
//         return ApiService._request('QuantityMeasurement/add', 'POST', { dto1, dto2 }, true);
//     }

//     static subtract(dto1, dto2) {
//         return ApiService._request('QuantityMeasurement/subtract', 'POST', { dto1, dto2 }, true);
//     }

//     static divide(dto1, dto2) {
//         return ApiService._request('QuantityMeasurement/divide', 'POST', { dto1, dto2 }, true);
//     }
// }