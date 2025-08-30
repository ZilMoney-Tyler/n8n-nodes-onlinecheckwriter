import { IDataObject } from 'n8n-workflow';

export interface PaymentOperations {
	virtualCard: 'virtualCard';
	wireTransfer: 'wireTransfer'; 
	creditCard: 'creditCard';
}

export interface VirtualCardRequest {
	card_type: 'single' | 'multi';
	amount: string;
	cardholder_name: string;
	expiry_date?: string;
	merchant_category?: string;
	notes?: string;
}

export interface VirtualCardResponse {
	id: string;
	card_number: string;
	cvv: string;
	expiry_month: string;
	expiry_year: string;
	card_type: 'single' | 'multi';
	amount_limit: string;
	cardholder_name: string;
	merchant_category: string;
	status: 'active' | 'inactive' | 'expired' | 'depleted';
	notes?: string;
	created_at: string;
	expires_at: string;
	usage_count: number;
	remaining_balance: string;
}

export interface WireTransferRequest {
	amount: string;
	recipient_name: string;
	recipient_account_number: string;
	recipient_routing_number: string;
	recipient_bank_name: string;
	recipient_bank_address?: string;
	purpose?: string;
	reference?: string;
	wire_type?: 'domestic' | 'international';
	beneficiary_address?: WireBeneficiaryAddress;
	intermediary_bank?: IntermediaryBankInfo;
}

export interface WireBeneficiaryAddress {
	address_line1: string;
	address_line2?: string;
	city: string;
	state?: string;
	country: string;
	postal_code: string;
}

export interface IntermediaryBankInfo {
	bank_name: string;
	swift_code: string;
	routing_number?: string;
	address?: string;
}

export interface WireTransferResponse {
	id: string;
	amount: string;
	recipient_name: string;
	recipient_bank_name: string;
	status: 'pending' | 'processing' | 'sent' | 'delivered' | 'failed' | 'cancelled';
	reference: string;
	wire_type: 'domestic' | 'international';
	estimated_arrival: string;
	actual_arrival?: string;
	fee: number;
	exchange_rate?: number;
	tracking_number: string;
	created_at: string;
	sent_at?: string;
}

export interface CreditCardPaymentRequest {
	amount: string;
	card_number: string;
	card_cvv: string;
	card_expiry_month: string;
	card_expiry_year: string;
	cardholder_name: string;
	billing_zip: string;
	billing_address?: CreditCardBillingAddress;
	description?: string;
	customer_email?: string;
	send_receipt?: boolean;
	save_card?: boolean;
	customer_id?: string;
}

export interface CreditCardBillingAddress {
	address_line1: string;
	address_line2?: string;
	city: string;
	state: string;
	country: string;
	postal_code: string;
}

export interface CreditCardPaymentResponse {
	id: string;
	amount: string;
	status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'partially_refunded';
	last_four: string;
	card_type: string;
	cardholder_name: string;
	description?: string;
	receipt_sent: boolean;
	customer_email?: string;
	transaction_id: string;
	authorization_code: string;
	processor_response: string;
	fee: number;
	net_amount: string;
	refunded_amount?: string;
	created_at: string;
	processed_at?: string;
}

export type PaymentStatus = 
	| 'pending' 
	| 'processing' 
	| 'completed' 
	| 'failed' 
	| 'cancelled' 
	| 'refunded' 
	| 'partially_refunded'
	| 'sent'
	| 'delivered';

export type CardType = 'single' | 'multi';

export type WireType = 'domestic' | 'international';

export type MerchantCategory = 
	| 'all'
	| 'airlines'
	| 'car_rental'
	| 'gas'
	| 'grocery'
	| 'hotels'
	| 'online'
	| 'restaurants'
	| 'retail'
	| 'travel';

export interface VirtualCardAdditionalOptions extends IDataObject {
	expiryDate?: string;
	merchantCategory?: MerchantCategory;
	notes?: string;
	dailyLimit?: number;
	monthlyLimit?: number;
	transactionLimit?: number;
	allowedMerchants?: string[];
	blockedMerchants?: string[];
}

export interface WireTransferDetails extends IDataObject {
	bankAddress?: string;
	purpose?: string;
	reference?: string;
	wireType?: WireType;
	beneficiaryAddress?: WireBeneficiaryAddress;
	intermediaryBank?: IntermediaryBankInfo;
	urgentProcessing?: boolean;
	regulatoryInfo?: string;
}

export interface CreditCardPaymentOptions extends IDataObject {
	description?: string;
	customerEmail?: string;
	sendReceipt?: boolean;
	saveCard?: boolean;
	customerId?: string;
	statementDescriptor?: string;
	tip?: number;
	tax?: number;
	metadata?: { [key: string]: string };
}

export interface PaymentValidationError {
	field: string;
	message: string;
	code: string;
}

export interface BulkPaymentResponse {
	successful: Array<VirtualCardResponse | WireTransferResponse | CreditCardPaymentResponse>;
	failed: Array<{
		index: number;
		payment_data: any;
		error: PaymentValidationError[];
	}>;
	total_processed: number;
	success_count: number;
	failure_count: number;
}

export interface PaymentFees {
	virtual_card: {
		single_use: 1.00;
		multi_use: 2.00;
	};
	wire_transfer: {
		domestic: 25.00;
		international: 45.00;
		urgent: 15.00; // Additional fee
	};
	credit_card: {
		percentage: 2.9; // 2.9% + $0.30
		fixed_fee: 0.30;
	};
}

export interface VirtualCardUsage {
	card_id: string;
	transaction_id: string;
	merchant_name: string;
	merchant_category: string;
	amount: string;
	status: 'approved' | 'declined';
	decline_reason?: string;
	transaction_date: string;
	authorization_code: string;
}

export interface WireTransferTracking {
	wire_id: string;
	status: PaymentStatus;
	tracking_events: Array<{
		timestamp: string;
		status: string;
		description: string;
		location?: string;
	}>;
	estimated_delivery: string;
	actual_delivery?: string;
	delivery_confirmation?: string;
}