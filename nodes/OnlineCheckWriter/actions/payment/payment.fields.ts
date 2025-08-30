import { INodeProperties } from 'n8n-workflow';

const paymentResourceOption = {
	show: {
		resource: ['payment'],
	},
};

export const paymentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: paymentResourceOption,
		options: [
			{
				name: 'Create Virtual Card',
				value: 'virtualCard',
				description: 'Create and issue virtual cards instantly',
				action: 'Create a virtual card',
			},
			{
				name: 'Wire Transfer',
				value: 'wireTransfer',
				description: 'Send a wire transfer',
				action: 'Send a wire transfer',
			},
			{
				name: 'Credit Card Payment',
				value: 'creditCard',
				description: 'Accept payment via credit card',
				action: 'Process credit card payment',
			},
		],
		default: 'virtualCard',
	},
];

// VIRTUAL CARD FIELDS
export const virtualCardFields: INodeProperties[] = [
	{
		displayName: 'Card Type',
		name: 'cardType',
		type: 'options',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['virtualCard'],
			},
		},
		options: [
			{
				name: 'Single Use',
				value: 'single',
				description: 'Card can only be used once ($1.00 fee)',
			},
			{
				name: 'Multi Use',
				value: 'multi',
				description: 'Card can be used multiple times up to limit ($2.00 fee)',
			},
		],
		default: 'single',
		description: 'Whether the virtual card is single-use or reusable',
	},
	{
		displayName: 'Amount/Limit',
		name: 'amount',
		type: 'number',
		required: true,
		typeOptions: {
			numberPrecision: 2,
			minValue: 1.00,
			numberStepSize: 0.01,
		},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['virtualCard'],
			},
		},
		default: 100.00,
		placeholder: '100.00',
		description: 'Maximum amount that can be charged to this card in USD',
	},
	{
		displayName: 'Cardholder Name',
		name: 'cardholderName',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['virtualCard'],
			},
		},
		default: '',
		placeholder: 'e.g. John Smith',
		description: 'Name to appear on the virtual card',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['virtualCard'],
			},
		},
		options: [
			{
				displayName: 'Expiry Date',
				name: 'expiryDate',
				type: 'dateTime',
				default: '',
				description: 'Custom expiration date for the card (defaults to 30 days)',
			},
			{
				displayName: 'Merchant Category',
				name: 'merchantCategory',
				type: 'options',
				options: [
					{ name: 'All Categories', value: 'all' },
					{ name: 'Airlines', value: 'airlines' },
					{ name: 'Car Rental', value: 'car_rental' },
					{ name: 'Gas Stations', value: 'gas' },
					{ name: 'Grocery Stores', value: 'grocery' },
					{ name: 'Hotels', value: 'hotels' },
					{ name: 'Online Services', value: 'online' },
					{ name: 'Restaurants', value: 'restaurants' },
					{ name: 'Retail', value: 'retail' },
					{ name: 'Travel', value: 'travel' },
				],
				default: 'all',
				description: 'Restrict card usage to specific merchant categories',
			},
			{
				displayName: 'Notes',
				name: 'notes',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				placeholder: 'e.g. For vendor ABC monthly subscription',
				description: 'Internal notes about this virtual card',
			},
			{
				displayName: 'Daily Limit',
				name: 'dailyLimit',
				type: 'number',
				typeOptions: {
					numberPrecision: 2,
					minValue: 0.01,
				},
				default: 0,
				description: 'Daily spending limit (0 = no limit)',
			},
			{
				displayName: 'Monthly Limit',
				name: 'monthlyLimit',
				type: 'number',
				typeOptions: {
					numberPrecision: 2,
					minValue: 0.01,
				},
				default: 0,
				description: 'Monthly spending limit (0 = no limit)',
			},
			{
				displayName: 'Transaction Limit',
				name: 'transactionLimit',
				type: 'number',
				typeOptions: {
					numberPrecision: 2,
					minValue: 0.01,
				},
				default: 0,
				description: 'Maximum per-transaction amount (0 = no limit)',
			},
		],
	},
];

