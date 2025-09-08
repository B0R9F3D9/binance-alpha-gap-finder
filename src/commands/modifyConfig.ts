import { SlashCommandBuilder } from '@discordjs/builders';
import { ChatInputCommandInteraction } from 'discord.js';

import { configManager } from '@/core/configManager';
import { wsManager } from '@/core/wsManager';
import type { BotConfig } from '@/types/config';
import { getTokenIdBySymbol } from '@/utils/tokens';

export const data = new SlashCommandBuilder()
	.setName('modify-config')
	.setDescription('Modify config')
	.addStringOption(option =>
		option
			.setName('tokens')
			.setDescription('Token list(e.g. "MPT,WOD")')
			.setRequired(false),
	)
	.addNumberOption(option =>
		option
			.setName('threshold')
			.setDescription('Gap threshold in %(e.g. 0.05)')
			.setRequired(false),
	)
	.addIntegerOption(option =>
		option
			.setName('buffer-size')
			.setDescription('Trade buffer size(e.g. 10)')
			.setRequired(false),
	);

export async function execute(interaction: ChatInputCommandInteraction) {
	const tokens = interaction.options.getString('tokens');
	const threshold = interaction.options.getNumber('threshold');
	const bufferSize = interaction.options.getInteger('buffer-size');

	const updates: Partial<BotConfig> = {};
	if (tokens) {
		updates.tokens = [];
		for (let symbol of tokens.split(',')) {
			symbol = symbol.trim();
			const id = await getTokenIdBySymbol(symbol);
			updates.tokens.push({ id, symbol });
		}
	}
	if (threshold) updates.threshold = threshold;
	if (bufferSize) updates.bufferSize = bufferSize;

	if (Object.keys(updates).length === 0) {
		return await interaction.reply({
			content: 'Please specify at least one parameter to update',
			flags: 64,
		});
	}

	configManager.updateConfig(updates);

	if (configManager.getConfig().monitoringEnabled) {
		wsManager.stopMonitoring();
		wsManager.startMonitoring();
		await interaction.reply({
			content:
				'Config updated\nMonitoring restarted\n' +
				configManager.getConfigString(),
		});
	}

	await interaction.reply({
		content: 'Config updated\n' + configManager.getConfigString(),
	});
}
