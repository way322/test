export class ApiService {
  static async fetchWithRetry(url, options = {}, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, options);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        if (attempt === maxRetries) throw error;
        // Добавляем задержку между попытками
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  static async batchRequests(requests) {
    const results = [];
    for (const request of requests) {
      try {
        // ИСПРАВЛЕНО: используем fetchWithRetry с maxRetries=3 по умолчанию
        const result = await this.fetchWithRetry(request.url, request.options, 3);
        results.push({ status: 'fulfilled', value: result });
      } catch (error) {
        results.push({ status: 'rejected', reason: error.message });
      }
    }
    return results;
  }
}