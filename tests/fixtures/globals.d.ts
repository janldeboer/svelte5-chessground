import type { Api } from '../../src/lib';
import type { ChessgroundProps } from '../../src/lib/chessground-props';

declare global {
	interface Window {
		listenerCount?: () => number;
		harness: {
			readonly api: Api | undefined;
			retired: Api[];
			moves: string[];
			setProps(patch: ChessgroundProps): Promise<void>;
			removeProp(key: keyof ChessgroundProps): Promise<void>;
			callback(which?: 'first' | 'second'): Promise<void>;
			mount(value: boolean): Promise<void>;
		};
	}
}
