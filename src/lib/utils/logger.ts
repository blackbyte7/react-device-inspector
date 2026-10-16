const logLevels: Record<string, number> = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
    TRACE: 4,
};

let currentLogLevel = (() => {
    if (typeof localStorage !== 'undefined') {
        try {
            const storedLevel = localStorage.getItem('deviceInspector_logLevel');
            if (storedLevel && logLevels[storedLevel] !== undefined) {
                return logLevels[storedLevel];
            }
        } catch {
            // Accessing localStorage may fail in restricted environments
        }
    }
    // Default based on Vite's environment variables
    return import.meta.env?.PROD ? logLevels.ERROR : logLevels.DEBUG;
})();

const formatLog = (level: string, args: unknown[]): unknown[] => {
    const timestamp = new Date().toISOString();
    return [`[DeviceInspector][${level}][${timestamp}]`, ...args];
};

export const logger = {
    error: (...args: unknown[]) => {
        if (currentLogLevel >= logLevels.ERROR) console.error(...formatLog('ERROR', args));
    },
    warn: (...args: unknown[]) => {
        if (currentLogLevel >= logLevels.WARN) console.warn(...formatLog('WARN', args));
    },
    info: (...args: unknown[]) => {
        if (currentLogLevel >= logLevels.INFO) console.info(...formatLog('INFO', args));
    },
    debug: (...args: unknown[]) => {
        if (currentLogLevel >= logLevels.DEBUG) console.debug(...formatLog('DEBUG', args));
    },
    trace: (...args: unknown[]) => {
        if (currentLogLevel >= logLevels.TRACE) console.log(...formatLog('TRACE', args));
    },

    setLevel: (level: string): boolean => {
        const normalized = level.toUpperCase();
        if (logLevels[normalized] !== undefined) {
            currentLogLevel = logLevels[normalized];
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('deviceInspector_logLevel', normalized);
                }
            } catch {
                // Ignore localStorage errors
            }
            return true;
        }
        return false;
    },

    getLevel: (): string => {
        return Object.keys(logLevels).find(key => logLevels[key] === currentLogLevel) || 'UNKNOWN';
    }
};