import React, { useState, useMemo, useRef } from 'react';

// --- CUSTOM HOOKS FOR DEBOUNCE & THROTTLE ---
function useDebounce(callback, delay) {
  const timer = useRef(null);
  return (...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => callback(...args), delay);
  };
}

function useThrottle(callback, limit) {
  const lastCall = useRef(0);
  return (...args) => {
    const now = Date.now();
    if (now - lastCall.current >= limit) {
      lastCall.current = now;
      callback(...args);
    }
  };
}

export default function ReactConceptsPlayground() {
  // --- PROMISE STATES ---
  const [promiseOutput, setPromiseOutput] = useState('Click a button to test promises');

  // Simulated API tasks
  const successTask = (name, delay) => new Promise((res) => setTimeout(() => res(`${name} Success`), delay));
  const failTask = (name, delay) => new Promise((_, rej) => setTimeout(() => rej(new Error(`${name} Failed`)), delay));

  // 1. Promise.all: All or nothing
  const runPromiseAll = async () => {
    setPromiseOutput('Running Promise.all...');
    try {
      const results = await Promise.all([
        successTask('Task 1', 500),
        successTask('Task 2', 1000),
      ]);
      setPromiseOutput(`Promise.all Result: ${results.join(', ')}`);
    } catch (error) {
      setPromiseOutput(`Promise.all Error: ${error.message}`);
    }
  };

  // 2. Promise.allSettled: Wait for all, show status
  const runPromiseAllSettled = async () => {
    setPromiseOutput('Running Promise.allSettled...');
    const results = await Promise.allSettled([
      successTask('Task 1', 500),
      failTask('Task 2 (Will Fail)', 800),
    ]);
    const summary = results.map(r => `${r.status}: ${r.value || r.reason.message}`).join(' | ');
    setPromiseOutput(`Promise.allSettled Result: ${summary}`);
  };

  // 3. Promise.race: First one wins
  const runPromiseRace = async () => {
    setPromiseOutput('Running Promise.race...');
    try {
      const fastest = await Promise.race([
        successTask('Slow Task', 1500),
        successTask('Fast Task', 300),
      ]);
      setPromiseOutput(`Promise.race Winner: ${fastest}`);
    } catch (error) {
      setPromiseOutput(`Promise.race Error: ${error.message}`);
    }
  };


  // --- DEBOUNCE STATES ---
  const [debouncedInput, setDebouncedInput] = useState('');
  const [debouncedApiCallCount, setDebouncedApiCallCount] = useState(0);

  const handleDebouncedSearch = useMemo(() => {
    return (val) => {
      setDebouncedApiCallCount((prev) => prev + 1);
      console.log('Debounced API search triggered for:', val);
    };
  }, []);

  const triggerDebounce = useDebounce(handleDebouncedSearch, 600);


  // --- THROTTLE STATES ---
  const [throttledInput, setThrottledInput] = useState('');
  const [throttledActionCount, setThrottledActionCount] = useState(0);

  const handleThrottledAction = useMemo(() => {
    return (val) => {
      setThrottledActionCount((prev) => prev + 1);
      console.log('Throttled action executed for:', val);
    };
  }, []);

  const triggerThrottle = useThrottle(handleThrottledAction, 1000);


  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '600px', margin: 'auto' }}>
      <h2>React Concepts Playground</h2>
      <hr />

      {/* PROMISE SECTION */}
      <h3>1. Promise Combinators</h3>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <button onClick={runPromiseAll}>Promise.all</button>
        <button onClick={runPromiseAllSettled}>Promise.allSettled</button>
        <button onClick={runPromiseRace}>Promise.race</button>
      </div>
      <div style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
        <strong>Output:</strong> {promiseOutput}
      </div>

      <hr />

      {/* DEBOUNCE SECTION */}
      <h3>2. Debounce (Search Bar - 600ms Delay)</h3>
      <input
        type="text"
        placeholder="Type quickly..."
        onChange={(e) => {
          setDebouncedInput(e.target.value);
          triggerDebounce(e.target.value);
        }}
        style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }}
      />
      <p>Input Value: {debouncedInput} | API Calls Fired: <strong>{debouncedApiCallCount}</strong></p>

      <hr />

      {/* THROTTLE SECTION */}
      <h3>3. Throttle (Action Limiter - Once per second)</h3>
      <input
        type="text"
        placeholder="Type or spam keys..."
        onChange={(e) => {
          setThrottledInput(e.target.value);
          triggerThrottle(e.target.value);
        }}
        style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }}
      />
      <p>Input Value: {throttledInput} | Actions Executed: <strong>{throttledActionCount}</strong></p>
    </div>
  );
}
