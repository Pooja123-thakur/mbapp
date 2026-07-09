type Listener = (payload: unknown) => void;

const listeners = new Set<Listener>();

export const inAppNotificationBus = {
  emit(payload: unknown) {
    listeners.forEach((listener) => {
      listener(payload);
    });
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
