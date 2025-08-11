import React from 'react';

type Priorities = {
  priorityLevel: number;
  requestedTaskFulfillment: number;
  fairness: number;
  workloadBalance: number;
};

type Props = {
  values: Priorities;
  setValues: (v: Priorities) => void;
};

export default function PrioritySliders({ values, setValues }: Props) {
  const update = (key: keyof Priorities, val: number) => setValues({ ...values, [key]: val });

  const Slider = ({ label, value, onChange }:{label:string;value:number;onChange:(n:number)=>void}) => (
    <div style={{ margin: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>{label}</span><b>{value}</b>
      </div>
      <input type="range" min={0} max={10} value={value} onChange={(e)=>onChange(parseInt(e.target.value,10))} />
    </div>
  );

  return (
    <div className="panel">
      <h3>Prioritization Weights</h3>
      <Slider label="Priority Level weight" value={values.priorityLevel} onChange={(n)=>update('priorityLevel', n)} />
      <Slider label="Requested Task Fulfillment weight" value={values.requestedTaskFulfillment} onChange={(n)=>update('requestedTaskFulfillment', n)} />
      <Slider label="Fairness weight" value={values.fairness} onChange={(n)=>update('fairness', n)} />
      <Slider label="Workload Balance weight" value={values.workloadBalance} onChange={(n)=>update('workloadBalance', n)} />
    </div>
  );
}
