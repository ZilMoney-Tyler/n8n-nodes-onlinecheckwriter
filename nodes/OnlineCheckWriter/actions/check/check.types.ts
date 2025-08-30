import { IDataObject } from 'n8n-workflow';

export interface CheckOperations {
	create: 'create';
	get: 'get';
	list: 'list';
	void: 'void';
	print: 'print';
	email: 'email';
	mail: 'mail';
}

export interface CheckAddress {
	line1: string;
	line2?: string;
	city: string;
	state: string;
	zip: string;
}

export interface CreateCheckRequest {
	bank_account_id: string;
	payee: string;
	amount: string;
	memo?: string;
	check_number?: string;
	date?: string;
	payee_address?: CheckAddress;
	reference_number?: string;
	description?: string;
	delivery_method?: 'print' | 'mail' | 'electronic';
	priority?: 'standard' | 'rush' | 'overnight';
	email_notification?: string;
	print_in_color?: boolean;
}

export interface CheckResponse {
	id: string;
	bank_account_id: string;
	payee: string;
	amount: string;
	memo?: string;
	check_number: string;
	date: string;
	status: CheckStatus;
	payee_address?: CheckAddress;
	reference_number?: string;
	description?: string;
	created_at: string;
	updated_at: string;
	pdf_url?: string;
	tracking_number?: string;
}

export interface ListChecksRequest {
	limit?: number;
	offset?: number;
	status?: CheckStatus | 'all';
	start_date?: string;
	end_date?: string;
	sort_by?: 'created_at' | 'check_date' | 'amount' | 'payee' | 'status';
	sort_order?: 'asc' | 'desc';
	include_voided?: boolean;
	bank_account_id?: string;
}

export interface ListChecksResponse {
	data: CheckResponse[];
	total: number;
	limit: number;
	offset: number;
	has_more: boolean;
}

export interface VoidCheckRequest {
	reason?: string;
}

export interface VoidCheckResponse {
	id: string;
	status: 'voided';
	void_reason?: string;
	voided_at: string;
}

export interface PrintCheckRequest {
	check_ids: string[];
	paper_type: 'blank' | 'white';
}

export interface PrintCheckResponse {
	print_job_id: string;
	check_ids: string[];
	pdf_url: string;
	status: 'pending' | 'processing' | 'completed' | 'failed';
	created_at: string;
}

export interface EmailCheckRequest {
	check_id: string;
	recipient_email: string;
	subject?: string;
	message?: string;
}

export interface EmailCheckResponse {
	check_id: string;
	recipient_email: string;
	email_id: string;
	status: 'sent' | 'pending' | 'failed';
	sent_at?: string;
}

export interface MailCheckRequest {
	check_id: string;
	mail_type: 'first_class' | 'first_class_tracking' | 'priority' | 'express';
}

export interface MailCheckResponse {
	check_id: string;
	mail_type: string;
	tracking_number?: string;
	estimated_delivery?: string;
	status: 'queued' | 'printed' | 'mailed' | 'delivered';
	cost?: number;
}

export type CheckStatus = 
	| 'draft'
	| 'pending' 
	| 'processed' 
	| 'printed' 
	| 'mailed' 
	| 'delivered'
	| 'cashed'
	| 'voided' 
	| 'cancelled'
	| 'failed'
	| 'returned';

export interface CheckFilters extends IDataObject {
	status?: CheckStatus | 'all';
	startDate?: string;
	endDate?: string;
	offset?: number;
	sortBy?: string;
	sortOrder?: 'asc' | 'desc';
	includeVoided?: boolean;
	bankAccountId?: string;
}

export interface CheckAdditionalFields extends IDataObject {
	memo?: string;
	checkNumber?: string;
	date?: string;
	addressLine1?: string;
	addressLine2?: string;
	city?: string;
	state?: string;
	zip?: string;
	referenceNumber?: string;
	description?: string;
	deliveryMethod?: 'print' | 'mail' | 'electronic';
	priority?: 'standard' | 'rush' | 'overnight';
	emailNotification?: string;
	printInColor?: boolean;
}

export interface EmailOptions extends IDataObject {
	subject?: string;
	message?: string;
}

export interface CheckValidationError {
	field: string;
	message: string;
	code: string;
}

export interface BulkCheckResponse {
	successful: CheckResponse[];
	failed: Array<{
		index: number;
		check_data: any;
		error: CheckValidationError[];
	}>;
	total_processed: number;
	success_count: number;
	failure_count: number;
}