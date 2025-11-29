import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface ApiError {
  error: string;
  message: string;
  details?: unknown[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
  };
  message: string;
}

export interface Generation {
  id: number;
  imageUrl: string;
  originalImageUrl: string;
  prompt: string;
  style: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async signup(data: SignupRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/signup', data);
    return response.data;
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', data);
    return response.data;
  }

  async createGeneration(formData: FormData, signal?: AbortSignal): Promise<Generation> {
    const response = await this.client.post<Generation>('/generations', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      signal,
    });
    return response.data;
  }

  async getGenerations(limit = 5): Promise<Generation[]> {
    const response = await this.client.get<Generation[]>('/generations', {
      params: { limit },
    });
    return response.data;
  }

  isAxiosError(error: unknown): error is AxiosError<ApiError> {
    return axios.isAxiosError(error);
  }
}

export const apiClient = new ApiClient();
