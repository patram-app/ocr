'use client';

import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { IAdmissionRecord } from '@/models/AdmissionRecord';
import { Loader2, Trash2 } from 'lucide-react';

interface EditRecordSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    record: IAdmissionRecord | null;
    onSave: (id: string, data: Partial<IAdmissionRecord>) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

export default function EditRecordSheet({ open, onOpenChange, record, onSave, onDelete }: EditRecordSheetProps) {
    const [formData, setFormData] = useState<Partial<IAdmissionRecord>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (record) {
            setFormData(JSON.parse(JSON.stringify(record)));
        } else {
            setFormData({});
        }
    }, [record]);

    const handleChange = (field: keyof IAdmissionRecord, value: string, nested?: string) => {
        setFormData((prev) => {
            if (nested && field === 'date_of_birth') {
                // Explicitly handle nested date_of_birth to satisfy TS
                const prevDateOfBirth = prev.date_of_birth || { figures: '', words: '' };
                return {
                    ...prev,
                    date_of_birth: {
                        ...prevDateOfBirth,
                        [nested]: value
                    }
                } as Partial<IAdmissionRecord>;
            }
            return { ...prev, [field]: value };
        });
    };

    const handleSave = async () => {
        if (!record || !record.$id) return;
        setLoading(true);
        try {
            await onSave(record.$id, formData);
            onOpenChange(false);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!record || !record.$id || !confirm('Are you sure you want to delete this record?')) return;
        setLoading(true);
        try {
            await onDelete(record.$id);
            onOpenChange(false);
        } finally {
            setLoading(false);
        }
    };

    const fields: {
        label: string;
        key: keyof IAdmissionRecord;
        nested?: 'figures' | 'words';
        textarea?: boolean;
    }[] = [
            { label: 'Date of Admission', key: 'date_of_admission' },
            { label: 'Serial Number', key: 'serial_number' },
            { label: 'Student Name', key: 'student_name' },
            { label: 'DOB (Figures)', key: 'date_of_birth', nested: 'figures' },
            { label: 'DOB (Words)', key: 'date_of_birth', nested: 'words' },
            { label: 'Father Name', key: 'father_name' },
            { label: 'Mother Name', key: 'mother_name' },
            { label: 'Religion', key: 'religion' },
            { label: 'Father Occupation', key: 'father_occupation' },
            { label: 'Phone Number', key: 'phone_number' },
            { label: 'Residence', key: 'residence', textarea: true },
            { label: 'Class Admitted', key: 'class_to_which_admitted' },
            { label: 'Tuition Fees', key: 'tuition_fees' },
            { label: 'Class Withdrawn', key: 'class_from_which_withdrawn' },
            { label: 'Date Withdrawal', key: 'date_of_withdrawal' },
            { label: 'Remarks', key: 'remarks' },
        ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Edit Admission Record</SheetTitle>
                    <SheetDescription>
                        Make changes to the student record here. Click save when you&apos;re done.
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-4 pb-20">
                    {fields.map((f) => {
                        let value = '';
                        if (f.nested && f.key === 'date_of_birth') {
                            value = formData.date_of_birth?.[f.nested] || '';
                        } else {
                            value = (formData[f.key] as string) || '';
                        }

                        return (
                            <div key={`${f.key}-${f.nested || ''}`} className="grid grid-cols-4 items-center gap-4 text-left">
                                <label className="text-right text-sm font-medium text-gray-500 col-span-1">
                                    {f.label}
                                </label>
                                <div className="col-span-3">
                                    {f.textarea ? (
                                        <textarea
                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 border-gray-300"
                                            value={value}
                                            onChange={(e) => handleChange(f.key, e.target.value, f.nested)}
                                        />
                                    ) : (
                                        <Input
                                            value={value}
                                            onChange={(e) => handleChange(f.key, e.target.value, f.nested)}
                                            className="border-gray-300"
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <SheetFooter className="absolute sticky bottom-0 left-0 right-0 bg-white p-6 border-t border-gray-100 flex-row justify-between items-center sm:justify-between">
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:bg-red-100 hover:text-red-900 h-10 py-2 px-4 text-red-600"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Record
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-indigo-600 text-white hover:bg-indigo-700 h-10 py-2 px-8"
                    >
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
