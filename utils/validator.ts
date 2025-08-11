import type { ValidationIssue } from '../components/ValidationSummary';

type Entity = 'clients' | 'workers' | 'tasks';

export function validateAll(entities: Record<Entity, any[]>): { issues: ValidationIssue[]; errorCells: Set<string> } {
  const issues: ValidationIssue[] = [];
  const errorCells = new Set<string>();

  const add = (entity: Entity, rowId: string, field: string | undefined, message: string, severity: 'error' | 'warning' = 'error') => {
    issues.push({ entity, rowId, field, message, severity });
    if (field) errorCells.add(`${rowId}:${field}`);
  };

  const clients = entities.clients || [];
  const workers = entities.workers || [];
  const tasks = entities.tasks || [];

  const taskIds = new Set(tasks.map(t => t.TaskID));
  const workerIds = new Set(workers.map(w => w.WorkerID));

  // 1) Missing required columns
  const requires = {
    clients: ['ClientID', 'ClientName', 'PriorityLevel', 'RequestedTaskIDs'],
    workers: ['WorkerID', 'WorkerName', 'Skills', 'AvailableSlots', 'MaxLoadPerPhase'],
    tasks: ['TaskID', 'TaskName', 'Duration', 'RequiredSkills', 'PreferredPhases', 'MaxConcurrent'],
  } as Record<Entity, string[]>;

  (Object.keys(requires) as Entity[]).forEach((ent) => {
    const rows = entities[ent] || [];
    const req = requires[ent];
    if (rows.length === 0) return;
    const cols = Object.keys(rows[0]);
    req.forEach((c) => {
      if (!cols.includes(c)) add(ent, '-', c, `Missing required column ${c}`);
    });
  });

  // 2) Duplicate IDs
  const detectDup = (arr:any[], key:string, ent:Entity) => {
    const seen = new Set<string>();
    arr.forEach(r => {
      const id = r[key];
      if (!id) return;
      if (seen.has(id)) add(ent, id, key, 'Duplicate ID');
      else seen.add(id);
    });
  };
  detectDup(clients, 'ClientID', 'clients');
  detectDup(workers, 'WorkerID', 'workers');
  detectDup(tasks, 'TaskID', 'tasks');

  // 3) Malformed lists & 4) Out-of-range values
  clients.forEach(c => {
    const rid = c.ClientID || c.__id;
    const pr = parseInt(String(c.PriorityLevel), 10);
    if (Number.isNaN(pr) || pr < 1 || pr > 5) add('clients', rid, 'PriorityLevel', 'PriorityLevel must be 1–5');
  });

  workers.forEach(w => {
    const wid = w.WorkerID || w.__id;
    // AvailableSlots must be an array of numbers
    try {
      let slots = w.AvailableSlots;
      if (typeof slots === 'string') {
        slots = slots.trim().startsWith('[') ? JSON.parse(slots) : slots.split('|').map((s:string)=>parseInt(s,10));
      }
      if (!Array.isArray(slots) || slots.some((n:any)=>Number.isNaN(parseInt(n,10)))) {
        add('workers', wid, 'AvailableSlots', 'Malformed AvailableSlots (must be array of numbers)');
      }
    } catch {
      add('workers', wid, 'AvailableSlots', 'Malformed AvailableSlots (must be array of numbers)');
    }
    const maxLoad = parseInt(String(w.MaxLoadPerPhase),10);
    if (Number.isNaN(maxLoad) || maxLoad < 1) add('workers', wid, 'MaxLoadPerPhase', 'MaxLoadPerPhase must be >= 1');
  });

  tasks.forEach(t => {
    const tid = t.TaskID || t.__id;
    const dur = parseInt(String(t.Duration), 10);
    if (Number.isNaN(dur) || dur < 1) add('tasks', tid, 'Duration', 'Duration must be >= 1');
    const maxConc = parseInt(String(t.MaxConcurrent), 10);
    if (Number.isNaN(maxConc) || maxConc < 1) add('tasks', tid, 'MaxConcurrent', 'MaxConcurrent must be >= 1');
  });

  // 5) Broken JSON in AttributesJSON
  clients.forEach(c => {
    const rid = c.ClientID || c.__id;
    if (c.AttributesJSON) {
      try { JSON.parse(typeof c.AttributesJSON === 'string' ? c.AttributesJSON : String(c.AttributesJSON)); }
      catch { add('clients', rid, 'AttributesJSON', 'Invalid JSON in AttributesJSON'); }
    }
  });

  // 6) Unknown references (RequestedTaskIDs not in tasks)
  clients.forEach(c => {
    const rid = c.ClientID || c.__id;
    const list = String(c.RequestedTaskIDs || '').split('|').map(s=>s.trim()).filter(Boolean);
    list.forEach(tid => {
      if (!taskIds.has(tid)) add('clients', rid, 'RequestedTaskIDs', `Unknown TaskID: ${tid}`);
    });
  });

  // 10) Skill-coverage matrix: every RequiredSkill maps to ≥1 worker
  const allWorkerSkills = new Set<string>();
  workers.forEach(w => {
    String(w.Skills || '').split('|').map((s:string)=>s.trim()).filter(Boolean).forEach((s:string)=>allWorkerSkills.add(s));
  });
  tasks.forEach(t => {
    const rid = t.TaskID || t.__id;
    const reqs = String(t.RequiredSkills || '').split('|').map((s:string)=>s.trim()).filter(Boolean);
    reqs.forEach(rs => {
      if (!allWorkerSkills.has(rs)) add('tasks', rid, 'RequiredSkills', `No worker has required skill: ${rs}`);
    });
  });

  // 11) Max-concurrency feasibility: MaxConcurrent ≤ qualified, available workers (simplified)
  tasks.forEach(t => {
    const rid = t.TaskID || t.__id;
    const reqs = String(t.RequiredSkills || '').split('|').filter(Boolean);
    const qualifiedCount = workers.filter(w => {
      const ws = String(w.Skills || '').split('|');
      return reqs.every(r => ws.includes(r));
    }).length;
    const mc = parseInt(String(t.MaxConcurrent), 10);
    if (!Number.isNaN(mc) && mc > qualifiedCount) {
      add('tasks', rid, 'MaxConcurrent', `MaxConcurrent (${mc}) exceeds qualified workers (${qualifiedCount})`);
    }
  });

  return { issues, errorCells };
}
