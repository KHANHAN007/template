import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { User } from '../../types';

/**
 * Authentication API
 * Handles user login, registration, password reset, email verification
 */
export const authApi = {
    /**
     * User login
     * @param credentials - email and password
     * @returns User object and JWT token
     */
    login: (credentials: { email: string; password: string }): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
        axiosInstance.post('/auth/login', credentials),

    /**
     * User registration
     * @param data - user registration data
     * @returns User object and JWT token
     */
    register: (data: Partial<User>): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
        axiosInstance.post('/auth/register', data),

    /**
     * User logout
     * Clears server-side session (if applicable)
     */
    logout: (): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/logout'),

    /**
     * Refresh JWT token
     * @returns New JWT token
     */
    refreshToken: (): Promise<AxiosResponse<{ token: string }>> =>
        axiosInstance.post('/auth/refresh-token'),

    /**
     * Verify email with OTP
     * @param data - email and OTP code
     */
    verifyEmail: (data: { email: string; otp: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/verify-email', data),

    /**
     * Resend OTP for email verification
     * @param data - email address
     */
    resendOTP: (data: { email: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/resend-otp', data),

    /**
     * Request password reset
     * @param data - email address
     */
    forgotPassword: (data: { email: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/forgot-password', data),

    /**
     * Reset password with token
     * @param data - reset token and new password
     */
    resetPassword: (data: { token: string; password: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/reset-password', data),
};
