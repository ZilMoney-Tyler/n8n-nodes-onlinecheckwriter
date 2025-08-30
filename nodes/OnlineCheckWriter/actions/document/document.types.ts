export interface DocumentOperations {
    mailDocument: 'mailDocument';
    paymentForm: 'paymentForm';
}

export interface MailDocumentRequest {
    document_url?: string;
    document_content?: string;
    recipient_name: string;
    recipient_address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        zip: string;
    };
    mail_type: 'first_class' | 'priority' | 'express';
    color: boolean;
    duplex: boolean;
    return_envelope: boolean;
}

export interface PaymentFormRequest {
    form_id: string;
    payer_name: string;
    payer_email: string;
    amount: number;
    payment_method: string;
    reference_number?: string;
    custom_fields?: Record<string, any>;
}