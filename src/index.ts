import { Client, GatewayIntentBits, REST, Routes } from 'discord.js';

import { commands, onInteractionCreate } from '@/commands';
import { wsManager } from '@/core/wsManager';

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
	],
});

client.once('clientReady', async () => {
	console.log(`Logged in as ${client.user?.tag}`);
	wsManager.setDiscordClient(client);
	const rest = new REST().setToken(process.env.DISCORD_TOKEN!);

	try {
		await rest.put(Routes.applicationCommands(client.user!.id), {
			body: commands,
		});
	} catch (error) {
		console.error(`Error updating commands: ${error}`);
	}
});
client.on('interactionCreate', onInteractionCreate);
client.on('error', error => console.error(error));
client.on('warn', error => console.warn(error));
client.login(process.env.DISCORD_TOKEN);

process.on('SIGINT', () => {
	wsManager.stopMonitoring();
	client.destroy();
	process.exit(0);
});
