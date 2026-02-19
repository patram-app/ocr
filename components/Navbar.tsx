'use client';

import { useState } from 'react';
import { Database, FileSpreadsheet, Loader2, LogOut, User } from 'lucide-react';
import { getAllRecordsForExport } from '@/lib/appwrite';
import { IAdmissionRecord } from '@/models/AdmissionRecord';
import ExcelJS from 'exceljs';
import { useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';

export default function Navbar() {
    const { user, signOut, isLoading, isAdmin } = useAuth();
    const router = useRouter();
    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        setExporting(true);
        try {
            const records = await getAllRecordsForExport();

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Admission Records');

            worksheet.columns = [
                { header: 'Date of Admission', key: 'date_of_admission', width: 15 },
                { header: 'Serial Number', key: 'serial_number', width: 15 },
                { header: 'Student Name', key: 'student_name', width: 25 },
                { header: 'DOB (Figures)', key: 'dob_figures', width: 15 },
                { header: 'DOB (Words)', key: 'dob_words', width: 30 },
                { header: 'Father Name', key: 'father_name', width: 25 },
                { header: 'Mother Name', key: 'mother_name', width: 25 },
                { header: 'Religion', key: 'religion', width: 15 },
                { header: 'Father Occupation', key: 'father_occupation', width: 20 },
                { header: 'Phone Number', key: 'phone_number', width: 15 },
                { header: 'Residence', key: 'residence', width: 40 },
                { header: 'Class Admitted', key: 'class_to_which_admitted', width: 15 },
                { header: 'Tuition Fees', key: 'tuition_fees', width: 15 },
                { header: 'Class Withdrawn', key: 'class_from_which_withdrawn', width: 15 },
                { header: 'Date Withdrawal', key: 'date_of_withdrawal', width: 15 },
                { header: 'Remarks', key: 'remarks', width: 20 },
            ];

            records.forEach((record: IAdmissionRecord) => {
                worksheet.addRow({
                    date_of_admission: record.date_of_admission,
                    serial_number: record.serial_number,
                    student_name: record.student_name,
                    dob_figures: record.date_of_birth?.figures,
                    dob_words: record.date_of_birth?.words,
                    father_name: record.father_name,
                    mother_name: record.mother_name,
                    religion: record.religion,
                    father_occupation: record.father_occupation,
                    phone_number: record.phone_number,
                    residence: record.residence,
                    class_to_which_admitted: record.class_to_which_admitted,
                    tuition_fees: record.tuition_fees,
                    class_from_which_withdrawn: record.class_from_which_withdrawn,
                    date_of_withdrawal: record.date_of_withdrawal,
                    remarks: record.remarks,
                });
            });

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = 'admission_records.xlsx';
            anchor.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export failed', error);
            alert('Export failed. See console for details.');
        } finally {
            setExporting(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        router.push('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2 rounded-lg">
                            <Database className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-gray-900 tracking-tight">Admission Records</span>
                    </div>

                    <div className="flex items-center space-x-6">
                        {user && (
                            <button
                                onClick={handleExport}
                                disabled={exporting}
                                className="inline-flex items-center px-4 py-2 border border-green-600 text-sm font-medium rounded-md shadow-sm text-green-600 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors disabled:opacity-50"
                            >
                                {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileSpreadsheet className="w-4 h-4 mr-2" />}
                                {exporting ? 'Exporting...' : 'Export to Excel'}
                            </button>
                        )}

                        <div className="flex items-center gap-4">
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                            ) : user ? (
                                <div className="flex items-center gap-4 border-l pl-6 border-gray-100">
                                    <div className="flex flex-col items-end">
                                        <div className="flex items-center gap-2">
                                            {isAdmin && (
                                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-bold text-indigo-600 tracking-wider uppercase">
                                                    Admin
                                                </span>
                                            )}
                                            <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                                        </div>
                                        <span className="text-xs text-gray-500">{user.email}</span>
                                    </div>
                                    <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        title="Logout"
                                    >
                                        <LogOut className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => router.push('/login')}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => router.push('/signup')}
                                        className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-sm"
                                    >
                                        Sign Up
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