// WIRE TRANSFER FIELDS
export const wireTransferFields: INodeProperties[] = [
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		typeOptions: {
			numberPrecision: 2,
			minValue: 100.00,
			numberStepSize: 0.01,
		},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		default: 100.00,
		placeholder: '1000.00',
		description: 'Wire transfer amount in USD (minimum $100)',
	},
	{
		displayName: 'Recipient Name',
		name: 'recipientName',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		default: '',
		placeholder: 'e.g. ABC Corporation',
		description: 'Full legal name of the wire transfer recipient',
	},
	{
		displayName: 'Recipient Account Number',
		name: 'recipientAccountNumber',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		default: '',
		placeholder: 'e.g. 123456789',
		description: 'Recipient bank account number',
	},
	{
		displayName: 'Recipient Routing Number',
		name: 'recipientRoutingNumber',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		default: '',
		placeholder: 'e.g. 021000021',
		description: 'Recipient bank routing number (9 digits)',
		typeOptions: {
			validation: [
				{
					type: 'regex',
					properties: {
						regex: '^[0-9]{9}$',
						errorMessage: 'Routing number must be exactly 9 digits',
					},
				},
			],
		},
	},
	{
		displayName: 'Recipient Bank Name',
		name: 'recipientBankName',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		default: '',
		placeholder: 'e.g. Chase Bank',
		description: 'Full name of recipient\'s bank',
	},
	{
		displayName: 'Wire Transfer Details',
		name: 'wireDetails',
		type: 'collection',
		placeholder: 'Add Detail',
		default: {},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['wireTransfer'],
			},
		},
		options: [
			{
				displayName: 'Bank Address',
				name: 'bankAddress',
				type: 'string',
				default: '',
				placeholder: '123 Bank St, New York, NY 10001',
				description: 'Recipient bank address',
			},
			{
				displayName: 'Purpose',
				name: 'purpose',
				type: 'string',
				default: '',
				placeholder: 'e.g. Invoice payment, Business services',
				description: 'Purpose of the wire transfer (required for compliance)',
			},
			{
				displayName: 'Reference Number',
				name: 'reference',
				type: 'string',
				default: '',
				placeholder: 'e.g. INV-2024-001',
				description: 'Your reference number for tracking this transfer',
			},
			{
				displayName: 'Wire Type',
				name: 'wireType',
				type: 'options',
				options: [
					{ 
						name: 'Domestic Wire', 
						value: 'domestic',
						description: 'US bank to US bank ($25 fee)'
					},
					{ 
						name: 'International Wire', 
						value: 'international',
						description: 'US to international bank ($45 fee)'
					},
				],
				default: 'domestic',
				description: 'Type of wire transfer affects fees and processing time',
			},
			{
				displayName: 'Urgent Processing',
				name: 'urgentProcessing',
				type: 'boolean',
				default: false,
				description: 'Rush processing for same-day delivery (+$15 fee)',
			},
			{
				displayName: 'Beneficiary Address',
				name: 'beneficiaryAddress',
				type: 'fixedCollection',
				default: {},
				typeOptions: {
					multipleValues: false,
				},
				placeholder: 'Add Beneficiary Address',
				options: [
					{
						name: 'address',
						displayName: 'Address',
						values: [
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
								placeholder: 'New York',
							},
							{
								displayName: 'State/Province',
								name: 'state',
								type: 'string',
								default: '',
								placeholder: 'NY',
							},
							{
								displayName: 'Country',
								name: 'country',
								type: 'string',
								default: 'US',
								placeholder: 'US',
							},
							{
								displayName: 'Postal Code',
								name: 'postalCode',
								type: 'string',
								default: '',
								placeholder: '10001',
							},
						],
					},
				],
			},
		],
	},
];

