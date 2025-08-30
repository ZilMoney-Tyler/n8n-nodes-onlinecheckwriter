export interface PayeeOperations {
    create: 'create';
}

export interface PayeeRequest {
    name: string;
    type: 'individual' | 'business';
    email?: string;
    phone?: string;
    address?: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        zip: string;
        country?: string;
    };
    tax_id?: string;
    company_name?: string;
}