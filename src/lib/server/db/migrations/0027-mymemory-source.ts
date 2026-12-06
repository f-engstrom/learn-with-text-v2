import type { Kysely } from 'kysely';
import { rebuild } from './0021-azure-source';

export async function up(db: Kysely<any>): Promise<void> {
	await rebuild(db, ['you', 'wiktionary', 'tutor', 'azure', 'mymemory'], 'source');
}

export async function down(db: Kysely<any>): Promise<void> {
	// Translations picked from MyMemory become yours.
	await rebuild(db, ['you', 'wiktionary', 'tutor', 'azure'], `case source when 'mymemory' then 'you' else source end`);
}