// CREDIT CARD PAYMENT FIELDS
export const creditCardFields: INodeProperties[] = [
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		typeOptions: {
			numberPrecision: 2,
			minValue: 0.50,
			numberStepSize: 0.01,
		},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: 0.00,
		placeholder: '50.00',
		description: 'Payment amount in USD (minimum $0.50)',
	},
	{
		displayName: 'Card Number',
		name: 'cardNumber',
		type: 'string',
		required: true,
		typeOptions: {
			password: true,
		},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: '',
		placeholder: '4111111111111111',
		description: 'Credit card number (no spaces or dashes)',
	},
	{
		displayName: 'CVV',
		name: 'cardCvv',
		type: 'string',
		required: true,
		typeOptions: {
			password: true,
		},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: '',
		placeholder: '123',
		description: 'Card security code (3 or 4 digits)',
	},
	{
		displayName: 'Expiry Month',
		name: 'cardExpiryMonth',
		type: 'options',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		options: [
			{ name: '01 - January', value: '01' },
			{ name: '02 - February', value: '02' },
			{ name: '03 - March', value: '03' },
			{ name: '04 - April', value: '04' },
			{ name: '05 - May', value: '05' },
			{ name: '06 - June', value: '06' },
			{ name: '07 - July', value: '07' },
			{ name: '08 - August', value: '08' },
			{ name: '09 - September', value: '09' },
			{ name: '10 - October', value: '10' },
			{ name: '11 - November', value: '11' },
			{ name: '12 - December', value: '12' },
		],
		default: '01',
		description: 'Card expiration month',
	},
	{
		displayName: 'Expiry Year',
		name: 'cardExpiryYear',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: new Date().getFullYear().toString(),
		placeholder: '2025',
		description: 'Card expiration year (4 digits)',
		typeOptions: {
			validation: [
				{
					type: 'regex',
					properties: {
						regex: '^[0-9]{4}$',
						errorMessage: 'Year must be 4 digits (e.g., 2025)',
					},
				},
			],
		},
	},
	{
		displayName: 'Cardholder Name',
		name: 'cardholderName',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: '',
		placeholder: 'e.g. John Smith',
		description: 'Name exactly as it appears on the card',
	},
	{
		displayName: 'Billing ZIP Code',
		name: 'billingZip',
		type: 'string',
		required: true,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		default: '',
		placeholder: '94105',
		description: 'Billing address ZIP code for AVS verification',
		typeOptions: {
			validation: [
				{
					type: 'regex',
					properties: {
						regex: '^[0-9]{5}(-[0-9]{4})?$',
						errorMessage: 'ZIP code must be 5 digits or 5+4 format (12345 or 12345-6789)',
					},
				},
			],
		},
	},
	{
		displayName: 'Payment Options',
		name: 'paymentOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['creditCard'],
			},
		},
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				placeholder: 'e.g. Payment for services rendered',
				description: 'Description that appears on the customer\'s statement',
			},
			{
				displayName: 'Customer Email',
				name: 'customerEmail',
				type: 'string',
				default: '',
				placeholder: 'customer@example.com',
				description: 'Customer email address for receipt and notifications',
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
				displayName: 'Send Receipt',
				name: 'sendReceipt',
				type: 'boolean',
				default: true,
				description: 'Whether to email a payment receipt to the customer',
			},
			{
				displayName: 'Save Card',
				name: 'saveCard',
				type: 'boolean',
				default: false,
				description: 'Save card details for future payments (requires customer email)',
			},
			{
				displayName: 'Customer ID',
				name: 'customerId',
				type: 'string',
				default: '',
				placeholder: 'cust_1234567890',
				description: 'Existing customer ID if saving card or using saved card',
			},
			{
				displayName: 'Statement Descriptor',
				name: 'statementDescriptor',
				type: 'string',
				default: '',
				placeholder: 'e.g. MYCOMPANY*SERVICE',
				description: 'Text that appears on customer\'s credit card statement (22 chars max)',
			},
			{
				displayName: 'Tip Amount',
				name: 'tip',
				type: 'number',
				typeOptions: {
					numberPrecision: 2,
					minValue: 0,
				},
				default: 0,
				description: 'Tip amount to add to the payment',
			},
			{
				displayName: 'Tax Amount',
				name: 'tax',
				type: 'number',
				typeOptions: {
					numberPrecision: 2,
					minValue: 0,
				},
				default: 0,
				description: 'Tax amount included in the payment',
			},
		],
	},
];

// Export all payment fields
export const paymentFields = [
	...paymentOperations,
	...virtualCardFields,
	...wireTransferFields,
	...creditCardFields,
];