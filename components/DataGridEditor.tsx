import * as React from 'react';
import { DataGrid, GridColDef, GridRowsProp } from '@mui/x-data-grid';

type Props = {
  title: string;
  rows: any[];
  setRows: (rows: any[]) => void;
  columns: GridColDef[];
  onAfterEdit?: (rows: any[]) => void;
  errorCells?: Set<string>; // key = `${rowId}:${field}`
};

export default function DataGridEditor({
  title,
  rows,
  setRows,
  columns,
  onAfterEdit,
  errorCells
}: Props) {
  const getId = (r: any) => r.__id || r.id || r.ClientID || r.WorkerID || r.TaskID;

  return (
    <div className="panel" style={{ height: 500 }}>
      <h3 style={{ marginBottom: 8 }}>{title}</h3>

      <DataGrid
        rows={rows as GridRowsProp}
        columns={columns}
        getRowId={getId}
        // Use commit event which provides id, field, value
        onCellEditCommit={(params) => {
          const { id, field, value } = params;
          const idx = rows.findIndex((r) => getId(r) === id);
          if (idx >= 0) {
            const updated = [...rows];
            updated[idx] = { ...updated[idx], [field]: value };
            setRows(updated);
            onAfterEdit?.(updated);
          }
        }}
        getCellClassName={(params) => {
          const key = `${params.id}:${params.field}`;
          if (errorCells?.has(key)) return 'error-cell';
          return '';
        }}
      />

      <style jsx global>{`
        .error-cell {
          background: #fee2e2 !important;
        }
      `}</style>
    </div>
  );
}
