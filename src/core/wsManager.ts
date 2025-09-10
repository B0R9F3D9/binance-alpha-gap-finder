import { Client, TextChannel } from 'discord.js';

import { configManager } from '@/core/configManager';
import type { BotConfig } from '@/types/config';
import { type AggTrade, isAggTrade } from '@/types/trade';

class WebSocketManager {
	private ws: WebSocket | null = null;
	private discordClient: Client | null = null;
	private tokens: BotConfig['tokens'] = [];
	private bufferSize: BotConfig['bufferSize'] = 0;
	private minVolume: BotConfig['minVolume'] = 0;
	private minGap: BotConfig['minGap'] = 0;
	private buffers: Map<string, number[]> = new Map();
	private states: Map<string, { gapActive: boolean; lastGap: number }> =
		new Map();

	setDiscordClient(client: Client) {
		this.discordClient = client;
	}

	startMonitoring() {
		const config = configManager.getConfig();

		this.tokens = config.tokens;
		this.bufferSize = config.bufferSize;
		this.minVolume = config.minVolume;
		this.minGap = config.minGap;
		for (const s of this.tokens) {
			const key = s.id;
			this.buffers.set(key, []);
			this.states.set(key, { gapActive: false, lastGap: 0 });
		}

		if (this.tokens.length === 0) throw new Error('No tokens configured');

		this.connectWebSocket();
	}

	stopMonitoring() {
		if (this.ws) this.ws.close();
		this.ws = null;
		this.tokens = [];
		this.bufferSize = 0;
		this.minVolume = 0;
		this.minGap = 0;
		this.buffers.clear();
		this.states.clear();
	}

	private connectWebSocket() {
		try {
			this.ws = new WebSocket('wss://nbstream.binance.com/w3w/wsa/stream');

			this.ws.onopen = () => {
				console.debug('WebSocket connection established');
				this.sendSubscribeMessage();
				console.debug('Subscribed to token trades');
			};

			this.ws.onmessage = async event => {
				console.debug('Received WebSocket message:', event.data);
				await this.handleWebSocketMessage(event.data);
			};

			this.ws.onclose = () => {
				console.debug('WebSocket connection closed');
			};

			this.ws.onerror = error => {
				console.error('WebSocket error:', error);
			};
		} catch (error) {
			console.error('Failed to connect to WebSocket:', error);
		}
	}

	private sendSubscribeMessage() {
		if (!this.ws) throw new Error('WebSocket not connected');
		this.ws.send(
			JSON.stringify({
				method: 'SUBSCRIBE',
				params: this.tokens.map(s => `${s.id.toLowerCase()}@aggTrade`),
				id: 1,
			}),
		);
	}

	private async handleWebSocketMessage(data: any) {
		try {
			const parsed = JSON.parse(data.toString());
			if (isAggTrade(parsed)) await this.onAggTrade(parsed);
			else if (JSON.stringify(parsed) === JSON.stringify({ id: 1 }))
				console.debug('WebSocket subscription acknowledged');
			else console.error('Invalid WebSocket message:', parsed);
		} catch (error) {
			console.error('Error handling WebSocket message:', error);
		}
	}

	private async onAggTrade(trade: AggTrade) {
		const id = trade.data.s;
		const symbol = this.tokens.find(t => t.id === id)?.symbol;
		if (!symbol) return;
		const price = Number(trade.data.p);
		if (!Number.isFinite(price)) return;
		const volume = Number(trade.data.q) * price;
		if (volume < this.minVolume) return;

		const buf = this.buffers.get(id);
		if (!buf) return;
		buf.push(price);
		if (buf.length > this.bufferSize) buf.shift();
		if (buf.length < 2) return;

		let min = Infinity,
			max = -Infinity;
		for (const v of buf) {
			if (v < min) min = v;
			if (v > max) max = v;
		}

		if (!Number.isFinite(min) || min <= 0) return;
		const gap = ((max - min) / min) * 100;

		const state = this.states.get(id);
		if (!state) return;

		if (gap >= this.minGap) {
			if (state.gapActive) {
				if (gap > state.lastGap * 1.25) {
					await this.sendNotification(symbol, gap, min, max, volume);
					state.lastGap = gap;
				}
			} else {
				await this.sendNotification(symbol, gap, min, max, volume);
				state.lastGap = gap;
			}
			state.gapActive = true;
		} else {
			state.gapActive = false;
			state.lastGap = 0;
		}

		this.states.set(id, state);
	}

	private async sendNotification(
		symbol: string,
		gap: number,
		min: number,
		max: number,
		volume: number,
	) {
		if (!this.discordClient) throw new Error('Discord client not set');

		const config = configManager.getConfig();
		const channel = this.discordClient.channels.cache.get(
			config.targetChannel,
		) as TextChannel;
		if (!channel) return;

		const message = [
			'**GAP DETECTED!**',
			`- Symbol: **${symbol}**`,
			`- Gap: **${gap.toFixed(2)}%**`,
			`- Min: **${min}**`,
			`- Max: **${max}**`,
			`- Volume: **${volume.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}**`,
		].join('\n');
		await channel.send(message);
	}
}

export const wsManager = new WebSocketManager();
