/**
 * Logging levels for the Device Inspector
 */
const logLevels = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
    TRACE: 4,
};

/**
 * Current log level based on environment and configuration
 */
const currentLogLevel = (() => {
    // Check for manually set log level in localStorage
    if (typeof localStorage !== 'undefined') {
        try {
            const storedLevel = localStorage.getItem('deviceInspector_logLevel');
            if (storedLevel && logLevels[storedLevel] !== undefined) {
                return logLevels[storedLevel];
            }
        } catch (e) {
            // Accessing localStorage may fail in some contexts
        }
    }

    // Default based on environment
    return process.env.NODE_ENV === 'production' ? logLevels.ERROR : logLevels.DEBUG;
})();

/**
 * Format and prefix log messages
 * @param {string} level - Log level
 * @param {Array} args - Log arguments
 * @returns {Array} Formatted log arguments
 */
const formatLog = (level, args) => {
    const timestamp = new Date().toISOString();
    return [`[DeviceInspector][${level}][${timestamp}]`, ...args];
};

/**
 * Logger utility for Device Inspector
 */
export const logger = {
    error: (...args) => {
        if (currentLogLevel >= logLevels.ERROR) console.error(...formatLog('ERROR', args));
    },
    warn: (...args) => {
        if (currentLogLevel >= logLevels.WARN) console.warn(...formatLog('WARN', args));
    },
    info: (...args) => {
        if (currentLogLevel >= logLevels.INFO) console.info(...formatLog('INFO', args));
    },
    debug: (...args) => {
        if (currentLogLevel >= logLevels.DEBUG) console.debug(...formatLog('DEBUG', args));
    },
    trace: (...args) => {
        if (currentLogLevel >= logLevels.TRACE) console.log(...formatLog('TRACE', args));
    },
    /**
     * Set the current log level
     * @param {string} level - Log level (ERROR, WARN, INFO, DEBUG, TRACE)
     */
    setLevel: (level) => {
        if (logLevels[level] !== undefined) {
            try {
                localStorage.setItem('deviceInspector_logLevel', level);
            } catch (e) {
                // Ignore localStorage errors
            }
            return true;
        }
        return false;
    },
    /**
     * Get the current log level
     * @returns {string} Current log level
     */
    getLevel: () => {
        return Object.keys(logLevels).find(key => logLevels[key] === currentLogLevel) || 'UNKNOWN';
    }
};