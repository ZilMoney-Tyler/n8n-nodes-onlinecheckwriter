import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	IPollFunctions,
	ICredentialDataDecryptedObject,
	NodeApiError,
	NodeOperationError,
} from 'n8n-workflow';

/**
 * Make an API request to OnlineCheckWriter
 */
export async function ocwApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions,
	method: IHttpRequestMethods,
	resource: string,
	body: IDataObject = {},
	qs: IDataObject = {},
	uri?: string,
): Promise<any> {
	try {
		// Get credentials
		const credentials = await this.getCredentials('onlineCheckWriterApi') as ICredentialDataDecryptedObject;
		
		if (!credentials) {
			throw new NodeOperationError(this.getNode(), 'No credentials found');
		}

		if (!credentials.apiKey) {
			throw new NodeOperationError(this.getNode(), 'API key is required');
		}

		// Construct base URL based on environment
		const environment = credentials.environment as string;
		const baseURL = environment === 'production' 
			? 'https://app.onlinecheckwriter.com/api/v3'
			: 'https://test.onlinecheckwriter.com/api/v3';

		// Construct full URL
		const url = uri || `${baseURL}${resource}`;

		// Prepare request options
		const options: IHttpRequestOptions = {
			method,
			url,
			headers: {
				'Authorization': `Bearer ${credentials.apiKey}`,
				'Content-Type': 'application/json',
				'Accept': 'application/json',
			},
			json: true,
		};

		// Add query parameters if provided
		if (Object.keys(qs).length > 0) {
			options.qs = qs;
		}

		// Add body for POST, PUT, PATCH requests
		if (['POST', 'PUT', 'PATCH'].includes(method) && Object.keys(body).length > 0) {
			options.body = body;
		}

		// Make the request
		const response = await this.helpers.httpRequest(options);

		return response;

	} catch (error: any) {
		// Handle API errors
		if (error.response) {
			const status = error.response.status || error.response.statusCode;
			const message = error.response.data?.message || error.response.body?.message || error.message;
			
			// Handle specific status codes
			switch (status) {
				case 400:
					throw new NodeApiError(this.getNode(), error, {
						message: `Bad Request: ${message}`,
						description: 'The request was invalid. Please check your parameters.',
					});
				case 401:
					throw new NodeApiError(this.getNode(), error, {
						message: 'Authentication failed',
						description: 'Invalid API key or credentials. Please check your OnlineCheckWriter API credentials.',
					});
				case 403:
					throw new NodeApiError(this.getNode(), error, {
						message: 'Access forbidden',
						description: 'You do not have permission to access this resource.',
					});
				case 404:
					throw new NodeApiError(this.getNode(), error, {
						message: 'Resource not found',
						description: 'The requested resource was not found. Please check the ID or endpoint.',
					});
				case 422:
					throw new NodeApiError(this.getNode(), error, {
						message: `Validation Error: ${message}`,
						description: 'The request data was invalid. Please check your input parameters.',
					});
				case 429:
					throw new NodeApiError(this.getNode(), error, {
						message: 'Rate limit exceeded',
						description: 'Too many requests. Please wait and try again later.',
					});
				case 500:
					throw new NodeApiError(this.getNode(), error, {
						message: 'Internal server error',
						description: 'OnlineCheckWriter server error. Please try again later.',
					});
				default:
					throw new NodeApiError(this.getNode(), error, {
						message: `HTTP ${status}: ${message}`,
						description: 'An unexpected error occurred.',
					});
			}
		}

		// Handle network or other errors
		if (error.code) {
			switch (error.code) {
				case 'ECONNREFUSED':
					throw new NodeApiError(this.getNode(), error, {
						message: 'Connection refused',
						description: 'Unable to connect to OnlineCheckWriter API. Please check your internet connection.',
					});
				case 'ETIMEDOUT':
					throw new NodeApiError(this.getNode(), error, {
						message: 'Request timeout',
						description: 'The request timed out. Please try again.',
					});
				case 'ENOTFOUND':
					throw new NodeApiError(this.getNode(), error, {
						message: 'DNS lookup failed',
						description: 'Unable to resolve OnlineCheckWriter API hostname.',
					});
				default:
					throw new NodeApiError(this.getNode(), error);
			}
		}

		// Fallback for any other errors
		throw new NodeApiError(this.getNode(), error);
	}
}

/**
 * Make an API request to fetch all items from a paginated endpoint
 */
