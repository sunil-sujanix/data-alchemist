import React from 'react';
import RulesForm, { Rule } from '../components/RulesForm';
import Link from 'next/link';
import { downloadText } from '../utils/export';

export default function RulesPage() {
  const [rules, setRules] = React.useState<Rule[]>(() => {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('rules-json');
      return raw ? JSON.parse(raw) : [];
    }
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem('rules-json', JSON.stringify(rules));
  }, [rules]);

  const exportRulesOnly = () => downloadText('rules.json', JSON.stringify({ rules }, null, 2));

  return (
    <div className="container">
      <h1>Rule Builder</h1>
      <p>Create co-run, phase-window and other rules. Your rules auto-save in browser storage.</p>
      <RulesForm rules={rules} setRules={setRules} />
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button onClick={exportRulesOnly}>Export rules.json</button>
        <Link href="/">Back Home</Link>
      </div>
    </div>
  );
}
