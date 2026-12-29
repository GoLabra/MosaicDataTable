import { useSyncExternalStore } from "react";
import type { Listener } from "../types/table-types";

export interface FilterRowStore {
	subscribeKey: (key: string, listener: Listener) => () => void;
	getSnapshot: () => Filter;
	getFilter: (key: string) => FilterValue | null | undefined;
	setFilter: (key: string, filter: FilterValue) => void;
	clear: (key?: string) => void;
}
export function createFilterRowStore<T>(initialFilter?: Filter): FilterRowStore {

	const store = new Map<string, FilterValue>(); 

	if(initialFilter){
		Object.entries(initialFilter).forEach(([key, value]) => {
			store.set(key, value);
		});
	}
	const listenersByKey = new Map<string, Set<Listener>>();

	const notifyKey = (key: string) => {
		const ls = listenersByKey.get(key);
		if (!ls) {
			return;
		}
		ls.forEach((l) => l());
	};

	const notifyAll = () => {
		for (const listeners of listenersByKey.values()) {
			listeners.forEach((l) => l());
		}
	};
	
	const api = {
		subscribeKey(key: string, listener: Listener) {
			let set = listenersByKey.get(key);
			if (!set) {
				set = new Set();
				listenersByKey.set(key, set);
			}
			set.add(listener);
			return () => {
			  const s = listenersByKey.get(key);
			  if (!s) {
				return;
			  }
			  s.delete(listener);
			  if (s.size === 0) {
				listenersByKey.delete(key);
			  }
			};
		  },
		  getSnapshot() {
			return Object.fromEntries(store.entries());
		  },
		  getFilter(key: string) {
			return store.get(key);
		  },
		  setFilter(key: string, filter: FilterValue) {
			store.set(key, filter);
			notifyKey(key);
		  },
		  clear(key?: string){
			if(key){
				store.delete(key);
				notifyKey(key);
				return;
			}

			store.clear();
			notifyAll();
		  }
	};

	return api;
}

export function useRowFilter<T = any>(store: FilterRowStore, key: string): FilterValue<T> | null | undefined {
	return useSyncExternalStore(
	  (notify) => store.subscribeKey(key, notify),
	  () => {
		const val = store.getFilter(key);
		return val;
	  },	
	  () => null
	);
  }

export const DefaultStringFilterOptions: {
    operators: ColumnDefFilter['operators'],
    defaultOperator: string
} = {
    operators: [
        { value: 'contains', label: 'Contains', iconText: '∗' },
        { value: 'starts-with', label: 'Starts With', iconText: '∗[' },
        { value: 'ends-with', label: 'Ends With', iconText: ']∗' },
        { value: 'equals', label: 'Equals', iconText: '=' },
    ],
    defaultOperator: 'contains'
}

export const DefaultNumberDateFilterOptions: {
    operators:ColumnDefFilter['operators'],
    defaultOperator: string
 } = {
    operators: [
        { value: 'less-than', label: 'Less Than', iconText: '<' },
        { value: 'less-or-equal-than', label: 'Less or Equal Than', iconText: '<=' },
        { value: 'bigger-than', label: 'Bigger Than', iconText: '>' },
        { value: 'bigger-or-equal-than', label: 'Bigger or Equal Than', iconText: '>=' },
        { value: 'equals', label: 'Equals', iconText: '=' },
    ],
    defaultOperator: 'less-or-equal-than'
}

export interface ColumnDefFilterTypeOverrides { }

export interface IColumnDefFilter {
    type: 'string' | 'number' | 'date' | 'time' | 'datetime' | 'boolean' | keyof ColumnDefFilterTypeOverrides,
    operators?: { value: string, label: string, iconText?: string }[],
    defaultOperator?: string
}

export type ColumnDefFilter = IColumnDefFilter | {
    type: 'select',
    selectOptions?: { value: string | number, label: string }[]
    
    operators?: { value: string, label: string, iconText?: string }[],
    defaultOperator?: string,
};

export type FilterValue<T = any> = {
    operator: string,
    value: T
}
export type Filter<T = any> = Record<string, FilterValue<T>>
