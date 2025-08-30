import {
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    NodeConnectionType,
} from 'n8n-workflow';

// Import all check operations
import { checkFields, executeCheckOperations } from './actions/check';

// Import all payment operations
import { paymentFields, executePaymentOperations } from './actions/payment';

// Import payee operations
import { payeeFields, executePayeeOperations } from './actions/payee';

// Import document operations
import { documentFields, executeDocumentOperations } from './actions/document';

export class OnlineCheckWriter implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'OnlineCheckWriter',
        name: 'onlineCheckWriter',
        icon: 'file:onlinecheckwriter.svg',
        group: ['transform'],
        version: 1,
        subtitle: '={{$parameter["operation"] + " - " + $parameter["resource"]}}',
        description: 'Complete payment processing suite - checks, ACH, wire transfers, virtual cards, and document mailing',
        defaults: {
            name: 'OnlineCheckWriter',
        },
        inputs: [NodeConnectionType.Main],
        outputs: [NodeConnectionType.Main],
        credentials: [
            {
                name: 'onlineCheckWriterApi',
                required: true,
            },
        ],
        properties: [
            // Resource selector - this is the top-level category
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: 'Check',
                        value: 'check',
                        description: 'Create, manage, print, and mail checks',
                    },
                    {
                        name: 'Payment',
                        value: 'payment',
                        description: 'Virtual cards, wire transfers, and credit card processing',
                    },
                    {
                        name: 'Payee',
                        value: 'payee',
                        description: 'Manage payees for payments',
                    },
                    {
                        name: 'Document',
                        value: 'document',
                        description: 'Mail documents and manage payment forms',
                    },
                ],
                default: 'check',
                description: 'Select the resource to work with',
            },
            // Import all field definitions from each resource
            ...checkFields,
            ...paymentFields,
            ...payeeFields,
            ...documentFields,
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];
        const resource = this.getNodeParameter('resource', 0) as string;
        const operation = this.getNodeParameter('operation', 0) as string;

        // Process each input item
        for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
            try {
                let result: INodeExecutionData;

                // Route to the appropriate handler based on resource
                switch (resource) {
                    case 'check':
                        result = await executeCheckOperations.call(this, operation, itemIndex);
                        break;
                    
                    case 'payment':
                        result = await executePaymentOperations.call(this, operation, itemIndex);
                        break;
                    
                    case 'payee':
                        result = await executePayeeOperations.call(this, operation, itemIndex);
                        break;
                    
                    case 'document':
                        result = await executeDocumentOperations.call(this, operation, itemIndex);
                        break;
                    
                    default:
                        throw new Error(`Unknown resource: ${resource}`);
                }

                returnData.push(result);

            } catch (error) {
                // Handle errors based on continueOnFail setting
                if (this.continueOnFail()) {
                    // If continue on fail is enabled, add error to output
                    returnData.push({
                        json: {
                            error: error.message,
                            resource,
                            operation,
                            itemIndex,
                        },
                        pairedItem: { item: itemIndex },
                    });
                } else {
                    // If continue on fail is disabled, throw the error
                    throw error;
                }
            }
        }

        return [returnData];
    }
}