import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class OnlineCheckWriterApi implements ICredentialType {
	name = 'onlineCheckWriterApi';
	displayName = 'OnlineCheckWriter API';
	documentationUrl = 'https://apiv3.onlinecheckwriter.com/?_ga=2.213450004.1293115439.1644816732-43713359.1639371874&pk_vid=2d2d3ebdc07db2de17564114219aee85';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your OnlineCheckWriter API key',
		},
		{
			displayName: 'Environment',
			name: 'environment',
			type: 'options',
			options: [
				{
					name: 'Production',
					value: 'production',
				},
				{
					name: 'Sandbox',
					value: 'sandbox',
				},
			],
			default: 'sandbox',
			description: 'The environment to use',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'Authorization': 'Bearer ={{$credentials.apiKey}}',
				'Content-Type': 'application/json',
				'Accept': 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.environment === "production" ? "https://app.onlinecheckwriter.com/api/v3" : "https://test.onlinecheckwriter.com/api/v3"}}',
			url: '/account',
			method: 'GET',
		},
	};
}