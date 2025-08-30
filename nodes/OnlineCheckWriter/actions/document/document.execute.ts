import { IExecuteFunctions, INodeExecutionData, IBinaryData } from 'n8n-workflow';
import { ocwApiRequest, formatAmount } from '../../GenericFunctions';

export async function executeDocumentOperations(
    this: IExecuteFunctions,
    operation: string,
    index: number,
): Promise<INodeExecutionData> {
    
    switch (operation) {
        case 'mailDocument':
            return await mailDocument.call(this, index);
        case 'paymentForm':
            return await savePaymentForm.call(this, index);
        default:
            throw new Error(`Unknown document operation: ${operation}`);
    }
}

async function mailDocument(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
    const documentSource = this.getNodeParameter('documentSource', index) as string;
    const recipientName = this.getNodeParameter('recipientName', index) as string;
    const recipientAddress = this.getNodeParameter('recipientAddress', index) as any;
    const mailOptions = this.getNodeParameter('mailOptions', index) as any;

    const body: any = {
        recipient_name: recipientName,
        recipient_address: {
            line1: recipientAddress.address.line1,
            line2: recipientAddress.address.line2 || '',
            city: recipientAddress.address.city,
            state: recipientAddress.address.state,
            zip: recipientAddress.address.zip,
        },
        mail_type: mailOptions.mailType || 'first_class',
        color: mailOptions.color || false,
        duplex: mailOptions.duplex || false,
        return_envelope: mailOptions.returnEnvelope || false,
    };

    // Handle document source
    if (documentSource === 'url') {
        const documentUrl = this.getNodeParameter('documentUrl', index) as string;
        body.document_url = documentUrl;
    } else {
        // Handle binary data
        const binaryPropertyName = this.getNodeParameter('binaryProperty', index) as string;
        const items = this.getInputData();
        const item = items[index];
        
        if (!item.binary || !item.binary[binaryPropertyName]) {
            throw new Error(`Binary property "${binaryPropertyName}" not found`);
        }
        
        const binaryData = item.binary[binaryPropertyName] as IBinaryData;
        body.document_content = binaryData.data;
        body.document_type = 'base64';
    }

    // Calculate pricing
    const baseCost = mailOptions.mailType === 'express' ? 28.95 : 
                     mailOptions.mailType === 'priority' ? 7.95 : 0.60;
    const colorCost = mailOptions.color ? 0.10 : 0; // per page
    const returnEnvelopeCost = mailOptions.returnEnvelope ? 0.50 : 0;

    const response = await ocwApiRequest.call(this, 'POST', '/documents/mail', body);
    
    return {
        json: {
            success: true,
            document_id: response.id,
            recipient_name: recipientName,
            recipient_address: body.recipient_address,
            mail_type: body.mail_type,
            tracking_number: response.tracking_number || null,
            estimated_delivery: response.estimated_delivery,
            cost_breakdown: {
                base_cost: baseCost,
                color_printing: colorCost,
                return_envelope: returnEnvelopeCost,
                total: response.total_cost || (baseCost + colorCost + returnEnvelopeCost),
            },
            status: 'processing',
            created_at: response.created_at,
        },
        pairedItem: { item: index },
    };
}

async function savePaymentForm(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
    const formId = this.getNodeParameter('formId', index) as string;
    const payerName = this.getNodeParameter('payerName', index) as string;
    const payerEmail = this.getNodeParameter('payerEmail', index) as string;
    const amount = formatAmount(this.getNodeParameter('amount', index) as number);
    const paymentMethod = this.getNodeParameter('paymentMethod', index) as string;
    const additionalFields = this.getNodeParameter('additionalFields', index) as any;

    const body: any = {
        form_id: formId,
        payer_name: payerName,
        payer_email: payerEmail,
        amount: amount,
        payment_method: paymentMethod,
    };

    // Add optional fields
    if (additionalFields.referenceNumber) {
        body.reference_number = additionalFields.referenceNumber;
    }
    if (additionalFields.description) {
        body.description = additionalFields.description;
    }
    if (additionalFields.customFields) {
        try {
            const customFields = typeof additionalFields.customFields === 'string' 
                ? JSON.parse(additionalFields.customFields) 
                : additionalFields.customFields;
            body.custom_fields = customFields;
        } catch (error) {
            throw new Error('Invalid JSON in custom fields');
        }
    }

    const response = await ocwApiRequest.call(this, 'POST', '/payment-forms/save', body);
    
    return {
        json: {
            success: true,
            submission_id: response.id,
            form_id: formId,
            payer_name: payerName,
            payer_email: payerEmail,
            amount: amount,
            payment_method: paymentMethod,
            reference_number: additionalFields.referenceNumber || null,
            status: 'saved',
            created_at: response.created_at,
        },
        pairedItem: { item: index },
    };
}