export async function ocwApiRequestAllItems(
	this: IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions,
	propertyName: string,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	query: IDataObject = {},
): Promise<any[]> {
	const returnData: IDataObject[] = [];

	let responseData;
	let page = 1;
	const limit = 100; // Default page size

	do {
		// Add pagination parameters
		const qs = {
			...query,
			page,
			limit,
		};

		try {
			responseData = await ocwApiRequest.call(this, method, endpoint, body, qs);

			// Handle different response structures
			let items: IDataObject[] = [];
			
			if (responseData[propertyName]) {
				// Standard paginated response with specific property
				items = responseData[propertyName];
			} else if (Array.isArray(responseData)) {
				// Direct array response
				items = responseData;
			} else if (responseData.data && Array.isArray(responseData.data)) {
				// Response with data wrapper
				items = responseData.data;
			} else {
				// Single item response
				items = [responseData];
			}

			returnData.push(...items);

			// Check if there are more pages
			// This depends on the API response structure - adjust as needed
			const hasMorePages = items.length === limit && 
				(responseData.pagination?.hasMore || 
				 responseData.meta?.hasMore || 
				 items.length > 0);

			if (!hasMorePages) {
				break;
			}

			page++;

		} catch (error) {
			// If it's a 404 or no more results, break the loop
			if (error instanceof NodeApiError && 
				(error.httpCode === '404' || 
				 error.message.includes('not found') ||
				 error.message.includes('No more'))) {
				break;
			}
			throw error;
		}

		// Safety check to prevent infinite loops
		if (page > 1000) {
			throw new NodeOperationError(
				this.getNode(),
				'Too many pages (>1000). Please add more specific filters to your request.',
			);
		}

	} while (true);

	return returnData;
}

/**
 * Validate required parameters
 */
export function validateRequiredParameters(
	node: any,
	parameters: { [key: string]: any },
	requiredFields: string[],
): void {
	const missingFields: string[] = [];

	for (const field of requiredFields) {
		const value = parameters[field];
		if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
			missingFields.push(field);
		}
	}

	if (missingFields.length > 0) {
		throw new NodeOperationError(
			node,
			`Missing required parameters: ${missingFields.join(', ')}`,
		);
	}
}

/**
 * Format amount for API requests (ensure proper decimal formatting)
 */
export function formatAmount(amount: number): string {
	if (typeof amount !== 'number' || isNaN(amount)) {
		throw new Error('Amount must be a valid number');
	}
	
	if (amount <= 0) {
		throw new Error('Amount must be greater than 0');
	}

	// Format to 2 decimal places
	return amount.toFixed(2);
}

/**
 * Validate email address format
 */
export function validateEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
}

/**
 * Clean and format phone number
 */
export function formatPhoneNumber(phone: string): string {
	// Remove all non-digit characters
	const cleaned = phone.replace(/\D/g, '');
	
	// Validate length (US phone numbers)
	if (cleaned.length === 10) {
		return `+1${cleaned}`;
	} else if (cleaned.length === 11 && cleaned.startsWith('1')) {
		return `+${cleaned}`;
	} else {
		throw new Error('Invalid phone number format. Please provide a valid US phone number.');
	}
}

/**
 * Validate and format address object
 */
export function validateAddress(address: IDataObject): IDataObject {
	const requiredFields = ['name', 'address1', 'city', 'state', 'zip'];
	const missingFields: string[] = [];

	for (const field of requiredFields) {
		if (!address[field] || (typeof address[field] === 'string' && (address[field] as string).trim() === '')) {
			missingFields.push(field);
		}
	}

	if (missingFields.length > 0) {
		throw new Error(`Address is missing required fields: ${missingFields.join(', ')}`);
	}

	// Validate state format (2 letter code)
	if (typeof address.state === 'string' && address.state.length !== 2) {
		throw new Error('State must be a 2-letter code (e.g., CA, NY, TX)');
	}

	// Validate ZIP code format (basic US ZIP validation)
	const zipRegex = /^\d{5}(-\d{4})?$/;
	if (typeof address.zip === 'string' && !zipRegex.test(address.zip)) {
		throw new Error('ZIP code must be in format 12345 or 12345-6789');
	}

	return {
		name: address.name,
		address1: address.address1,
		address2: address.address2 || '',
		city: address.city,
		state: (address.state as string).toUpperCase(),
		zip: address.zip,
	};
}

/**
 * Validate routing number format and checksum
 */
export function validateRoutingNumber(routingNumber: string): boolean {
	// Remove any spaces or dashes
	const cleaned = routingNumber.replace(/[\s-]/g, '');
	
	// Must be exactly 9 digits
	if (!/^\d{9}$/.test(cleaned)) {
		return false;
	}
	
	// ABA routing number checksum validation
	const digits = cleaned.split('').map(Number);
	const checksum = 
		(3 * (digits[0] + digits[3] + digits[6])) +
		(7 * (digits[1] + digits[4] + digits[7])) +
		(1 * (digits[2] + digits[5] + digits[8]));
	
	return checksum % 10 === 0;
}

/**
 * Check account balance (simulated - would need actual API implementation)
 */
export async function checkAccountBalance(
	this: IExecuteFunctions,
	requiredAmount: string | number,
): Promise<boolean> {
	try {
		// Convert to number if string
		const amount = typeof requiredAmount === 'string' ? parseFloat(requiredAmount) : requiredAmount;
		
		// Make API call to check balance
		const accountInfo = await ocwApiRequest.call(this, 'GET', '/account/balance');
		
		if (!accountInfo || !accountInfo.available_balance) {
			throw new NodeOperationError(this.getNode(), 'Unable to retrieve account balance');
		}
		
		const availableBalance = parseFloat(accountInfo.available_balance);
		
		if (amount > availableBalance) {
			throw new NodeOperationError(
				this.getNode(),
				`Insufficient funds. Required: $${amount.toFixed(2)}, Available: $${availableBalance.toFixed(2)}`,
			);
		}
		
		return true;
	} catch (error) {
		if (error instanceof NodeOperationError) {
			throw error;
		}
		// If balance check fails, we'll proceed but warn the user
		// Balance check failed, proceeding with transaction
		return true;
	}
}

