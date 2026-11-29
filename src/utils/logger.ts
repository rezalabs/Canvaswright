type LogLevel = 'warn' | 'error';

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    context?: Record<string, unknown>;
}

function emit(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        ...(context !== undefined ? { context } : {}),
    };
    switch (level) {
        case 'warn':  console.warn(entry);  break;
        case 'error': console.error(entry); break;
    }
}

export const logger = {
    warn:  (message: string, context?: Record<string, unknown>) => emit('warn',  message, context),
    error: (message: string, context?: Record<string, unknown>) => emit('error', message, context),
};
