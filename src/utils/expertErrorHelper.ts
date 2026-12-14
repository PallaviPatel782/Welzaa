import useAuthStore from '../store/useAuthStore';
import { getErrorMessage, showApiToast } from './error';

interface HandleExpertErrorOptions {
  onNotFound?: () => void;
  showToast?: boolean;
}

export const getErrorStatusCode = (error: any): number | undefined =>
  error?.statusCode ?? error?.response?.status ?? error?.status;

export const handleExpertApiError = (
  error: any,
  navigation?: any,
  options?: HandleExpertErrorOptions,
) => {
  if (!error) return;
  const status = getErrorStatusCode(error);

  if (options?.showToast !== false) {
    const message = getErrorMessage(error);
    if (message) {
      showApiToast('error', message);
    }
  }

  if (status === 403) {
    useAuthStore.getState().setIsMinor(true);
    navigation?.navigate?.('Auth', { screen: 'ParentConsent' });
    return;
  }

  if (status === 404 && options?.onNotFound) {
    options.onNotFound();
  }
};

