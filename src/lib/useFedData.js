import { useState, useEffect, useCallback } from 'react';
import { getCurrentRate, getRateHistory, getMacroContext } from './fred';
import { extractRateDecisions, getRateCycle } from './fomc';

export function useFedData() {
  const [state, setState] = useState({
    loading: true,
    error: null,
    currentRate: null,
    rateHistory: [],
    decisions: [],
    cycle: null,
    macro: null,
    lastUpdated: null,
  });

  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const [rate, history, macro] = await Promise.all([
        getCurrentRate(),
        getRateHistory('2000-01-01'),
        getMacroContext(),
      ]);
      const decisions = extractRateDecisions(history);
      const cycle = getRateCycle(decisions);
      setState({
        loading: false,
        error: null,
        currentRate: rate,
        rateHistory: history,
        decisions,
        cycle,
        macro,
        lastUpdated: new Date(),
      });
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { ...state, refresh: load };
}
