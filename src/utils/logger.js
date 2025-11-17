export const Logger = {
  logs: [],

  log: (level, message, metadata = {}) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      level,
      message,
      timestamp,
      metadata,
      userId: metadata.userId || 'anonymous'
    };

    Logger.logs.push(logEntry);

    // Simulate different behaviors based on level
    switch (level) {
      case 'error':
        console.error(`[ERROR] ${timestamp}: ${message}`, metadata);
        break;
      case 'warn':
        console.warn(`[WARN] ${timestamp}: ${message}`, metadata);
        break;
      default:
        console.log(`[${level.toUpperCase()}] ${timestamp}: ${message}`, metadata);
    }

    return logEntry;
  },

  clear: () => {
    Logger.logs = [];
  },

  getLogsByLevel: (level) => {
    return Logger.logs.filter(log => log.level === level);
  },

  getRecentLogs: (limit = 10) => {
    return Logger.logs.slice(-limit);
  }
};