import React from 'react';

type Props = {
  label: string;
  accept?: string;
  onFiles: (files: FileList) => void;
};

export default function FileUploader({ label, accept = '.csv, .xlsx', onFiles }: Props) {
  return (
    <div className="panel">
      <h3>{label}</h3>
      <input
        type="file"
        accept={accept}
        onChange={(e) => e.target.files && onFiles(e.target.files)}
      />
      <p style={{marginTop: 8, opacity: 0.7}}>Accepted: CSV or XLSX</p>
    </div>
  );
}
