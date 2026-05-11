import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { User } from '../../types';

/**
 * Users API
 * User profile and account management
 */
export const usersApi = {
    /**
     * Get all users (Admin only)
     * @param params - filter parameters
     */
    getAll: (params?: any): Promise<AxiosResponse<User[]>> =>
        axiosInstance.get('/users', { params }),

    /**
     * Get user by ID
     * @param id - user ID
     */
    getById: (id: number): Promise<AxiosResponse<User>> =>
        axiosInstance.get(`/users/${id}`),

    /**
     * Get current user profile
     * Uses token from auth header
     */
    getProfile: (): Promise<AxiosResponse<User>> =>
        axiosInstance.get('/users/profile'),

    /**
     * Update user profile
     * @param id - user ID
     * @param data - updated profile data
     */
    update: (id: number, data: Partial<User>): Promise<AxiosResponse<User>> =>
        axiosInstance.patch(`/users/${id}`, data),

    /**
     * Update user password
     * @param id - user ID
     * @param data - old password and new password
     */
    updatePassword: (id: number, data: { oldPassword: string; newPassword: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.patch(`/users/${id}/password`, data),

    /**
     * Upload user avatar
     * @param id - user ID
     * @param file - image file
     */
    uploadAvatar: (id: number, file: File): Promise<AxiosResponse<{ url: string }>> => {
        const formData = new FormData();
        formData.append('avatar', file);
        return axiosInstance.post(`/users/${id}/avatar`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};
