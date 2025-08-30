import { INodeProperties } from 'n8n-workflow';

// Shared display options helper
const checkResourceOption = {
	show: {
		resource: ['check'],
	},
};

export const checkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: checkResourceOption,
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new check',
				action: 'Create a check',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a check by ID',
				action: 'Get a check',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all checks',
				action: 'List checks',
			},
			{
				name: 'Void',
				value: 'void',
				description: 'Void an existing check',
				action: 'Void a check',
			},
			{
				name: 'Print',
				value: 'print',
				description: 'Print checks (supports bulk printing)',
				action: 'Print checks',
			},
			{
				name: 'Email',
				value: 'email',
				description: 'Send check via email',
				action: 'Email a check',
			},
			{
				name: 'Mail',
				value: 'mail',
				description: 'Mail physical check via USPS',
				action: 'Mail a check',
			},
		],
		default: 'create',
	},
];

// CREATE CHECK FIELDS
export const createCheckFields: INodeProperties[] = [
	{
		displayName: 'Bank Account ID',
		name: 'bankAccountId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: '',
		placeholder: 'e.g. bnk_1234567890',
		description: 'The bank account ID from OnlineCheckWriter dashboard',
	},
	{
		displayName: 'Payee Name',
		name: 'payee',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: '',
		placeholder: 'e.g. John Smith',
		description: 'Name of the person or business receiving the check',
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
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: 0.00,
		placeholder: '100.00',
		description: 'Check amount in USD (handles decimals properly)',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Memo',
				name: 'memo',
				type: 'string',
				default: '',
				placeholder: 'e.g. Invoice #12345',
				description: 'Memo line that appears on the check',
			},
			{
				displayName: 'Check Number',
				name: 'checkNumber',
				type: 'string',
				default: '',
				placeholder: 'e.g. 1001',
				description: 'Custom check number (auto-generated if not provided)',
			},
			{
				displayName: 'Date',
				name: 'date',
				type: 'dateTime',
				default: '',
				description: 'Check date (defaults to today if not specified)',
			},
			{
				displayName: 'Address Line 1',
				name: 'addressLine1',
				type: 'string',
				default: '',
				placeholder: 'e.g. 123 Main Street',
				description: 'Payee address line 1',
			},
			{
				displayName: 'Address Line 2',
				name: 'addressLine2',
				type: 'string',
				default: '',
				placeholder: 'e.g. Suite 100',
				description: 'Payee address line 2 (optional)',
			},
			{
				displayName: 'City',
				name: 'city',
				type: 'string',
				default: '',
				placeholder: 'e.g. San Francisco',
				description: 'Payee city',
			},
			{
				displayName: 'State',
				name: 'state',
				type: 'string',
				default: '',
				placeholder: 'e.g. CA',
				description: 'Payee state (2-letter code)',
			},
			{
				displayName: 'ZIP Code',
				name: 'zip',
				type: 'string',
				default: '',
				placeholder: 'e.g. 94105',
				description: 'Payee ZIP code',
			},
			{
				displayName: 'Reference Number',
				name: 'referenceNumber',
				type: 'string',
				default: '',
				placeholder: 'INV-2024-001',
				description: 'Internal reference number for tracking',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				placeholder: 'Monthly rent payment',
				description: 'Internal description (not printed on check)',
			},
			{
				displayName: 'Delivery Method',
				name: 'deliveryMethod',
				type: 'options',
				options: [
					{
						name: 'Print Only',
						value: 'print',
						description: 'Print the check for manual delivery',
					},
					{
						name: 'Mail',
						value: 'mail',
						description: 'Print and mail the check',
					},
					{
						name: 'Electronic',
						value: 'electronic',
						description: 'Send electronically if supported by payee',
					},
				],
				default: 'print',
				description: 'How the check should be delivered',
			},
			{
				displayName: 'Priority',
				name: 'priority',
				type: 'options',
				options: [
					{
						name: 'Standard',
						value: 'standard',
						description: 'Standard processing (3-5 business days)',
					},
					{
						name: 'Rush',
						value: 'rush',
						description: 'Rush processing (1-2 business days)',
					},
					{
						name: 'Overnight',
						value: 'overnight',
						description: 'Overnight delivery',
					},
				],
				default: 'standard',
				description: 'Processing and delivery priority',
			},
			{
				displayName: 'Email Notification',
				name: 'emailNotification',
				type: 'string',
				default: '',
				placeholder: 'accounting@company.com',
				description: 'Email address to notify when check is processed',
			},
			{
				displayName: 'Print in Color',
				name: 'printInColor',
				type: 'boolean',
				default: false,
				description: 'Whether to print the check in color',
			},
		],
	},
];

