import { IExecuteFunctions, INodeExecutionData, NodeOperationError, NodeApiError } from 'n8n-workflow';
import { 
	ocwApiRequest, 
	validateRequiredParameters,
	formatAmount,
	validateEmail,
	validateRoutingNumber,
	checkAccountBalance,
	validateCreditCardNumber,
	getCreditCardType,
	maskCreditCardNumber,
	calculatePaymentFees,
	validateExpiryDate
} from '../../GenericFunctions';
import { 
	VirtualCardRequest, 
	WireTransferRequest, 
	CreditCardPaymentRequest,
	VirtualCardAdditionalOptions,
	WireTransferDetails,
	CreditCardPaymentOptions
} from './payment.types';

export async function executePaymentOperations(
	this: IExecuteFunctions,
	operation: string,
	index: number,
): Promise<INodeExecutionData> {
	
	switch (operation) {
		case 'virtualCard':
			return await createVirtualCard.call(this, index);
		case 'wireTransfer':
			return await sendWireTransfer.call(this, index);
		case 'creditCard':
			return await processCreditCard.call(this, index);
		default:
			throw new NodeOperationError(this.getNode(), `Unknown payment operation: ${operation}`, {
				itemIndex: index,
			});
	}
}

async function createVirtualCard(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const cardType = this.getNodeParameter('cardType', index) as string;
	const amount = this.getNodeParameter('amount', index) as number;
	const cardholderName = this.getNodeParameter('cardholderName', index) as string;
	const additionalOptions = this.getNodeParameter('additionalOptions', index) as VirtualCardAdditionalOptions;

	// Validate required parameters
	validateRequiredParameters(this.getNode(), { cardType, amount, cardholderName }, ['cardType', 'amount', 'cardholderName']);

	// Validate amount
	if (amount < 1) {
		throw new NodeOperationError(this.getNode(), 'Virtual card amount must be at least $1.00', {
			itemIndex: index,
		});
	}

	// Validate cardholder name
	if (!cardholderName.trim()) {
		throw new NodeOperationError(this.getNode(), 'Cardholder name cannot be empty', {
			itemIndex: index,
		});
	}

	// Format amount
	const formattedAmount = formatAmount(amount);

	// Check account balance including fees
	const fee = calculatePaymentFees(`virtual_card_${cardType}`, amount);
	const totalCost = amount + fee;
	await checkAccountBalance.call(this, totalCost);

	const body: VirtualCardRequest = {
		card_type: cardType as 'single' | 'multi',
		amount: formattedAmount,
		cardholder_name: cardholderName.trim(),
	};

	// Add optional fields
	if (additionalOptions.expiryDate) {
		body.expiry_date = additionalOptions.expiryDate;
	}
	
	if (additionalOptions.merchantCategory && additionalOptions.merchantCategory !== 'all') {
		body.merchant_category = additionalOptions.merchantCategory;
	}
	
	if (additionalOptions.notes) {
		body.notes = additionalOptions.notes;
	}

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/virtual-cards', body as any);
		
		// Return structured card details
		return {
			json: {
				success: true,
				operation: 'virtualCard',
				card_id: response.id,
				card_number: response.card_number,
				cvv: response.cvv,
				expiry_month: response.expiry_month,
				expiry_year: response.expiry_year,
				card_type: cardType,
				amount_limit: formattedAmount,
				cardholder_name: cardholderName,
				merchant_category: additionalOptions.merchantCategory || 'all',
				status: 'active',
				fee: fee,
				total_cost: totalCost.toFixed(2),
				created_at: response.created_at,
				expires_at: response.expires_at,
				notes: additionalOptions.notes || null,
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

async function sendWireTransfer(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const amount = this.getNodeParameter('amount', index) as number;
	const recipientName = this.getNodeParameter('recipientName', index) as string;
	const recipientAccountNumber = this.getNodeParameter('recipientAccountNumber', index) as string;
	const recipientRoutingNumber = this.getNodeParameter('recipientRoutingNumber', index) as string;
	const recipientBankName = this.getNodeParameter('recipientBankName', index) as string;
	const wireDetails = this.getNodeParameter('wireDetails', index) as WireTransferDetails;

	// Validate required parameters
	validateRequiredParameters(this.getNode(), { 
		amount, recipientName, recipientAccountNumber, recipientRoutingNumber, recipientBankName 
	}, ['amount', 'recipientName', 'recipientAccountNumber', 'recipientRoutingNumber', 'recipientBankName']);

	// Validate minimum wire amount
	if (amount < 100) {
		throw new NodeOperationError(this.getNode(), 'Wire transfer minimum amount is $100.00', {
			itemIndex: index,
		});
	}

	// Validate routing number
	if (!validateRoutingNumber(recipientRoutingNumber)) {
		throw new NodeOperationError(this.getNode(), 'Invalid routing number format or checksum', {
			itemIndex: index,
		});
	}

	// Validate recipient name
	if (!recipientName.trim()) {
		throw new NodeOperationError(this.getNode(), 'Recipient name cannot be empty', {
			itemIndex: index,
		});
	}

	// Format amount
	const formattedAmount = formatAmount(amount);

	// Calculate fees
	const wireType = wireDetails.wireType || 'domestic';
	let baseFee = calculatePaymentFees(`wire_${wireType}`, amount);
	
	if (wireDetails.urgentProcessing) {
		baseFee += calculatePaymentFees('wire_urgent', amount);
	}

	// Check account balance including fees
	const totalCost = amount + baseFee;
	await checkAccountBalance.call(this, totalCost);

	const body: WireTransferRequest = {
		amount: formattedAmount,
		recipient_name: recipientName.trim(),
		recipient_account_number: recipientAccountNumber.trim(),
		recipient_routing_number: recipientRoutingNumber.trim(),
		recipient_bank_name: recipientBankName.trim(),
		wire_type: wireType,
	};

	// Add optional wire details
	if (wireDetails.bankAddress) {
		body.recipient_bank_address = wireDetails.bankAddress;
	}
	
	if (wireDetails.purpose) {
		body.purpose = wireDetails.purpose;
	}
	
	if (wireDetails.reference) {
		body.reference = wireDetails.reference;
	}

	// Handle beneficiary address
	if (wireDetails.beneficiaryAddress) {
		const addr = wireDetails.beneficiaryAddress;
		body.beneficiary_address = {
			address_line1: addr.address_line1 || '',
			address_line2: addr.address_line2 || '',
			city: addr.city || '',
			state: addr.state || '',
			country: addr.country || 'US',
			postal_code: addr.postal_code || '',
		};
	}

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/wire-transfers', body as any);
		
		return {
			json: {
				success: true,
				operation: 'wireTransfer',
				wire_id: response.id,
				amount: formattedAmount,
				recipient_name: recipientName,
				recipient_bank: recipientBankName,
				wire_type: wireType,
				status: response.status || 'processing',
				reference: wireDetails.reference || response.reference,
				tracking_number: response.tracking_number,
				estimated_arrival: response.estimated_arrival,
				fee: baseFee,
				total_cost: totalCost.toFixed(2),
				urgent_processing: wireDetails.urgentProcessing || false,
				created_at: response.created_at,
				purpose: wireDetails.purpose || null,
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

async function processCreditCard(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
	const amount = this.getNodeParameter('amount', index) as number;
	const cardNumber = this.getNodeParameter('cardNumber', index) as string;
	const cardCvv = this.getNodeParameter('cardCvv', index) as string;
	const cardExpiryMonth = this.getNodeParameter('cardExpiryMonth', index) as string;
	const cardExpiryYear = this.getNodeParameter('cardExpiryYear', index) as string;
	const cardholderName = this.getNodeParameter('cardholderName', index) as string;
	const billingZip = this.getNodeParameter('billingZip', index) as string;
	const paymentOptions = this.getNodeParameter('paymentOptions', index) as CreditCardPaymentOptions;

	// Validate required parameters
	validateRequiredParameters(this.getNode(), { 
		amount, cardNumber, cardCvv, cardExpiryMonth, cardExpiryYear, cardholderName, billingZip 
	}, ['amount', 'cardNumber', 'cardCvv', 'cardExpiryMonth', 'cardExpiryYear', 'cardholderName', 'billingZip']);

	// Validate minimum amount
	if (amount < 0.50) {
		throw new NodeOperationError(this.getNode(), 'Credit card payment minimum amount is $0.50', {
			itemIndex: index,
		});
	}

	// Clean and validate card number
	const cleanCardNumber = cardNumber.replace(/\D/g, '');
	if (!validateCreditCardNumber(cleanCardNumber)) {
		throw new NodeOperationError(this.getNode(), 'Invalid credit card number', {
			itemIndex: index,
		});
	}

	// Validate CVV
	if (!/^\d{3,4}$/.test(cardCvv)) {
		throw new NodeOperationError(this.getNode(), 'CVV must be 3 or 4 digits', {
			itemIndex: index,
		});
	}

	// Validate expiry date
	if (!validateExpiryDate(cardExpiryMonth, cardExpiryYear)) {
		throw new NodeOperationError(this.getNode(), 'Invalid or expired card expiry date', {
			itemIndex: index,
		});
	}

	// Validate cardholder name
	if (!cardholderName.trim()) {
		throw new NodeOperationError(this.getNode(), 'Cardholder name cannot be empty', {
			itemIndex: index,
		});
	}

	// Validate billing ZIP
	if (!/^\d{5}(-\d{4})?$/.test(billingZip)) {
		throw new NodeOperationError(this.getNode(), 'Invalid billing ZIP code format', {
			itemIndex: index,
		});
	}

	// Validate customer email if provided
	if (paymentOptions.customerEmail && !validateEmail(paymentOptions.customerEmail)) {
		throw new NodeOperationError(this.getNode(), 'Invalid customer email address', {
			itemIndex: index,
		});
	}

	// Format amount and calculate fees
	const formattedAmount = formatAmount(amount);
	const processingFee = calculatePaymentFees('credit_card', amount);
	const netAmount = amount - processingFee;

	// Get card type for response
	const cardType = getCreditCardType(cleanCardNumber);

	const body: CreditCardPaymentRequest = {
		amount: formattedAmount,
		card_number: cleanCardNumber,
		card_cvv: cardCvv,
		card_expiry_month: cardExpiryMonth,
		card_expiry_year: cardExpiryYear,
		cardholder_name: cardholderName.trim(),
		billing_zip: billingZip,
	};

	// Add optional fields
	if (paymentOptions.description) {
		body.description = paymentOptions.description;
	}
	
	if (paymentOptions.customerEmail) {
		body.customer_email = paymentOptions.customerEmail;
		if (paymentOptions.sendReceipt !== undefined) {
			body.send_receipt = paymentOptions.sendReceipt;
		}
	}
	
	if (paymentOptions.saveCard !== undefined) {
		body.save_card = paymentOptions.saveCard;
	}
	
	if (paymentOptions.customerId) {
		body.customer_id = paymentOptions.customerId;
	}

	try {
		const response = await ocwApiRequest.call(this, 'POST', '/payments/credit-card', body as any);
		
		return {
			json: {
				success: true,
				operation: 'creditCard',
				payment_id: response.id,
				amount: formattedAmount,
				status: response.status || 'completed',
				card_type: cardType,
				last_four: cleanCardNumber.slice(-4),
				masked_card_number: maskCreditCardNumber(cleanCardNumber),
				cardholder_name: cardholderName,
				description: paymentOptions.description || 'Credit card payment',
				transaction_id: response.transaction_id,
				authorization_code: response.authorization_code,
				processor_response: response.processor_response,
				processing_fee: processingFee.toFixed(2),
				net_amount: netAmount.toFixed(2),
				receipt_sent: Boolean(paymentOptions.sendReceipt && paymentOptions.customerEmail),
				customer_email: paymentOptions.customerEmail || null,
				card_saved: paymentOptions.saveCard || false,
				statement_descriptor: paymentOptions.statementDescriptor || null,
				tip_amount: paymentOptions.tip ? formatAmount(paymentOptions.tip) : '0.00',
				tax_amount: paymentOptions.tax ? formatAmount(paymentOptions.tax) : '0.00',
				created_at: response.created_at,
				processed_at: response.processed_at,
				// Security: Never return actual card details in response
				security_note: 'Card details are securely processed and not stored in response',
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