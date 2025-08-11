import React from 'react';

export type ValidationIssue = {
  entity: 'clients' | 'workers' | 'tasks';
  rowId: string;
  field?: string;
  message: string;
  severity?: 'error' | 'warning';
};

type Props = {
  issues: ValidationIssue[];
  onJump?: (issue: ValidationIssue) => void;
};

export default function ValidationSummary({ issues, onJump }: Props) {
  return (
    <div className="panel">
      <h3>Validation Summary</h3>
      {issues.length === 0 ? <p className="success">All good! No issues found.</p> : null}
      <ul>
        {issues.map((i, idx) => (
          <li key={idx} className={i.severity === 'warning' ? '' : 'error'} style={{ marginBottom: 6 }}>
            <b>[{i.entity}]</b> {i.rowId} {i.field ? `→ ${i.field}` : ''} — {i.message}
            {onJump ? (
              <button style={{ marginLeft: 8 }} onClick={() => onJump(i)}>Jump</button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
