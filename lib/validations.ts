import { z } from 'zod';

export const dateOfBirthSchema = z.object({
    figures: z.string().optional().default(''),
    words: z.string().optional().default(''),
});

export const admissionRecordSchema = z.object({
    date_of_admission: z.string().optional().default(''),
    serial_number: z.string().optional().default(''),
    student_name: z.string().optional().default(''),
    date_of_birth: dateOfBirthSchema.optional().default({ figures: '', words: '' }),
    father_name: z.string().optional().default(''),
    mother_name: z.string().optional().default(''),
    religion: z.string().optional().default(''),
    father_occupation: z.string().optional().default(''),
    phone_number: z.string().optional().default(''),
    residence: z.string().optional().default(''),
    class_to_which_admitted: z.string().optional().default(''),
    tuition_fees: z.string().optional().default(''),
    class_from_which_withdrawn: z.string().optional().default(''),
    date_of_withdrawal: z.string().optional().default(''),
    remarks: z.string().optional().default(''),
});

// For validating an array of records
export const admissionRecordsArraySchema = z.array(admissionRecordSchema);

export type AdmissionRecordType = z.infer<typeof admissionRecordSchema>;
