import { SlashCommandBuilder } from '@discordjs/builders';
import { CommandInteraction } from 'discord.js';

import { configManager } from '@/core/configManager';

export const data = new SlashCommandBuilder()
	.setName('current-config')
	.setDescription('Show current config');

export async function execute(interaction: CommandInteraction) {
	await interaction.reply({
		content: configManager.getConfigString(),
	});
}
