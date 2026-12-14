import axios, { AxiosError } from 'axios';
import { NormalizedApiError, HttpStatusCode, FieldError } from '../types/api/apiTypes';

export const normalizeApiError = (error: unknown): NormalizedApiError => {
  if (axios.isCancel(error)) {
    return {
      statusCode: 0,
      message: 'Request was cancelled',
      isCancelled: true,
    };
  }

  if (!axios.isAxiosError(error)) {
    return {
      statusCode: 500,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }

  const axiosError = error as AxiosError<any>;

  if (axiosError.code === 'ECONNABORTED' || axiosError.message.includes('timeout')) {
    return {
      statusCode: 0,
      message: 'Connection timed out. Please check your internet connection.',
      isTimeout: true,
    };
  }

  if (!axiosError.response) {
    return {
      statusCode: 0,
      message: 'Unable to connect to server. Please verify your internet connection.',
      isNetworkError: true,
    };
  }

  const status = axiosError.response.status;
  const responseData = axiosError.response.data || {};

  const serverMessage =
    (typeof responseData.message === 'string' && responseData.message) ||
    (typeof responseData.msg === 'string' && responseData.msg) ||
    (typeof responseData.error === 'string' && responseData.error) ||
    (typeof responseData.error?.message === 'string' && responseData.error.message) ||
    (typeof responseData.detail === 'string' && responseData.detail) ||
    (typeof responseData.data?.message === 'string' && responseData.data.message) ||
    (typeof responseData.data?.msg === 'string' && responseData.data.msg) ||
    (Array.isArray(responseData.errors) && typeof responseData.errors[0]?.message === 'string' && responseData.errors[0].message) ||
    (Array.isArray(responseData.errors) && typeof responseData.errors[0] === 'string' && responseData.errors[0]) ||
    (typeof responseData === 'string' ? responseData : null);

  let fieldErrors: FieldError[] | undefined;

  if (responseData.errors && Array.isArray(responseData.errors)) {
    fieldErrors = responseData.errors.map((err: any) => ({
      field: err.field || err.param || err.path || 'general',
      message: err.message || err.msg || 'Invalid value',
    }));
  } else if (responseData.errors && typeof responseData.errors === 'object') {
    fieldErrors = Object.keys(responseData.errors).map((key) => ({
      field: key,
      message: Array.isArray(responseData.errors[key])
        ? responseData.errors[key].join(', ')
        : String(responseData.errors[key]),
    }));
  }

  let userFriendlyMessage = serverMessage;

  if (!userFriendlyMessage) {
    switch (status) {
      case HttpStatusCode.BAD_REQUEST:
        userFriendlyMessage = 'Invalid request. Please check your input.';
        break;
      case HttpStatusCode.UNAUTHORIZED:
        userFriendlyMessage = 'Session expired. Please log in again.';
        break;
      case HttpStatusCode.FORBIDDEN:
        userFriendlyMessage = 'You do not have permission to perform this action.';
        break;
      case HttpStatusCode.NOT_FOUND:
        userFriendlyMessage = 'The requested resource was not found.';
        break;
      case HttpStatusCode.CONFLICT:
        userFriendlyMessage = 'A conflict occurred. This record may already exist.';
        break;
      case HttpStatusCode.UNPROCESSABLE_ENTITY:
        userFriendlyMessage = 'Validation failed. Please verify the entered data.';
        break;
      case HttpStatusCode.TOO_MANY_REQUESTS:
        userFriendlyMessage = 'Too many requests. Please wait a moment before trying again.';
        break;
      case HttpStatusCode.INTERNAL_SERVER_ERROR:
      case HttpStatusCode.BAD_GATEWAY:
      case HttpStatusCode.SERVICE_UNAVAILABLE:
      case HttpStatusCode.GATEWAY_TIMEOUT:
        userFriendlyMessage = 'Server error. Our team has been notified. Please try again later.';
        break;
      default:
        userFriendlyMessage = 'Something went wrong. Please try again.';
        break;
    }
  }

  return {
    statusCode: status,
    message: userFriendlyMessage,
    fieldErrors,
    rawResponse: responseData,
  };
};
