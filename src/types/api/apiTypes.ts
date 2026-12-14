export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  msg?: string;
  data?: T;
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
  accessToken?: string;
  refreshToken?: string;
  customer?: any;
  user?: any;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface NormalizedApiError {
  statusCode: number;
  message: string;
  fieldErrors?: FieldError[];
  isNetworkError?: boolean;
  isTimeout?: boolean;
  isCancelled?: boolean;
  rawResponse?: any;
}

export enum HttpStatusCode {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}
