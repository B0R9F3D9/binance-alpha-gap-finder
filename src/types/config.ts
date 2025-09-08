export interface BotConfig {
	monitoringEnabled: boolean;
	tokens: { id: string; symbol: string }[];
	threshold: number;
	bufferSize: number;
	targetChannel: string;
}
