'use client';

import { useAuth } from '@/components/AuthContext';
import RecordsTable from '@/components/RecordsTable';
import { createRecord } from '@/lib/appwrite';
import { admissionRecordsArraySchema, admissionRecordSchema } from '@/lib/validations';
import { clsx } from "@/lib/utils";
import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, Loader2, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RecordsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [showImport, setShowImport] = useState(false);
    const [jsonInput, setJsonInput] = useState('');
    const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    const handleImport = async () => {
        setImportStatus(null);
        setLoading(true);

        try {
            let parsedData;
            try {
                parsedData = JSON.parse(jsonInput);
            } catch {
                throw new Error('Invalid JSON format. Please check your syntax.');
            }

            let recordsToInsert = [];
            // Validate
            if (Array.isArray(parsedData)) {
                const parseResult = admissionRecordsArraySchema.safeParse(parsedData);
                if (!parseResult.success) throw new Error('Invalid data structure in array');
                recordsToInsert = parseResult.data;
            } else {
                const parseResult = admissionRecordSchema.safeParse(parsedData);
                if (!parseResult.success) throw new Error('Invalid data structure');
                recordsToInsert = [parseResult.data];
            }

            let successCount = 0;
            let errorCount = 0;

            // Sequential insert
            for (const record of recordsToInsert) {
                try {
                    await createRecord(record, user.$id);
                    successCount++;
                } catch (err) {
                    console.error('Failed to insert record:', record, err);
                    errorCount++;
                }
            }

            if (errorCount > 0) {
                setImportStatus({
                    type: 'error',
                    message: `Imported ${successCount} records. Failed ${errorCount} records. Check console.`
                });
            } else {
                setImportStatus({ type: 'success', message: `Successfully imported ${successCount} records` });
                setJsonInput('');
                setTimeout(() => setShowImport(false), 2000);
            }

            setRefreshTrigger(prev => prev + 1);

        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred';
            setImportStatus({ type: 'error', message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Search & Actions Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div
                    className="p-6 cursor-pointer hover:bg-gray-50 transition-colors flex justify-between items-center"
                    onClick={() => setShowImport(!showImport)}
                >
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Import New Records</h2>
                        <p className="text-sm text-gray-500">Paste JSON data to bulk import students.</p>
                    </div>
                    <button className="text-gray-400">
                        {showImport ? <ChevronUp /> : <ChevronDown />}
                    </button>
                </div>

                {showImport && (
                    <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                        <textarea
                            rows={8}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-mono text-sm p-4"
                            placeholder='[ { "student_name": "...", ... } ]'
                            value={jsonInput}
                            onChange={(e) => setJsonInput(e.target.value)}
                        />

                        {importStatus && (
                            <div className={clsx(
                                "mt-4 p-4 rounded-md flex items-center gap-3",
                                importStatus.type === 'error' ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"
                            )}>
                                {importStatus.type === 'error' ? <AlertCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                                <span className="text-sm font-medium">{importStatus.message}</span>
                            </div>
                        )}

                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleImport}
                                disabled={loading || !jsonInput.trim()}
                                className="inline-flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 transition-all"
                            >
                                {loading ? <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" /> : <Upload className="-ml-1 mr-2 h-4 w-4" />}
                                Process Import
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <RecordsTable refreshTrigger={refreshTrigger} />
        </div>
    );
}
