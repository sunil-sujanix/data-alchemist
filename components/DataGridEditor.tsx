import * as React from 'react';
import { DataGrid, GridColDef, GridRowsProp, GridCellEditStopReasons } from '@mui/x-data-grid';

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
        onCellEditStop={(params, evt) => {
          if (
            params.reason === GridCellEditStopReasons.enterKeyDown ||
            params.reason === GridCellEditStopReasons.cellFocusOut
          ) {
            const { id, field } = params;
            const idx = rows.findIndex((r) => getId(r) === id);
            if (idx >= 0) {
              // Safely derive the new value across MUI v7 event shapes
              const next =
                (params as any)?.value ??
                (evt as any)?.target?.value ??
                (params as any)?.formattedValue ??
                rows[idx][field];

              const updated = [...rows];
              updated[idx] = { ...updated[idx], [field]: next };
              setRows(updated);
              onAfterEdit?.(updated);
            }
          }
        }}
        getCellClassName={(p) => (errorCells?.has(`${p.id}:${p.field}`) ? 'error-cell' : '')}
      />

      <style jsx global>{`
        .error-cell {
          background: #fee2e2 !important;
        }
      `}</style>
    </div>
  );
}
