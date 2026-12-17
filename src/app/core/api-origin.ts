declare const BUCKME_API_ORIGIN: string | undefined;

export const API_ORIGIN = typeof BUCKME_API_ORIGIN === 'string' ? BUCKME_API_ORIGIN : '';
