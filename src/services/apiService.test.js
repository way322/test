import { ApiService } from './apiService';

describe('ApiService advanced scenarios', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should handle batch requests with mixed success and failure', async () => {
    const mockRequests = [
      { url: '/api/users/1', options: {} },
      { url: '/api/users/2', options: {} },
      { url: '/api/users/3', options: {} }
    ];

    // ИСПРАВЛЕНО: правильные моки для всех случаев с учетом retry
    // Первый запрос - успех
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, name: 'User 1' })
    });
    
    // Второй запрос - 3 неудачи (по количеству retry попыток)
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404
    });
    fetch.mockResolvedValueOnce({
      ok: false, 
      status: 404
    });
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404
    });
    
    // Третий запрос - успех
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 3, name: 'User 3' })
    });

    const results = await ApiService.batchRequests(mockRequests);

    // ИСПРАВЛЕНО: проверяем структуру результатов
    expect(results).toHaveLength(3);
    
    // Находим успешные результаты
    const fulfilledResults = results.filter(r => r.status === 'fulfilled');
    expect(fulfilledResults).toHaveLength(2);
    
    // Находим rejected результат
    const rejectedResult = results.find(r => r.status === 'rejected');
    expect(rejectedResult).toBeDefined();
    expect(rejectedResult.reason).toContain('HTTP 404');

    // ИСПРАВЛЕНО: ожидаем 5 вызовов (1 успех + 3 неудачи + 1 успех)
    expect(fetch).toHaveBeenCalledTimes(5);
  });

  test('should retry on network failure and eventually succeed', async () => {
    jest.useFakeTimers();

    fetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

    const promise = ApiService.fetchWithRetry('/api/data', {}, 3);

    // Advance through retries
    await jest.advanceTimersByTimeAsync(3000);

    await expect(promise).resolves.toEqual({ success: true });
    expect(fetch).toHaveBeenCalledTimes(3);

    jest.useRealTimers();
  });
});