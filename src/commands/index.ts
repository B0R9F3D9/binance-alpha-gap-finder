import {
	type CacheType,
	ChatInputCommandInteraction,
	type Interaction,
	SlashCommandBuilder,
} from 'discord.js';

import * as currentConfig from '@/commands/currentConfig';
import * as modifyConfig from '@/commands/modifyConfig';
import * as startMonitoring from '@/commands/startMonitoring';
import * as stopMonitoring from '@/commands/stopMonitoring';

export const commands = [
	new SlashCommandBuilder().setName('ping').setDescription('Checks bot status'),
	currentConfig.data,
	modifyConfig.data,
	startMonitoring.data,
	stopMonitoring.data,
].map(command => command.toJSON());

export async function onInteractionCreate(interaction: Interaction<CacheType>) {
	if (interaction.isChatInputCommand()) await handleCommand(interaction);
	else console.error('Unknown interaction:', interaction);
}

async function handleCommand(
	interaction: ChatInputCommandInteraction<CacheType>,
) {
	try {
		if (interaction.commandName === 'ping')
			return await interaction.reply('Pong!');
		else if (interaction.commandName === currentConfig.data.name)
			return await currentConfig.execute(interaction);
		else if (interaction.commandName === modifyConfig.data.name)
			return await modifyConfig.execute(interaction);
		else if (interaction.commandName === startMonitoring.data.name)
			return await startMonitoring.execute(interaction);
		else if (interaction.commandName === stopMonitoring.data.name)
			return await stopMonitoring.execute(interaction);
	} catch (error) {
		console.error(error);
		await interaction.reply({
			content: 'There was an error while executing this command!',
			flags: 64,
		});
	}
}
