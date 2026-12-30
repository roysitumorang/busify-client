const defaults = { apiUrl: '', timeZone: 'Asia/Jakarta', firebase: null, vapidKey: '' };

/** The settings of config.js; its comments say what each means. */
export const config = { ...defaults, ...globalThis.BUSIFY_CONFIG };
