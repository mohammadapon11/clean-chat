export interface ApiErrorDetail {
  path?: string;
  message: string;
}

export interface ApiErrorPayload {
  message: string;
  code?: string;
  details?: ApiErrorDetail[];
}

export interface ApiErrorResponse {
  error?: ApiErrorPayload;
  message?: string;
}
