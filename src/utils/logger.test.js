import { Logger } from './logger';

describe('Logger with side effects and mocking', () => {
  let originalConsole;

  beforeAll(() => {
    originalConsole = { ...console };
  });

  beforeEach(() => {
    Logger.clear();
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
  });

  afterAll(() => {
    console.log = originalConsole.log;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  });

  test('should log messages with different levels and track them internally', () => {
    const errorLog = Logger.log('error', 'Database connection failed', {
      userId: 'user123',
      database: 'primary'
    });

    const warnLog = Logger.log('warn', 'Deprecated API used', {
      endpoint: '/old-api',
      suggested: '/new-api'
    });

    const infoLog = Logger.log('info', 'User logged in', {
      userId: 'user123',
      ip: '192.168.1.1'
    });

    // Verify internal tracking
    expect(Logger.logs).toHaveLength(3);
    expect(Logger.logs[0].level).toBe('error');
    expect(Logger.logs[0].userId).toBe('user123');

    // ИСПРАВЛЕНО: проверяем что console методы были вызваны с правильными аргументами
    expect(console.error).toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalled();
    
    // ИСПРАВЛЕНО: проверяем отдельно содержимое вызовов
    const errorCall = console.error.mock.calls[0];
    expect(errorCall[0]).toContain('[ERROR]');
    expect(errorCall[0]).toContain('Database connection failed');
    expect(errorCall[1]).toEqual({ userId: 'user123', database: 'primary' });

    const warnCall = console.warn.mock.calls[0];
    expect(warnCall[0]).toContain('[WARN]');
    expect(warnCall[0]).toContain('Deprecated API used');
    expect(warnCall[1]).toEqual({ endpoint: '/old-api', suggested: '/new-api' });
  });

  test('should filter logs by level and get recent logs', () => {
    // Add multiple logs
    Logger.log('error', 'Error 1');
    Logger.log('info', 'Info 1');
    Logger.log('error', 'Error 2');
    Logger.log('warn', 'Warning 1');
    Logger.log('info', 'Info 2');
    Logger.log('error', 'Error 3');

    const errorLogs = Logger.getLogsByLevel('error');
    expect(errorLogs).toHaveLength(3);
    expect(errorLogs.every(log => log.level === 'error')).toBe(true);

    const recentLogs = Logger.getRecentLogs(2);
    expect(recentLogs).toHaveLength(2);
    expect(recentLogs[0].message).toBe('Info 2');
    expect(recentLogs[1].message).toBe('Error 3');
  });

  test('should handle anonymous users when userId not provided', () => {
    const logEntry = Logger.log('info', 'System started');

    expect(logEntry.userId).toBe('anonymous');
    expect(Logger.logs[0].userId).toBe('anonymous');
  });
});