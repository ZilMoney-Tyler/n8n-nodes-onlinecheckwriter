import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { ocwApiRequest } from '../../GenericFunctions';

export async function executePayeeOperations(
    this: IExecuteFunctions,
    operation: string,
    index: number,
): Promise<INodeExecutionData> {
    
    switch (operation) {
        case 'create':
            return await createPayee.call(this, index);
        default:
            throw new Error(`Unknown payee operation: ${operation}`);
    }
}

async function createPayee(this: IExecuteFunctions, index: number): Promise<INodeExecutionData> {
    const payeeName = this.getNodeParameter('payeeName', index) as string;
    const payeeType = this.getNodeParameter('payeeType', index) as string;
    const email = this.getNodeParameter('email', index) as string;
    const phone = this.getNodeParameter('phone', index) as string;
    const additionalInfo = this.getNodeParameter('additionalInfo', index) as any;

    const body: any = {
        name: payeeName,
        type: payeeType,
    };

    if (email) body.email = email;
    if (phone) body.phone = phone;

    // Add company name for business payees
    if (payeeType === 'business' && additionalInfo.companyName) {
        body.company_name = additionalInfo.companyName;
    }

    // Add tax ID if provided
    if (additionalInfo.taxId) {
        body.tax_id = additionalInfo.taxId;
    }

    // Add notes if provided
    if (additionalInfo.notes) {
        body.notes = additionalInfo.notes;
    }

    // Add address if any address field is provided
    if (additionalInfo.addressLine1 || additionalInfo.city) {
        body.address = {
            line1: additionalInfo.addressLine1 || '',
            line2: additionalInfo.addressLine2 || '',
            city: additionalInfo.city || '',
            state: additionalInfo.state || '',
            zip: additionalInfo.zip || '',
            country: additionalInfo.country || 'US',
        };
    }

    const response = await ocwApiRequest.call(this, 'POST', '/payees', body);
    
    return {
        json: {
            success: true,
            payee_id: response.id,
            name: payeeName,
            type: payeeType,
            email: email || null,
            phone: phone || null,
            company_name: additionalInfo.companyName || null,
            has_address: !!body.address,
            has_tax_id: !!additionalInfo.taxId,
            created_at: response.created_at,
            status: 'active',
        },
        pairedItem: { item: index },
    };
}