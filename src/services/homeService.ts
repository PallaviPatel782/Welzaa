import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import { HomeData } from '../types/api/homeTypes';
import { throwApiErrorIfFailed } from '../utils/error';

export const homeService = {
  getHomeData: async (): Promise<ApiResponse<HomeData>> => {
    const res = await apiClient.get<ApiResponse<HomeData>>('/api/v1/customer/home');
    throwApiErrorIfFailed(res.data);
    return res.data;
  },
};
