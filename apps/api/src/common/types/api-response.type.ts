export interface ApiSuccessResponse<T> {
  readonly success: true;
  readonly statusCode: number;
  readonly data: T;
}

export interface ApiValidationError {
  readonly field?: string;
  readonly message: string;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly statusCode: number;
  readonly code: string;
  readonly message: string;
  readonly errors?: readonly ApiValidationError[];
  readonly requestId?: string;
  readonly path: string;
  readonly timestamp: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
