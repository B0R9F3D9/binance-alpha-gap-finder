import { SlashCommandBuilder } from '@discordjs/builders';
import { CommandInteraction } from 'discord.js';

import { configManager } from '@/core/configManager';
import { wsManager } from '@/core/wsManager';

export const data = new SlashCommandBuilder()
	.setName('stop-monitoring')
	.setDescription('Stop monitoring');

export async function execute(interaction: CommandInteraction) {
	if (!configManager.getConfig().monitoringEnabled) {
		return await interaction.reply({
			content: 'Monitoring not started',
			flags: 64,
		});
	}

	configManager.updateConfig({ monitoringEnabled: false, targetChannel: '' });
	wsManager.stopMonitoring();
	await interaction.reply({ content: 'Monitoring stopped' });
}
