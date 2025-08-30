import { INodeProperties } from 'n8n-workflow';

const documentResourceOption = {
    show: {
        resource: ['document'],
    },
};

export const documentOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: documentResourceOption,
        options: [
            {
                name: 'Mail Document',
                value: 'mailDocument',
                description: 'Send a PDF document via USPS mail',
                action: 'Mail a document',
            },
            {
                name: 'Save Payment Form',
                value: 'paymentForm',
                description: 'Save payment details from a custom form',
                action: 'Save payment form',
            },
        ],
        default: 'mailDocument',
    },
];

// MAIL DOCUMENT FIELDS
export const mailDocumentFields: INodeProperties[] = [
    {
        displayName: 'Document Source',
        name: 'documentSource',
        type: 'options',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
            },
        },
        options: [
            {
                name: 'URL',
                value: 'url',
                description: 'PDF document from URL',
            },
            {
                name: 'Binary Data',
                value: 'binary',
                description: 'PDF from previous node',
            },
        ],
        default: 'url',
    },
    {
        displayName: 'Document URL',
        name: 'documentUrl',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
                documentSource: ['url'],
            },
        },
        default: '',
        placeholder: 'https://example.com/document.pdf',
        description: 'URL of the PDF document to mail',
    },
    {
        displayName: 'Binary Property',
        name: 'binaryProperty',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
                documentSource: ['binary'],
            },
        },
        default: 'data',
        description: 'Name of the binary property containing the PDF',
    },
    {
        displayName: 'Recipient Name',
        name: 'recipientName',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
            },
        },
        default: '',
        placeholder: 'John Smith',
        description: 'Name of the document recipient',
    },
    {
        displayName: 'Recipient Address',
        name: 'recipientAddress',
        type: 'fixedCollection',
        required: true,
        typeOptions: {
            multipleValues: false,
        },
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
            },
        },
        default: {},
        options: [
            {
                name: 'address',
                displayName: 'Address',
                values: [
                    {
                        displayName: 'Line 1',
                        name: 'line1',
                        type: 'string',
                        default: '',
                        placeholder: '123 Main Street',
                        required: true,
                    },
                    {
                        displayName: 'Line 2',
                        name: 'line2',
                        type: 'string',
                        default: '',
                        placeholder: 'Suite 100',
                    },
                    {
                        displayName: 'City',
                        name: 'city',
                        type: 'string',
                        default: '',
                        placeholder: 'San Francisco',
                        required: true,
                    },
                    {
                        displayName: 'State',
                        name: 'state',
                        type: 'string',
                        default: '',
                        placeholder: 'CA',
                        required: true,
                    },
                    {
                        displayName: 'ZIP Code',
                        name: 'zip',
                        type: 'string',
                        default: '',
                        placeholder: '94105',
                        required: true,
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Mail Options',
        name: 'mailOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['mailDocument'],
            },
        },
        options: [
            {
                displayName: 'Mail Type',
                name: 'mailType',
                type: 'options',
                options: [
                    {
                        name: 'First Class',
                        value: 'first_class',
                        description: 'Standard mail (3-5 business days) - $0.60',
                    },
                    {
                        name: 'Priority Mail',
                        value: 'priority',
                        description: 'Expedited (1-3 business days) - $7.95',
                    },
                    {
                        name: 'Express Mail',
                        value: 'express',
                        description: 'Overnight delivery - $28.95',
                    },
                ],
                default: 'first_class',
            },
            {
                displayName: 'Color Printing',
                name: 'color',
                type: 'boolean',
                default: false,
                description: 'Print in color (adds $0.10 per page)',
            },
            {
                displayName: 'Double-Sided',
                name: 'duplex',
                type: 'boolean',
                default: false,
                description: 'Print on both sides of paper',
            },
            {
                displayName: 'Include Return Envelope',
                name: 'returnEnvelope',
                type: 'boolean',
                default: false,
                description: 'Include a return envelope (adds $0.50)',
            },
        ],
    },
];

// PAYMENT FORM FIELDS
export const paymentFormFields: INodeProperties[] = [
    {
        displayName: 'Form ID',
        name: 'formId',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        default: '',
        placeholder: 'form_abc123',
        description: 'ID of your customized payment form',
    },
    {
        displayName: 'Payer Name',
        name: 'payerName',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        default: '',
        placeholder: 'John Smith',
        description: 'Name of the person making the payment',
    },
    {
        displayName: 'Payer Email',
        name: 'payerEmail',
        type: 'string',
        required: true,
        typeOptions: {
            email: true,
        },
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        default: '',
        placeholder: 'payer@example.com',
        description: 'Email address of the payer',
    },
    {
        displayName: 'Amount',
        name: 'amount',
        type: 'number',
        required: true,
        typeOptions: {
            numberPrecision: 2,
            minValue: 0.01,
            numberStepSize: 0.01,
        },
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        default: 0.00,
        description: 'Payment amount in USD',
    },
    {
        displayName: 'Payment Method',
        name: 'paymentMethod',
        type: 'options',
        required: true,
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        options: [
            {
                name: 'Credit Card',
                value: 'credit_card',
            },
            {
                name: 'ACH Transfer',
                value: 'ach',
            },
            {
                name: 'Check',
                value: 'check',
            },
        ],
        default: 'credit_card',
        description: 'Method of payment used',
    },
    {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
            show: {
                resource: ['document'],
                operation: ['paymentForm'],
            },
        },
        options: [
            {
                displayName: 'Reference Number',
                name: 'referenceNumber',
                type: 'string',
                default: '',
                placeholder: 'INV-2024-001',
                description: 'Invoice or reference number',
            },
            {
                displayName: 'Description',
                name: 'description',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                description: 'Payment description or notes',
            },
            {
                displayName: 'Custom Fields (JSON)',
                name: 'customFields',
                type: 'json',
                default: '{}',
                description: 'Additional custom form fields as JSON',
            },
        ],
    },
];

export const documentFields = [
    ...documentOperations,
    ...mailDocumentFields,
    ...paymentFormFields,
];