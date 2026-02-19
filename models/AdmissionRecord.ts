import { Models } from 'appwrite';

export interface IAdmissionRecord extends Models.Document {
    date_of_admission: string;
    serial_number: string;
    student_name: string;
    date_of_birth: {
        figures: string;
        words: string;
    };
    father_name: string;
    mother_name: string;
    religion: string;
    father_occupation: string;
    phone_number: string;
    residence: string;
    class_to_which_admitted: string;
    tuition_fees: string;
    class_from_which_withdrawn: string;
    date_of_withdrawal: string;
    remarks: string;
    user_id: string;
}

