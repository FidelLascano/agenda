import { formatDateTime } from '../app/TimeLocaleProvider'
import { useTranslation } from 'react-i18next'

import * as React from 'react'
import { DataGrid, GridColDef } from '@mui/x-data-grid'

type Row = { id: string; student_email: string; status: string; waitlist_position?: number|null; created_at?: string }
type Props = {
  rows: Row[]
  loading?: boolean
  rowCount?: number
  page?: number
  pageSize?: number
  onPageChange?: (p:number)=>void
  onPageSizeChange?: (s:number)=>void
}

const { t } = useTranslation()
const columns: GridColDef[] = [
  { field: 'student_email', headerName: t('table.student'), flex: 1, minWidth: 220 },
  { field: 'status', headerName: t('table.status'), width: 140 },
  { field: 'waitlist_position', headerName: t('table.waitPos'), width: 120 },
  { field: 'created_at', headerName: t('table.created'), width: 180, valueFormatter: (v)=> v ? formatDateTime(String(v)) : '' },
]

export default function VirtualizedRegistrationsTable({ rows, loading, rowCount=rows.length, page=0, pageSize=20, onPageChange, onPageSizeChange }: Props){
  return (
    <div style={{ height: 520, width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        rowCount={rowCount}
        pageSizeOptions={[20,50,100]}
        pagination
        paginationMode="client"
        page={page}
        onPaginationModelChange={(m)=>{ onPageChange && onPageChange(m.page); onPageSizeChange && onPageSizeChange(m.pageSize) }}
        disableRowSelectionOnClick
      />
    </div>
  )
}
