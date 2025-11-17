import { useState, useCallback } from 'react';

export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  const [history, setHistory] = useState([initialValue]);

  const increment = useCallback(() => {
    setCount(prev => {
      const newCount = prev + 1;
      setHistory(prevHistory => [...prevHistory, newCount]);
      return newCount;
    });
  }, []);

  const decrement = useCallback(() => {
    setCount(prev => {
      const newCount = prev - 1;
      setHistory(prevHistory => [...prevHistory, newCount]);
      return newCount;
    });
  }, []);

  const reset = useCallback(() => {
    setCount(initialValue);
    setHistory([initialValue]);
  }, [initialValue]);

  return {
    count,
    history,
    increment,
    decrement,
    reset
  };
}