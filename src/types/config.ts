export interface BotConfig {
	monitoringEnabled: boolean;
	tokens: { id: string; symbol: string }[];
	minVolume: number;
	minGap: number;
	bufferSize: number;
	targetChannel: string;
}
