export interface AggTrade {
	stream: string;
	data: {
		E: number;
		T: number;
		a: number;
		e: string;
		f: number;
		l: number;
		m: boolean;
		p: string;
		q: string;
		s: string;
	};
}

export function isAggTrade(data: any): data is AggTrade {
	return (
		'stream' in data &&
		'data' in data &&
		'E' in data.data &&
		'T' in data.data &&
		'a' in data.data &&
		'p' in data.data &&
		'q' in data.data &&
		's' in data.data
	);
}
