import { renderHook, act } from '@testing-library/react';
import { useCounter } from './useCounter';

describe('useCounter advanced scenarios', () => {
  test('should handle complex counter operations with history tracking', () => {
    const { result } = renderHook(() => useCounter(10));

    // Initial state
    expect(result.current.count).toBe(10);
    expect(result.current.history).toEqual([10]);

    // Multiple operations
    act(() => {
      result.current.increment();
      result.current.increment();
      result.current.decrement();
      result.current.increment();
    });

    // Verify final state and complete history
    expect(result.current.count).toBe(12);
    expect(result.current.history).toEqual([10, 11, 12, 11, 12]);

    // Reset and verify history is cleared
    act(() => {
      result.current.reset();
    });

    expect(result.current.count).toBe(10);
    expect(result.current.history).toEqual([10]);
  });

  test('should maintain independent state for multiple hook instances', () => {
    const { result: result1 } = renderHook(() => useCounter(5));
    const { result: result2 } = renderHook(() => useCounter(20));

    act(() => {
      result1.current.increment();
    });

    act(() => {
      result2.current.decrement();
    });

    expect(result1.current.count).toBe(6);
    expect(result2.current.count).toBe(19);
    expect(result1.current.history).toEqual([5, 6]);
    expect(result2.current.history).toEqual([20, 19]);
  });
});