import React from 'react';
import FileUploader from '../components/FileUploader';
import DataGridEditor from '../components/DataGridEditor';
import ValidationSummary, { ValidationIssue } from '../components/ValidationSummary';
import { parseFile } from '../utils/parser';
import { validateAll } from '../utils/validator';
import { toCSV, downloadText } from '../utils/export';
import Link from 'next/link';

export default function Home() {
  const [clients, setClients] = React.useState<any[]>([]);
  const [workers, setWorkers] = React.useState<any[]>([]);
  const [tasks, setTasks] = React.useState<any[]>([]);
  const [issues, setIssues] = React.useState<ValidationIssue[]>([]);
  const [errorCells, setErrorCells] = React.useState<Set<string>>(new Set());

  const runValidation = React.useCallback((c=clients,w=workers,t=tasks)=>{
    const { issues, errorCells } = validateAll({ clients: c, workers: w, tasks: t });
    setIssues(issues);
    setErrorCells(errorCells);
  },[clients, workers, tasks]);

  const onUpload = async (files: FileList, target: 'clients'|'workers'|'tasks') => {
    const file = files[0];
    const parsed = await parseFile(file);
    const rows = parsed.data;
    if (target === 'clients') setClients(rows);
    if (target === 'workers') setWorkers(rows);
    if (target === 'tasks') setTasks(rows);
    setTimeout(()=>runValidation(
      target==='clients'?rows:clients,
      target==='workers'?rows:workers,
      target==='tasks'?rows:tasks
    ), 0);
  };

  const columnsFromRows = (rows:any[]) => {
    if (!rows.length) return [];
    return Object.keys(rows[0]).filter(k => k !== '__id').map((k) => ({
      field: k,
      headerName: k,
      editable: true,
      flex: 1,
    }));
  };

  const exportAll = () => {
    downloadText('clients.cleaned.csv', toCSV(clients));
    downloadText('workers.cleaned.csv', toCSV(workers));
    downloadText('tasks.cleaned.csv', toCSV(tasks));
    const ruleMeta = localStorage.getItem('rules-json') || '[]';
    const priorities = localStorage.getItem('priorities-json') || '{}';
    const bundle = {
      rules: JSON.parse(ruleMeta),
      priorities: JSON.parse(priorities),
    };
    downloadText('rules.json', JSON.stringify(bundle, null, 2));
  };

  return (
    <div className="container">
      <h1>Data Alchemist</h1>
      <p>Upload your datasets, fix issues inline, validate, build rules and priorities, then export cleaned CSVs + rules.json.</p>

      <div className="mt-24" style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <FileUploader label="Upload Clients CSV/XLSX" onFiles={(f)=>onUpload(f,'clients')} />
        <FileUploader label="Upload Workers CSV/XLSX" onFiles={(f)=>onUpload(f,'workers')} />
        <FileUploader label="Upload Tasks CSV/XLSX" onFiles={(f)=>onUpload(f,'tasks')} />
      </div>

      <div className="mt-24" style={{ display: 'grid', gap: 16 }}>
        <DataGridEditor title="Clients" rows={clients} setRows={(r)=>{setClients(r); runValidation(r,workers,tasks);}} columns={columnsFromRows(clients)} errorCells={errorCells} />
        <DataGridEditor title="Workers" rows={workers} setRows={(r)=>{setWorkers(r); runValidation(clients,r,tasks);}} columns={columnsFromRows(workers)} errorCells={errorCells} />
        <DataGridEditor title="Tasks" rows={tasks} setRows={(r)=>{setTasks(r); runValidation(clients,workers,r);}} columns={columnsFromRows(tasks)} errorCells={errorCells} />
      </div>

      <div className="mt-24" style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 320px' }}>
        <ValidationSummary issues={issues} />
        <div className="panel">
          <h3>Next Steps</h3>
          <ul>
            <li><Link href="/rules">Open Rule Builder</Link></li>
            <li><Link href="/priorities">Open Priorities</Link></li>
          </ul>
          <button className="mt-16" onClick={exportAll}>Export Cleaned CSVs + rules.json</button>
          <div style={{marginTop:8, opacity:0.7}}>Sample files are in <code>/public/samples</code></div>
        </div>
      </div>
    </div>
  );
}