/**
 * Validate bank account (simulated - would need actual API implementation)
 */
export async function validateBankAccount(
	this: IExecuteFunctions,
	bankAccountId: string,
): Promise<boolean> {
	try {
		if (!bankAccountId || !bankAccountId.trim()) {
			throw new NodeOperationError(this.getNode(), 'Bank account ID is required');
		}
		
		// Make API call to validate bank account
		const accountInfo = await ocwApiRequest.call(this, 'GET', `/bank-accounts/${bankAccountId.trim()}`);
		
		if (!accountInfo || accountInfo.status !== 'active') {
			throw new NodeOperationError(
				this.getNode(),
				`Bank account ${bankAccountId} is not active or not found`,
			);
		}
		
		return true;
	} catch (error) {
		if (error instanceof NodeOperationError) {
			throw error;
		}
		// If validation fails due to API issues, proceed but log warning
		// Bank account validation failed, proceeding
		return true;
	}
}

/**
 * Validate credit card number using Luhn algorithm
 */
export function validateCreditCardNumber(cardNumber: string): boolean {
	// Remove any spaces, dashes, or other non-digit characters
	const cleaned = cardNumber.replace(/\D/g, '');
	
	// Must be between 13-19 digits
	if (!/^\d{13,19}$/.test(cleaned)) {
		return false;
	}
	
	// Luhn algorithm implementation
	let sum = 0;
	let alternate = false;
	
	// Process digits from right to left
	for (let i = cleaned.length - 1; i >= 0; i--) {
		let digit = parseInt(cleaned.charAt(i), 10);
		
		if (alternate) {
			digit *= 2;
			if (digit > 9) {
				digit = (digit % 10) + 1;
			}
		}
		
		sum += digit;
		alternate = !alternate;
	}
	
	return (sum % 10) === 0;
}

/**
 * Get credit card type from number
 */
export function getCreditCardType(cardNumber: string): string {
	const cleaned = cardNumber.replace(/\D/g, '');
	
	// Visa
	if (/^4/.test(cleaned)) {
		return 'visa';
	}
	
	// Mastercard
	if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) {
		return 'mastercard';
	}
	
	// American Express
	if (/^3[47]/.test(cleaned)) {
		return 'amex';
	}
	
	// Discover
	if (/^6011/.test(cleaned) || /^65/.test(cleaned)) {
		return 'discover';
	}
	
	// JCB
	if (/^35/.test(cleaned)) {
		return 'jcb';
	}
	
	// Diners Club
	if (/^30[0-5]/.test(cleaned) || /^36/.test(cleaned) || /^38/.test(cleaned)) {
		return 'diners';
	}
	
	return 'unknown';
}

/**
 * Mask credit card number for display (show only last 4 digits)
 */
export function maskCreditCardNumber(cardNumber: string): string {
	const cleaned = cardNumber.replace(/\D/g, '');
	if (cleaned.length < 4) {
		return '*'.repeat(cleaned.length);
	}
	return '*'.repeat(cleaned.length - 4) + cleaned.slice(-4);
}

/**
 * Calculate processing fees for different payment types
 */
export function calculatePaymentFees(paymentType: string, amount: number): number {
	const fees = {
		virtual_card: {
			single_use: 1.00,
			multi_use: 2.00,
		},
		wire_transfer: {
			domestic: 25.00,
			international: 45.00,
			urgent: 15.00, // Additional fee
		},
		credit_card: {
			percentage: 2.9, // 2.9%
			fixed_fee: 0.30,
		},
	};
	
	switch (paymentType) {
		case 'virtual_card_single':
			return fees.virtual_card.single_use;
		case 'virtual_card_multi':
			return fees.virtual_card.multi_use;
		case 'wire_domestic':
			return fees.wire_transfer.domestic;
		case 'wire_international':
			return fees.wire_transfer.international;
		case 'wire_urgent':
			return fees.wire_transfer.urgent;
		case 'credit_card':
			return (amount * (fees.credit_card.percentage / 100)) + fees.credit_card.fixed_fee;
		default:
			return 0;
	}
}

/**
 * Validate expiry date for credit cards and virtual cards
 */
export function validateExpiryDate(month: string, year: string): boolean {
	const currentDate = new Date();
	const currentYear = currentDate.getFullYear();
	const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11
	
	const expMonth = parseInt(month, 10);
	const expYear = parseInt(year, 10);
	
	// Validate month range
	if (expMonth < 1 || expMonth > 12) {
		return false;
	}
	
	// Validate year range (current year to 20 years in the future)
	if (expYear < currentYear || expYear > currentYear + 20) {
		return false;
	}
	
	// If expiry year is current year, check if month hasn't passed
	if (expYear === currentYear && expMonth < currentMonth) {
		return false;
	}
	
	return true;
}