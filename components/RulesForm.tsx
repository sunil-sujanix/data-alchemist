import React from 'react';

export type Rule =
  | { type: 'coRun'; tasks: string[] }
  | { type: 'slotRestriction'; group: string; minCommonSlots: number }
  | { type: 'loadLimit'; workerGroup: string; maxSlotsPerPhase: number }
  | { type: 'phaseWindow'; taskId: string; allowedPhases: number[] }
  | { type: 'patternMatch'; regex: string; template: string; params?: Record<string, any> }
  | { type: 'precedence'; scope: 'global' | 'specific'; order: string[] };

type Props = {
  rules: Rule[];
  setRules: (rules: Rule[]) => void;
};

export default function RulesForm({ rules, setRules }: Props) {
  const addCoRun = () => {
    const tasks = prompt('Enter TaskIDs comma separated (e.g., T1,T2)') || '';
    const parsed = tasks.split(',').map(s => s.trim()).filter(Boolean);
    if (parsed.length >= 2) setRules([...rules, { type: 'coRun', tasks: parsed }]);
  };

  const addPhaseWindow = () => {
    const taskId = prompt('TaskID? (e.g., T1)') || '';
    const phases = prompt('Allowed phases (e.g., 1,2,3)') || '';
    const arr = phases.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !Number.isNaN(n));
    if (taskId && arr.length) setRules([...rules, { type: 'phaseWindow', taskId, allowedPhases: arr }]);
  };

  const remove = (idx: number) => {
    const copy = [...rules];
    copy.splice(idx, 1);
    setRules(copy);
  };

  return (
    <div className="panel">
      <h3>Rule Builder</h3>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button onClick={addCoRun}>+ Co-run</button>
        <button onClick={addPhaseWindow}>+ Phase Window</button>
      </div>
      {rules.length === 0 ? <p>No rules yet.</p> : null}
      <ul>
        {rules.map((r, idx) => (
          <li key={idx} style={{ marginBottom: 8 }}>
            <span className="badge">{r.type}</span> <code>{JSON.stringify(r)}</code>
            <button style={{ marginLeft: 8 }} onClick={() => remove(idx)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
