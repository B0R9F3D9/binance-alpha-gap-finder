import type { BotConfig } from '@/types/config';

export const defaultConfig: BotConfig = {
	monitoringEnabled: false,
	threshold: 0.05,
	tokens: [],
	bufferSize: 10,
	targetChannel: '',
};

class ConfigManager {
	private config: BotConfig;

	constructor() {
		this.config = defaultConfig;
	}

	getConfig(): BotConfig {
		return this.config;
	}

	updateConfig(updates: Partial<BotConfig>) {
		console.debug('Updating config:', updates);
		this.config = { ...this.config, ...updates };
	}

	getConfigString() {
		const { monitoringEnabled, tokens, threshold, bufferSize, targetChannel } =
			this.config;

		return (
			'**Current config:**\n' +
			[
				`Monitoring: **${monitoringEnabled ? 'Yes' : 'No'}**`,
				`Tokens: **${tokens.length ? tokens.map(t => t.symbol).join(', ') : 'None'}**`,
				`Threshold: **${threshold}%**`,
				`Buffer: **${bufferSize}**`,
				`Channel: **${targetChannel ? `<#${targetChannel}>` : 'None'}**`,
			]
				.map(line => `- ${line}`)
				.join('\n')
		);
	}
}

export const configManager = new ConfigManager();
