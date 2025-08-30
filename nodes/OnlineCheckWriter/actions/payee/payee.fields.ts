import { INodeProperties } from 'n8n-workflow';

const payeeResourceOption = {
    show: {
        resource: ['payee'],
    },
};

export const payeeOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: payeeResourceOption,
        options: [
            {
                name: 'Create',
                value: 'create',
                description: 'Create a new payee for future payments',
                action: 'Create a payee',
            },
        ],
        default: 'create',
    },
];

export const createPayeeFields: INodeProperties[] = [
    {
        displayName: 'Payee Name',
        name: 'payeeName',
        type: 'string',
        required: true,
        displayOptions: {
            show: {
                resource: ['payee'],
                operation: ['create'],
            },
        },
        default: '',
        placeholder: 'e.g. John Smith or ABC Corporation',
        description: 'Full name of the individual or business',
    },
    {
        displayName: 'Payee Type',
        name: 'payeeType',
        type: 'options',
        required: true,
        displayOptions: {
            show: {
                resource: ['payee'],
                operation: ['create'],
            },
        },
        options: [
            {
                name: 'Individual',
                value: 'individual',
                description: 'Personal payee',
            },
            {
                name: 'Business',
                value: 'business',
                description: 'Company or organization',
            },
        ],
        default: 'individual',
        description: 'Type of payee being created',
    },
    {
        displayName: 'Email',
        name: 'email',
        type: 'string',
        typeOptions: {
            email: true,
        },
        displayOptions: {
            show: {
                resource: ['payee'],
                operation: ['create'],
            },
        },
        default: '',
        placeholder: 'payee@example.com',
        description: 'Payee email address for notifications',
    },
    {
        displayName: 'Phone',
        name: 'phone',
        type: 'string',
        displayOptions: {
            show: {
                resource: ['payee'],
                operation: ['create'],
            },
        },
        default: '',
        placeholder: '+1 (555) 123-4567',
        description: 'Payee phone number',
    },
    {
        displayName: 'Additional Information',
        name: 'additionalInfo',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
            show: {
                resource: ['payee'],
                operation: ['create'],
            },
        },
        options: [
            {
                displayName: 'Company Name',
                name: 'companyName',
                type: 'string',
                default: '',
                displayOptions: {
                    show: {
                        '/payeeType': ['business'],
                    },
                },
                description: 'Legal company name for business payees',
            },
            {
                displayName: 'Tax ID / EIN',
                name: 'taxId',
                type: 'string',
                default: '',
                placeholder: 'XX-XXXXXXX',
                description: 'Tax identification number or EIN for 1099 reporting',
            },
            {
                displayName: 'Address Line 1',
                name: 'addressLine1',
                type: 'string',
                default: '',
                placeholder: '123 Main Street',
            },
            {
                displayName: 'Address Line 2',
                name: 'addressLine2',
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
            },
            {
                displayName: 'State',
                name: 'state',
                type: 'string',
                default: '',
                placeholder: 'CA',
                description: '2-letter state code',
            },
            {
                displayName: 'ZIP Code',
                name: 'zip',
                type: 'string',
                default: '',
                placeholder: '94105',
            },
            {
                displayName: 'Country',
                name: 'country',
                type: 'string',
                default: 'US',
                placeholder: 'US',
                description: '2-letter country code',
            },
            {
                displayName: 'Notes',
                name: 'notes',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                description: 'Internal notes about this payee',
            },
        ],
    },
];

export const payeeFields = [
    ...payeeOperations,
    ...createPayeeFields,
];