// GET CHECK FIELDS
export const getCheckFields: INodeProperties[] = [
	{
		displayName: 'Check ID',
		name: 'checkId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['get'],
			},
		},
		default: '',
		placeholder: 'e.g. chk_1234567890',
		description: 'The unique ID of the check to retrieve',
	},
];

// LIST CHECKS FIELDS
export const listChecksFields: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
			maxValue: 100,
		},
		default: 50,
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Processed', value: 'processed' },
					{ name: 'Printed', value: 'printed' },
					{ name: 'Mailed', value: 'mailed' },
					{ name: 'Delivered', value: 'delivered' },
					{ name: 'Cashed', value: 'cashed' },
					{ name: 'Voided', value: 'voided' },
					{ name: 'Cancelled', value: 'cancelled' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Returned', value: 'returned' },
				],
				default: 'all',
				description: 'Filter checks by status',
			},
			{
				displayName: 'Start Date',
				name: 'startDate',
				type: 'dateTime',
				default: '',
				description: 'Return checks created after this date',
			},
			{
				displayName: 'End Date',
				name: 'endDate',
				type: 'dateTime',
				default: '',
				description: 'Return checks created before this date',
			},
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				typeOptions: {
					minValue: 0,
				},
				default: 0,
				description: 'Number of checks to skip (for pagination)',
			},
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{
						name: 'Date Created',
						value: 'created_at',
						description: 'Sort by creation date',
					},
					{
						name: 'Check Date',
						value: 'check_date',
						description: 'Sort by check date',
					},
					{
						name: 'Amount',
						value: 'amount',
						description: 'Sort by check amount',
					},
					{
						name: 'Payee Name',
						value: 'payee',
						description: 'Sort by payee name',
					},
					{
						name: 'Status',
						value: 'status',
						description: 'Sort by check status',
					},
				],
				default: 'created_at',
				description: 'Field to sort results by',
			},
			{
				displayName: 'Sort Order',
				name: 'sortOrder',
				type: 'options',
				options: [
					{
						name: 'Descending',
						value: 'desc',
						description: 'Newest first',
					},
					{
						name: 'Ascending',
						value: 'asc',
						description: 'Oldest first',
					},
				],
				default: 'desc',
				description: 'Sort order',
			},
			{
				displayName: 'Include Voided',
				name: 'includeVoided',
				type: 'boolean',
				default: false,
				description: 'Whether to include voided checks in the results',
			},
			{
				displayName: 'Bank Account Filter',
				name: 'bankAccountId',
				type: 'string',
				default: '',
				description: 'Filter checks by specific bank account ID',
				placeholder: 'bnk_1234567890',
			},
		],
	},
];

// VOID CHECK FIELDS
export const voidCheckFields: INodeProperties[] = [
	{
		displayName: 'Check ID',
		name: 'checkId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['void'],
			},
		},
		default: '',
		placeholder: 'e.g. chk_1234567890',
		description: 'The ID of the check to void',
	},
	{
		displayName: 'Void Reason',
		name: 'voidReason',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['void'],
			},
		},
		default: '',
		placeholder: 'e.g. Duplicate payment',
		description: 'Optional reason for voiding the check',
	},
];

// PRINT CHECK FIELDS
export const printCheckFields: INodeProperties[] = [
	{
		displayName: 'Check IDs',
		name: 'checkIds',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['print'],
			},
		},
		default: '',
		placeholder: 'e.g. chk_123,chk_456 (comma-separated for bulk)',
		description: 'Single check ID or comma-separated list for bulk printing',
	},
	{
		displayName: 'Paper Type',
		name: 'paperType',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['print'],
			},
		},
		options: [
			{
				name: 'Blank Check Stock',
				value: 'blank',
				description: 'For pre-printed check paper',
			},
			{
				name: 'White Paper',
				value: 'white',
				description: 'For regular white paper (check printed entirely)',
			},
		],
		default: 'blank',
		description: 'Type of paper the check will be printed on',
	},
	{
		displayName: 'Print Options',
		name: 'printOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['print'],
			},
		},
		options: [
			{
				displayName: 'Duplex Printing',
				name: 'duplex',
				type: 'boolean',
				default: false,
				description: 'Whether to print on both sides of paper',
			},
			{
				displayName: 'Color Printing',
				name: 'color',
				type: 'boolean',
				default: false,
				description: 'Whether to print in color',
			},
			{
				displayName: 'Print Quality',
				name: 'quality',
				type: 'options',
				options: [
					{ name: 'Draft', value: 'draft' },
					{ name: 'Standard', value: 'standard' },
					{ name: 'High', value: 'high' },
				],
				default: 'standard',
				description: 'Print quality setting',
			},
		],
	},
];

