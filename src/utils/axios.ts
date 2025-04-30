// utils/AxiosService.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

export class AxiosService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      // baseURL: 'https://backend-service-911067633228.asia-southeast2.run.app',
      // baseURL: 'http://localhost:3077',
      baseURL: 'https://apps-fsm.undip.ac.id/persuratan-api',
      timeout: 2000,
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true
    });

    this.initializeInterceptors();
  }

  private initializeInterceptors() {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // Lakukan sesuatu sebelum request dikirim
        return config;
      },
      (error) => {
        // Handle request error
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        // Lakukan sesuatu dengan response data
        return response;
      },
      (error) => {
        // Handle response error
        return Promise.reject(error);
      },
    );
  }

  public get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axiosInstance.get<T>(url, config);
  }

  public post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axiosInstance.post<T>(url, data, config);
  }

  public patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axiosInstance.patch<T>(url, data, config);
  }
}
