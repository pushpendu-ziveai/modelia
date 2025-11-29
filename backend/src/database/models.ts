export interface User {
  id: number;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface Generation {
  id: number;
  user_id: number;
  prompt: string;
  style: string;
  image_url: string;
  original_image_url: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}

export interface CreateUserInput {
  email: string;
  password_hash: string;
}

export interface CreateGenerationInput {
  user_id: number;
  prompt: string;
  style: string;
  image_url: string;
  original_image_url: string;
  status?: string;
}
