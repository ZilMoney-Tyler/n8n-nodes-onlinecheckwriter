import { INodeProperties } from 'n8n-workflow';

export const checkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['check'],
			},
		},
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
				description: 'Get check details',
				action: 'Get a check',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List checks',
				action: 'List checks',
			},
			{
				name: 'Void',
				value: 'void',
				description: 'Void a check',
				action: 'Void a check',
			},
		],
		default: 'create',
	},
];

export const checkFields: INodeProperties[] = [
	// Create Check Fields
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
		description: 'The name of the person or entity receiving the check',
		placeholder: 'e.g., John Smith or ABC Company',
	},
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: 0,
		typeOptions: {
			numberPrecision: 2,
			minValue: 0.01,
		},
		description: 'The check amount in dollars (e.g., 100.50 for $100.50)',
		placeholder: '100.50',
	},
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
		description: 'The ID of your bank account to draw the check from',
		placeholder: 'bank_acc_123456',
	},
	{
		displayName: 'Memo',
		name: 'memo',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: '',
		description: 'Optional memo line for the check (appears on the memo line)',
		placeholder: 'Invoice #12345 - Monthly payment',
	},
	{
		displayName: 'Check Number',
		name: 'checkNumber',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: '',
		description: 'Specific check number (leave empty to auto-generate)',
		placeholder: '1001',
	},
	{
		displayName: 'Check Date',
		name: 'date',
		type: 'dateTime',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: '',
		description: 'The date for the check (defaults to today if not specified)',
	},

	// Payee Address Fields
	{
		displayName: 'Payee Address',
		name: 'payeeAddress',
		type: 'fixedCollection',
		placeholder: 'Add Address',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: {},
		description: 'Optional address for the payee',
		options: [
			{
				name: 'addressFields',
				displayName: 'Address',
				values: [
					{
						displayName: 'Address Line 1',
						name: 'line1',
						type: 'string',
						default: '',
						description: 'Street address',
						placeholder: '123 Main Street',
					},
					{
						displayName: 'Address Line 2',
						name: 'line2',
						type: 'string',
						default: '',
						description: 'Apartment, suite, unit, building, floor, etc.',
						placeholder: 'Apt 4B',
					},
					{
						displayName: 'City',
						name: 'city',
						type: 'string',
						default: '',
						description: 'City name',
						placeholder: 'New York',
					},
					{
						displayName: 'State',
						name: 'state',
						type: 'string',
						default: '',
						description: 'State abbreviation (2 letters)',
						placeholder: 'NY',
					},
					{
						displayName: 'ZIP Code',
						name: 'zip',
						type: 'string',
						default: '',
						description: 'ZIP or postal code',
						placeholder: '10001',
					},
				],
			},
		],
	},

	// Get Check Fields
	{
		displayName: 'Check ID',
		name: 'checkId',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['get', 'void'],
			},
		},
		default: '',
		description: 'The unique identifier for the check',
		placeholder: 'chk_123456789',
	},

	// List Checks Fields
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		default: 50,
		typeOptions: {
			minValue: 1,
			maxValue: 200,
		},
		description: 'Maximum number of checks to return (1-200)',
	},
	{
		displayName: 'Offset',
		name: 'offset',
		type: 'number',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		default: 0,
		typeOptions: {
			minValue: 0,
		},
		description: 'Number of checks to skip (for pagination)',
	},
	{
		displayName: 'Status Filter',
		name: 'status',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		options: [
			{
				name: 'All',
				value: '',
				description: 'All checks',
			},
			{
				name: 'Draft',
				value: 'draft',
				description: 'Draft checks (not yet sent)',
			},
			{
				name: 'Pending',
				value: 'pending',
				description: 'Checks waiting to be processed',
			},
			{
				name: 'Processed',
				value: 'processed',
				description: 'Checks that have been sent',
			},
			{
				name: 'Delivered',
				value: 'delivered',
				description: 'Checks that have been delivered',
			},
			{
				name: 'Cashed',
				value: 'cashed',
				description: 'Checks that have been cashed',
			},
			{
				name: 'Voided',
				value: 'voided',
				description: 'Checks that have been voided',
			},
			{
				name: 'Failed',
				value: 'failed',
				description: 'Checks that failed to process',
			},
		],
		default: '',
		description: 'Filter checks by status',
	},
	{
		displayName: 'Date Range',
		name: 'dateRange',
		type: 'fixedCollection',
		placeholder: 'Add Date Range',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		default: {},
		description: 'Optional date range filter',
		options: [
			{
				name: 'range',
				displayName: 'Date Range',
				values: [
					{
						displayName: 'Start Date',
						name: 'startDate',
						type: 'dateTime',
						default: '',
						description: 'Filter checks created on or after this date',
					},
					{
						displayName: 'End Date',
						name: 'endDate',
						type: 'dateTime',
						default: '',
						description: 'Filter checks created on or before this date',
					},
				],
			},
		],
	},

	// Void Check Fields
	{
		displayName: 'Void Reason',
		name: 'voidReason',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['void'],
			},
		},
		options: [
			{
				name: 'Duplicate',
				value: 'duplicate',
				description: 'Check is a duplicate',
			},
			{
				name: 'Error in Amount',
				value: 'amount_error',
				description: 'Incorrect amount on check',
			},
			{
				name: 'Error in Payee',
				value: 'payee_error',
				description: 'Incorrect payee information',
			},
			{
				name: 'Payment Cancelled',
				value: 'cancelled',
				description: 'Payment was cancelled',
			},
			{
				name: 'Lost Check',
				value: 'lost',
				description: 'Check was lost',
			},
			{
				name: 'Other',
				value: 'other',
				description: 'Other reason',
			},
		],
		default: 'other',
		description: 'Reason for voiding the check',
	},
	{
		displayName: 'Custom Void Reason',
		name: 'customVoidReason',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['void'],
				voidReason: ['other'],
			},
		},
		default: '',
		description: 'Custom reason for voiding the check',
		placeholder: 'Explain the reason for voiding this check',
	},

	// Additional Options for Create
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['create'],
			},
		},
		default: {},
		options: [
			{
				displayName: 'Reference Number',
				name: 'referenceNumber',
				type: 'string',
				default: '',
				description: 'Internal reference number for tracking',
				placeholder: 'INV-2024-001',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				description: 'Internal description (not printed on check)',
				placeholder: 'Monthly rent payment',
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
				description: 'Email address to notify when check is processed',
				placeholder: 'accounting@company.com',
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

	// Additional Options for List
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		displayOptions: {
			show: {
				resource: ['check'],
				operation: ['list'],
			},
		},
		default: {},
		options: [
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
				placeholder: 'bank_acc_123456',
			},
		],
	},
];