// EMAIL CHECK FIELDS
export const emailCheckFields: INodeProperties[] = [
	{
		displayName: 'Check ID',
		name: 'checkId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['email'],
			},
		},
		default: '',
		placeholder: 'e.g. chk_1234567890',
		description: 'The ID of the check to email',
	},
	{
		displayName: 'Recipient Email',
		name: 'recipientEmail',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['email'],
			},
		},
		default: '',
		placeholder: 'payee@example.com',
		description: 'Email address to send the check to',
		typeOptions: {
			validation: [
				{
					type: 'regex',
					properties: {
						regex: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
						errorMessage: 'Please enter a valid email address',
					},
				},
			],
		},
	},
	{
		displayName: 'Email Options',
		name: 'emailOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['email'],
			},
		},
		options: [
			{
				displayName: 'Subject',
				name: 'subject',
				type: 'string',
				default: 'Your check is ready',
				description: 'Email subject line',
			},
			{
				displayName: 'Message',
				name: 'message',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				placeholder: 'Please find your check attached to this email.',
				description: 'Custom message to include in the email',
			},
			{
				displayName: 'Send Copy to Self',
				name: 'sendCopy',
				type: 'boolean',
				default: false,
				description: 'Whether to send a copy of the email to yourself',
			},
			{
				displayName: 'Priority',
				name: 'priority',
				type: 'options',
				options: [
					{ name: 'Normal', value: 'normal' },
					{ name: 'High', value: 'high' },
					{ name: 'Low', value: 'low' },
				],
				default: 'normal',
				description: 'Email priority level',
			},
		],
	},
];

// MAIL CHECK FIELDS
export const mailCheckFields: INodeProperties[] = [
	{
		displayName: 'Check ID',
		name: 'checkId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['mail'],
			},
		},
		default: '',
		placeholder: 'e.g. chk_1234567890',
		description: 'The ID of the check to mail via USPS',
	},
	{
		displayName: 'Mail Type',
		name: 'mailType',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['mail'],
			},
		},
		options: [
			{
				name: 'First Class',
				value: 'first_class',
				description: 'Standard mail (3-5 business days) - $0.73',
			},
			{
				name: 'First Class with Tracking',
				value: 'first_class_tracking',
				description: 'Standard mail with USPS tracking - $1.25',
			},
			{
				name: 'Priority Mail',
				value: 'priority',
				description: 'Expedited delivery (1-3 business days) - $8.95',
			},
			{
				name: 'Express Mail',
				value: 'express',
				description: 'Overnight delivery - $28.95',
			},
		],
		default: 'first_class',
		description: 'USPS mail service type',
	},
	{
		displayName: 'Mail Options',
		name: 'mailOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['mail'],
			},
		},
		options: [
			{
				displayName: 'Return Receipt',
				name: 'returnReceipt',
				type: 'boolean',
				default: false,
				description: 'Request return receipt (additional fee)',
			},
			{
				displayName: 'Certified Mail',
				name: 'certified',
				type: 'boolean',
				default: false,
				description: 'Send as certified mail (additional fee)',
			},
			{
				displayName: 'Signature Required',
				name: 'signatureRequired',
				type: 'boolean',
				default: false,
				description: 'Require signature upon delivery (additional fee)',
			},
			{
				displayName: 'Special Instructions',
				name: 'instructions',
				type: 'string',
				default: '',
				placeholder: 'Leave at door, Ring bell, etc.',
				description: 'Special delivery instructions',
			},
		],
	},
];

// Export all fields
export const checkFields = [
	...checkOperations,
	...createCheckFields,
	...getCheckFields,
	...listChecksFields,
	...voidCheckFields,
	...printCheckFields,
	...emailCheckFields,
	...mailCheckFields,
];