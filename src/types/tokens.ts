export interface TokenListResponse {
	code: string;
	data: Token[];
	message: string;
	messageDetail: object;
	success: boolean;
}

export type Token = {
	tokenId: string;
	chainId: string;
	chainIconUrl: string;
	chainName: string;
	contractAddress: string;
	name: string;
	symbol: string;
	iconUrl: string;
	price: string;
	percentChange24h: string;
	volume24h: string;
	marketCap: string;
	fdv: string;
	liquidity: string;
	totalSupply: string;
	circulatingSupply: string;
	holders: string;
	decimals: number;
	listingCex: boolean;
	hotTag: boolean;
	cexCoinName: string;
	canTransfer: boolean;
	denomination: number;
	offline: boolean;
	tradeDecimal: number;
	alphaId: string;
	offsell: boolean;
	priceHigh24h: string;
	priceLow24h: string;
	count24h: string;
	onlineTge: boolean;
	onlineAirdrop: boolean;
	score: number;
	cexOffDisplay: boolean;
	stockState: boolean;
	listingTime: number;
	mulPoint: number;
};
