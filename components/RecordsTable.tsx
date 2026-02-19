'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { IAdmissionRecord } from '@/models/AdmissionRecord';
import EditRecordSheet from './EditRecordSheet';
import { getRecords, updateRecord, deleteRecord } from '@/lib/appwrite';


export default function RecordsTable({ refreshTrigger }: { refreshTrigger?: number }) {
    const [data, setData] = useState<IAdmissionRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');

    const [selectedRecord, setSelectedRecord] = useState<IAdmissionRecord | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const [limit] = useState(20);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        try {
            const result = await getRecords(page, limit, search);
            setData(result.records);
            // result.total returned from Appwrite
            setTotalCount(result.total);
            setTotalPages(Math.ceil(result.total / limit));
        } catch (error) {
            console.error('Failed to fetch records', error);
        } finally {
            setLoading(false);
        }
    }, [page, limit, search]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords, refreshTrigger]);

    const handleRowClick = (record: IAdmissionRecord) => {
        setSelectedRecord(record);
        setIsSheetOpen(true);
    };

    const handleSave = async (id: string, updatedData: Partial<IAdmissionRecord>) => {
        try {
            await updateRecord(id, updatedData);
            fetchRecords();
        } catch (error) {
            console.error("Failed to update record", error);
            alert("Failed to update record");
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this record?')) {
            try {
                await deleteRecord(id);
                fetchRecords();
            } catch (error) {
                console.error("Failed to delete record", error);
                alert("Failed to delete record");
            }
        }
    };

    const renderCell = (value: unknown, className?: string) => {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            return <span className="text-red-500 font-mono text-sm">NULL</span>;
        }
        return <span className={className}>{String(value)}</span>;
    };

    const columns = useMemo<ColumnDef<IAdmissionRecord>[]>(
        () => [
            {
                accessorKey: 'date_of_admission',
                header: 'Admitted',
                size: 120,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'serial_number',
                header: 'Serial No',
                size: 100,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'student_name',
                header: 'Student Name',
                size: 200,
                cell: info => renderCell(info.getValue(), "font-semibold text-indigo-900")
            },
            {
                accessorFn: row => row.date_of_birth?.figures,
                header: 'DOB (Fig)',
                size: 120,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorFn: row => row.date_of_birth?.words,
                header: 'DOB (Words)',
                size: 250,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'father_name',
                header: 'Father Name',
                size: 200,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'mother_name',
                header: 'Mother Name',
                size: 200,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'phone_number',
                header: 'Phone',
                size: 150,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'residence',
                header: 'Residence',
                size: 300,
                cell: info => {
                    const val = info.getValue() as string;
                    if (!val || val.trim() === '') return <span className="text-red-500 font-mono text-sm">NULL</span>;
                    return <span className="truncate block max-w-[300px]" title={val}>{val}</span>;
                }
            },
            {
                accessorKey: 'father_occupation',
                header: 'Occupation',
                size: 180,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'religion',
                header: 'Religion',
                size: 120,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'class_to_which_admitted',
                header: 'Class Adm',
                size: 100,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'tuition_fees',
                header: 'Fees',
                size: 100,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'class_from_which_withdrawn',
                header: 'Class With',
                size: 100,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'date_of_withdrawal',
                header: 'Date With',
                size: 120,
                cell: info => renderCell(info.getValue())
            },
            {
                accessorKey: 'remarks',
                header: 'Remarks',
                size: 200,
                cell: info => renderCell(info.getValue())
            },
        ],
        []
    );

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        pageCount: totalPages,
    });

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-gray-900">Registered Students</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                        {totalCount} total
                    </span>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none pl-9"
                        placeholder="Search records..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    />
                </div>
            </div>

            {/* Table Area */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="bg-gray-50/50 hover:bg-gray-50/50">
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} style={{ width: header.getSize() }}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <Loader2 className="h-8 w-8 animate-spin mb-2 text-indigo-500" />
                                        Loading data...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    onClick={() => handleRowClick(row.original)}
                                    className="cursor-pointer hover:bg-indigo-50/40 transition-colors"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-sm text-gray-500 mr-4">
                    Page {page} of {totalPages}
                </div>
                <button
                    className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                    className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                >
                    <ChevronRight className="h-4 w-4" />
                </button>
            </div>

            <EditRecordSheet
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                record={selectedRecord}
                onSave={handleSave}
                onDelete={handleDelete}
            />
        </div>
    );
}
