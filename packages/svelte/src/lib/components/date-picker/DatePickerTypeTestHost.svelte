<script lang="ts">
	import DatePicker from './DatePicker.svelte';
	import {
		createTemporalPlainDateAdapter,
		localDateAdapter,
		type DateValueAdapter
	} from '@tosic/uikit-core/date';

	type LedgerDate = { iso: string };
	type StructuralPlainDate = {
		year: number;
		month: number;
		day: number;
		calendarId: string;
	};

	const ledgerAdapter: DateValueAdapter<LedgerDate> = {
		toISO: (value) => value.iso,
		fromISO: (iso) => ({ iso })
	};
	const PlainDate = {
		from: ({ year, month, day }: { year: number; month: number; day: number }) => ({
			year,
			month,
			day,
			calendarId: 'iso8601'
		})
	};
	const temporalAdapter = createTemporalPlainDateAdapter(PlainDate);

	let iso = $state<string>();
	let legacy = $state<Date>();
	let ledgerDate = $state<LedgerDate>();
	let plainDate = $state<StructuralPlainDate>();
</script>

<DatePicker bind:value={iso} />
<DatePicker adapter={localDateAdapter} bind:value={legacy} />
<DatePicker adapter={ledgerAdapter} bind:value={ledgerDate} min={{ iso: '2026-01-01' }} />
<DatePicker adapter={temporalAdapter} bind:value={plainDate} />
