import { SlashCommandBuilder } from '@discordjs/builders';
import { CommandInteraction } from 'discord.js';

import { configManager } from '@/core/configManager';
import { wsManager } from '@/core/wsManager';

export const data = new SlashCommandBuilder()
	.setName('start-monitoring')
	.setDescription('Start monitoring');

export async function execute(interaction: CommandInteraction) {
	const config = configManager.getConfig();

	if (config.monitoringEnabled && config.targetChannel) {
		return await interaction.reply({
			content: `Monitoring already started in <#${config.targetChannel}>`,
			flags: 64,
		});
	}

	configManager.updateConfig({
		monitoringEnabled: true,
		targetChannel: interaction.channelId,
	});

	wsManager.startMonitoring();

	await interaction.reply({
		content: 'Monitoring started\n' + configManager.getConfigString(),
	});
}
