import { Client, Databases, ID, Query, Models, Account, Permission, Role } from 'appwrite';
import { IAdmissionRecord } from '@/models/AdmissionRecord';

const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);
// .setKey() is not available/needed in client SDK. Relies on permissions.

const databases = new Databases(client);
const account = new Account(client);

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ID_STUDENTS!;


// Helper to map flattened Appwrite doc to nested structure
interface AppwriteDocument extends Models.Document {
    date_of_birth_figures?: string;
    date_of_birth_words?: string;
    [key: string]: unknown; // Allow other properties
}

const mapDocumentToRecord = (doc: Models.Document): IAdmissionRecord => {
    const appwriteDoc = doc as AppwriteDocument;
    const { date_of_birth_figures, date_of_birth_words, ...rest } = appwriteDoc;
    return {
        ...rest,
        date_of_birth: {
            figures: date_of_birth_figures || '',
            words: date_of_birth_words || '',
        },
    } as unknown as IAdmissionRecord;
};

// Service Functions

export const getRecords = async (page: number = 1, limit: number = 10, search: string = '') => {
    const offset = (page - 1) * limit;
    const queries = [
        Query.limit(limit),
        Query.offset(offset),
        Query.orderDesc('$createdAt'),
    ];

    if (search) {
        queries.push(
            Query.or([
                Query.search('student_name', search),
                Query.search('serial_number', search),
                Query.search('father_name', search),
                Query.search('date_of_birth_figures', search),
            ])
        );
    }

    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, queries);

    return {
        records: result.documents.map(mapDocumentToRecord),
        total: result.total,
    };
};

export const createRecord = async (data: Partial<IAdmissionRecord>, userId: string) => {
    const { date_of_birth, ...rest } = data;
    const dataToSave = {
        ...rest,
        date_of_birth_figures: date_of_birth?.figures || '',
        date_of_birth_words: date_of_birth?.words || '',
        user_id: userId,
    };

    // Set permissions: owner can Read, Update, and Delete
    const permissions = [
        Permission.read(Role.user(userId)),
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId)),
    ];

    return await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), dataToSave, permissions);
};

export const updateRecord = async (id: string, data: Partial<IAdmissionRecord>) => {
    const { date_of_birth, ...rest } = data;
    const dataToUpdate = {
        ...rest,
        date_of_birth_figures: date_of_birth?.figures || '',
        date_of_birth_words: date_of_birth?.words || '',
    };
    const updated = await databases.updateDocument(DATABASE_ID, COLLECTION_ID, id, dataToUpdate);
    return mapDocumentToRecord(updated);
};

export const deleteRecord = async (id: string) => {
    return await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
};

export const getAllRecordsForExport = async () => {
    const records = [];
    const limit = 100;
    let offset = 0;
    let total = 0;

    do {
        const queries = [
            Query.limit(limit),
            Query.offset(offset),
            Query.orderAsc('serial_number'),
        ];
        const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, queries);
        records.push(...result.documents.map(mapDocumentToRecord));
        total = result.total;
        offset += limit;
    } while (offset < total);

    return records;
};

// Auth Functions

export const signUp = async (email: string, pass: string, name: string) => {
    try {
        await account.create(ID.unique(), email, pass, name);
        // Automatically sign in after sign up
        return await signIn(email, pass);
    } catch (error) {
        throw error;
    }
};

export const signIn = async (email: string, pass: string) => {
    try {
        return await account.createEmailPasswordSession(email, pass);
    } catch (error) {
        throw error;
    }
};

export const signOut = async () => {
    try {
        return await account.deleteSession('current');
    } catch (error) {
        throw error;
    }
};

export const getCurrentUser = async () => {
    try {
        return await account.get();
    } catch {
        return null; // Silent fail if not logged in
    }
};

export { client, databases, account, ID, Query };
