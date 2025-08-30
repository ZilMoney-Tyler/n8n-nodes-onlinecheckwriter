import { IExecuteFunctions, INodeExecutionData, NodeOperationError, NodeApiError } from 'n8n-workflow';
import { 
	ocwApiRequest, 
	ocwApiRequestAllItems, 
	validateRequiredParameters, 
	formatAmount,
	validateEmail
} from '../../GenericFunctions';
import { 
	CreateCheckRequest, 
	CheckFilters, 
	CheckAdditionalFields, 
	EmailOptions 
} from './check.types';

export async function executeCheckOperations(
	this: IExecuteFunctions,
	operation: string,
	index: number,
): Promise<INodeExecutionData> {
	
	switch (operation) {
		case 'create':
			return await createCheck.call(this, index);
		case 'get':
			return await getCheck.call(this, index);
		case 'list':
			return await listChecks.call(this, index);
		case 'void':
			return await voidCheck.call(this, index);
		case 'print':
			return await printCheck.call(this, index);
		case 'email':
			return await emailCheck.call(this, index);
		case 'mail':
			return await mailCheck.call(this, index);
		default:
			throw new NodeOperationError(this.getNode(), `Unknown check operation: ${operation}`, {
				itemIndex: index,
			});
	}
}

async function createCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const bankAccountId = this.getNodeParameter('bankAccountId', index) as string;
	const payee = this.getNodeParameter('payee', index) as string;
	const amount = this.getNodeParameter('amount', index) as number;
	const additionalFields = this.getNodeParameter('additionalFields', index) as CheckAdditionalFields;

	// Validate required parameters
	validateRequiredParameters(this.getNode(), { bankAccountId, payee, amount }, ['bankAccountId', 'payee', 'amount']);

	// Validate amount
	if (amount <= 0) {
		throw new NodeOperationError(this.getNode(), 'Amount must be greater than 0', {
			itemIndex: index,
		});
	}

	// Format amount to proper decimal
	const formattedAmount = formatAmount(amount);

	const body: CreateCheckRequest = {
		bank_account_id: bankAccountId,
		payee: payee.trim(),
		amount: formattedAmount,
	};

	// Add optional fields
	if (additionalFields.memo) {
		body.memo = additionalFields.memo;
	}
	
	if (additionalFields.checkNumber) {
		body.check_number = additionalFields.checkNumber;
	}
	
	if (additionalFields.date) {
		body.date = additionalFields.date;
	}

	// Handle address fields
	if (additionalFields.addressLine1 || additionalFields.city) {
		const address: any = {};
		
		if (additionalFields.addressLine1) address.line1 = additionalFields.addressLine1;
		if (additionalFields.addressLine2) address.line2 = additionalFields.addressLine2;
		if (additionalFields.city) address.city = additionalFields.city;
		if (additionalFields.state) {
			// Validate state is 2 letters
			const state = additionalFields.state.toUpperCase().trim();
			if (state.length !== 2) {
				throw new NodeOperationError(this.getNode(), 'State must be a 2-letter code (e.g., CA, NY)', {
					itemIndex: index,
				});
			}
			address.state = state;
		}
		if (additionalFields.zip) {
			// Basic ZIP validation
			const zip = additionalFields.zip.trim();
			if (!/^\d{5}(-\d{4})?$/.test(zip)) {
				throw new NodeOperationError(this.getNode(), 'ZIP code must be in format 12345 or 12345-6789', {
					itemIndex: index,
				});
			}
			address.zip = zip;
		}
		
		body.payee_address = address;
	}

	// Add other optional fields
	if (additionalFields.referenceNumber) body.reference_number = additionalFields.referenceNumber;
	if (additionalFields.description) body.description = additionalFields.description;
	if (additionalFields.deliveryMethod) body.delivery_method = additionalFields.deliveryMethod;
	if (additionalFields.priority) body.priority = additionalFields.priority;
	if (additionalFields.emailNotification) {
		if (!validateEmail(additionalFields.emailNotification)) {
			throw new NodeOperationError(this.getNode(), 'Email notification must be a valid email address', {
				itemIndex: index,
			});
		}
		body.email_notification = additionalFields.emailNotification;
	}
	if (additionalFields.printInColor !== undefined) body.print_in_color = additionalFields.printInColor;

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/checks', body as any);
		
		return {
			json: {
				...response,
				formatted_amount: `$${formattedAmount}`,
				operation: 'create',
				success: true,
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function getCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const checkId = this.getNodeParameter('checkId', index) as string;
	
	validateRequiredParameters(this.getNode(), { checkId }, ['checkId']);

	if (!checkId.trim()) {
		throw new NodeOperationError(this.getNode(), 'Check ID cannot be empty', {
			itemIndex: index,
		});
	}

	try {
		const response = await ocwApiRequest.call(this, 'GET', `/checks/${checkId.trim()}`);
		
		return {
			json: {
				...response,
				operation: 'get',
				success: true,
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function listChecks(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const returnAll = this.getNodeParameter('returnAll', index) as boolean;
	const filters = this.getNodeParameter('filters', index) as CheckFilters;
	
	const qs: any = {};
	
	if (!returnAll) {
		const limit = this.getNodeParameter('limit', index) as number;
		qs.limit = Math.min(Math.max(limit, 1), 100); // Ensure between 1 and 100
	}
	
	// Apply filters
	if (filters.status && filters.status !== 'all') {
		qs.status = filters.status;
	}
	if (filters.startDate) {
		qs.start_date = filters.startDate;
	}
	if (filters.endDate) {
		qs.end_date = filters.endDate;
	}
	if (filters.offset && filters.offset > 0) {
		qs.offset = filters.offset;
	}
	if (filters.sortBy) {
		qs.sort_by = filters.sortBy;
	}
	if (filters.sortOrder) {
		qs.sort_order = filters.sortOrder;
	}
	if (filters.includeVoided !== undefined) {
		qs.include_voided = filters.includeVoided;
	}
	if (filters.bankAccountId) {
		qs.bank_account_id = filters.bankAccountId;
	}
	
	try {
		let response;
		
		if (returnAll) {
			// Use the pagination helper function
			const allChecks = await ocwApiRequestAllItems.call(this, 'data', 'GET', '/checks', {}, qs);
			response = { 
				data: allChecks, 
				total: allChecks.length,
				returned_all: true 
			};
		} else {
			response = await ocwApiRequest.call(this, 'GET', '/checks', {}, qs);
		}
		
		return {
			json: {
				...response,
				operation: 'list',
				success: true,
				filters_applied: Object.keys(qs).length > 0 ? qs : null,
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function voidCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const checkId = this.getNodeParameter('checkId', index) as string;
	const voidReason = this.getNodeParameter('voidReason', index) as string;
	
	validateRequiredParameters(this.getNode(), { checkId }, ['checkId']);

	if (!checkId.trim()) {
		throw new NodeOperationError(this.getNode(), 'Check ID cannot be empty', {
			itemIndex: index,
		});
	}

	const body: any = {};
	if (voidReason && voidReason.trim()) {
		body.reason = voidReason.trim();
	}

	try {
		const response = await ocwApiRequest.call(this, 'PUT', `/checks/${checkId.trim()}/void`, body);
		
		return {
			json: {
				...response,
				operation: 'void',
				success: true,
				void_reason: voidReason || 'No reason provided',
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function printCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const checkIdsString = this.getNodeParameter('checkIds', index) as string;
	const paperType = this.getNodeParameter('paperType', index) as string;
	const printOptions = this.getNodeParameter('printOptions', index) as any;
	
	validateRequiredParameters(this.getNode(), { checkIds: checkIdsString }, ['checkIds']);

	// Support bulk printing - parse comma-separated IDs
	const checkIds = checkIdsString
		.split(',')
		.map(id => id.trim())
		.filter(id => id.length > 0);
	
	if (checkIds.length === 0) {
		throw new NodeOperationError(this.getNode(), 'At least one check ID is required', {
			itemIndex: index,
		});
	}

	// Validate check ID format (basic validation)
	const invalidIds = checkIds.filter(id => !id.match(/^[a-zA-Z0-9_-]+$/));
	if (invalidIds.length > 0) {
		throw new NodeOperationError(this.getNode(), `Invalid check ID format: ${invalidIds.join(', ')}`, {
			itemIndex: index,
		});
	}

	const body: any = {
		check_ids: checkIds,
		paper_type: paperType,
	};

	// Add print options
	if (printOptions.duplex !== undefined) body.duplex = printOptions.duplex;
	if (printOptions.color !== undefined) body.color = printOptions.color;
	if (printOptions.quality) body.quality = printOptions.quality;

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/checks/print', body);
		
		return {
			json: {
				...response,
				operation: 'print',
				success: true,
				bulk_print_count: checkIds.length,
				check_ids_processed: checkIds,
				paper_type: paperType,
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function emailCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const checkId = this.getNodeParameter('checkId', index) as string;
	const recipientEmail = this.getNodeParameter('recipientEmail', index) as string;
	const emailOptions = this.getNodeParameter('emailOptions', index) as EmailOptions;
	
	validateRequiredParameters(this.getNode(), { checkId, recipientEmail }, ['checkId', 'recipientEmail']);

	if (!checkId.trim()) {
		throw new NodeOperationError(this.getNode(), 'Check ID cannot be empty', {
			itemIndex: index,
		});
	}

	if (!validateEmail(recipientEmail)) {
		throw new NodeOperationError(this.getNode(), 'Recipient email must be a valid email address', {
			itemIndex: index,
		});
	}

	const body: any = {
		check_id: checkId.trim(),
		recipient_email: recipientEmail.trim(),
	};
	
	if (emailOptions.subject) {
		body.subject = emailOptions.subject;
	}
	if (emailOptions.message) {
		body.message = emailOptions.message;
	}
	if (emailOptions.sendCopy !== undefined) {
		body.send_copy = emailOptions.sendCopy;
	}
	if (emailOptions.priority) {
		body.priority = emailOptions.priority;
	}

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/checks/email', body);
		
		return {
			json: {
				...response,
				operation: 'email',
				success: true,
				recipient_email: recipientEmail,
				check_id: checkId.trim(),
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}

async function mailCheck(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const checkId = this.getNodeParameter('checkId', index) as string;
	const mailType = this.getNodeParameter('mailType', index) as string;
	const mailOptions = this.getNodeParameter('mailOptions', index) as any;
	
	validateRequiredParameters(this.getNode(), { checkId }, ['checkId']);

	if (!checkId.trim()) {
		throw new NodeOperationError(this.getNode(), 'Check ID cannot be empty', {
			itemIndex: index,
		});
	}

	const body: any = {
		check_id: checkId.trim(),
		mail_type: mailType,
	};
	
	// Add mail options
	if (mailOptions.returnReceipt !== undefined) {
		body.return_receipt = mailOptions.returnReceipt;
	}
	if (mailOptions.certified !== undefined) {
		body.certified = mailOptions.certified;
	}
	if (mailOptions.signatureRequired !== undefined) {
		body.signature_required = mailOptions.signatureRequired;
	}
	if (mailOptions.instructions) {
		body.special_instructions = mailOptions.instructions;
	}

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/checks/mail', body);
		
		// Calculate estimated cost based on mail type (approximate values)
		const estimatedCosts: { [key: string]: number } = {
			'first_class': 0.73,
			'first_class_tracking': 1.25,
			'priority': 8.95,
			'express': 28.95,
		};

		const estimatedCost = estimatedCosts[mailType] || 0;
		
		return {
			json: {
				...response,
				operation: 'mail',
				success: true,
				check_id: checkId.trim(),
				mail_type: mailType,
				estimated_cost: estimatedCost,
				tracking_number: response.tracking_number || null,
				estimated_delivery: response.estimated_delivery || null,
			},
			pairedItem: { item: index },
		};
	} catch (error) {
		if (error instanceof NodeApiError) {
			throw error;
		}
		throw new NodeApiError(this.getNode(), error as any);
	}
}