const logLevels = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
};

const currentLogLevel = process.env.NODE_ENV === 'production' ? logLevels.ERROR : logLevels.DEBUG;

export const logger = {
    error: (...args) => {
        if (currentLogLevel >= logLevels.ERROR) console.error(...args);
    },
    warn: (...args) => {
        if (currentLogLevel >= logLevels.WARN) console.warn(...args);
    },
    info: (...args) => {
        if (currentLogLevel >= logLevels.INFO) console.info(...args);
    },
    debug: (...args) => {
        if (currentLogLevel >= logLevels.DEBUG) console.debug(...args);
    },
};