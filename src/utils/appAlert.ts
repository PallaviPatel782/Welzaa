import { AppDialogButton, useUIStore } from '../store/useUIStore';

export const showAppAlert = (
  title: string,
  message?: string,
  buttons?: AppDialogButton[],
  options?: { cancelable?: boolean },
): void => {
  useUIStore.getState().showDialog({
    title,
    message,
    buttons,
    cancelable: options?.cancelable ?? true,
  });
};
