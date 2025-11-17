import { delayedOperation, retryOperation } from './asyncHelpers';

describe('Async operations with advanced error handling', () => {
  test('should handle successful delayed operation', async () => {
    const promise = delayedOperation('test', 1000);
    
    // Используем реальные таймеры для этого теста
    const result = await promise;
    expect(result).toBe('Processed: test');
  }, 10000);

  test('should handle failed delayed operation and retry mechanism', async () => {
    let attemptCount = 0;
    const failingOperation = jest.fn(() => {
      attemptCount++;
      return Promise.reject(new Error(`Attempt ${attemptCount} failed`));
    });

    // ИСПРАВЛЕНО: не используем fake timers, просто ждем
    await expect(retryOperation(failingOperation, 3, 10)).rejects.toThrow('Attempt 3 failed');
    expect(failingOperation).toHaveBeenCalledTimes(3);
  }, 10000);

  test('should succeed on second retry attempt', async () => {
    let callCount = 0;
    const eventuallySucceedingOperation = jest.fn(() => {
      callCount++;
      if (callCount < 2) {
        return Promise.reject(new Error('Temporary failure'));
      }
      return Promise.resolve('Success');
    });

    const result = await retryOperation(eventuallySucceedingOperation, 3, 10);
    
    expect(result).toBe('Success');
    expect(callCount).toBe(2);
  }, 10000);
});