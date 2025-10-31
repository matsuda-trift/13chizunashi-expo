const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;

const formatDetails = (details: unknown): string | undefined => {
  if (details instanceof Error) {
    return isDev ? details.stack ?? details.message : details.message;
  }
  if (typeof details === 'string') {
    return isDev ? details : undefined;
  }
  if (details && typeof details === 'object') {
    return isDev ? JSON.stringify(details) : undefined;
  }
  return undefined;
};

export const logWarn = (message: string, details?: unknown) => {
  const formatted = formatDetails(details);
  if (isDev) {
    if (formatted) {
      console.warn(message, formatted);
    } else {
      console.warn(message);
    }
    return;
  }
  // production: avoid leaking stack/detail, but keep minimal visibility if necessary
  console.warn(message);
};
