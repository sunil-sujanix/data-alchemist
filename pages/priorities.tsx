import React from 'react';
import PrioritySliders from '../components/PrioritySliders';
import Link from 'next/link';
import { downloadText } from '../utils/export';

type Priorities = {
  priorityLevel: number;
  requestedTaskFulfillment: number;
  fairness: number;
  workloadBalance: number;
};

const defaultValues: Priorities = { priorityLevel: 5, requestedTaskFulfillment: 5, fairness: 5, workloadBalance: 5 };

export default function PrioritiesPage() {
  const [values, setValues] = React.useState<Priorities>(() => {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('priorities-json');
      return raw ? JSON.parse(raw) : defaultValues;
    }
    return defaultValues;
  });

  React.useEffect(() => {
    localStorage.setItem('priorities-json', JSON.stringify(values));
  }, [values]);

  const exportOnly = () => downloadText('priorities.json', JSON.stringify(values, null, 2));

  return (
    <div className="container">
      <h1>Prioritization & Weights</h1>
      <p>Tune how an imaginary allocator downstream might weigh criteria.</p>
      <PrioritySliders values={values} setValues={setValues} />
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button onClick={exportOnly}>Export priorities.json</button>
        <Link href="/">Back Home</Link>
      </div>
    </div>
  );
}
