import { describe, it, expect } from 'vitest';
import { openDatabase } from '../db/open';
import { migrateTo, migrateToLatest } from '../db/migrate';
import { DailyLimitReached, lookUp, myMemoryFromWeb, type MyMemorySource, type RawAnswer } from './mymemory';

const answer = (...matches: [segment: string, translation: string, quality?: number | string][]): RawAnswer => ({
	responseStatus: 200,
	quotaFinished: false,
	matches: matches.map(([segment, translation, quality = 70]) => ({ segment, translation, quality }))
});

function fake(answers: Record<string, RawAnswer>): MyMemorySource & { asked: string[] } {
	const asked: string[] = [];
	return {
		asked,
		translate: async (from, text) => (asked.push(`${from} ${text}`), answers[text] ?? answer())
	};
}

const ru = { code: 'ru' };

describe('lookUp', () => {
	it('keeps the answers to the text itself, once each, in their order', async () => {
		const source = fake({
			'Дама с собачкой': answer(
				// A title quoted in a corpus, unreviewed.
				['«Дама с собачкой».', '«Baharestan». 1580s.', 0],
				['дама с собачкой', 'The Lady with the Dog'],
				['Дама с собачкой', 'the lady with the dog', '74'],
				['С собачкой ещё.', 'Also with the dog.'],
				['дама с собачкой', 'Lady with a lapdog', 74]
			)
		});
		expect(await lookUp(source, ru, { normalised: 'дама с собачкой', text: 'Дама с собачкой' })).toEqual({
			translations: ['The Lady with the Dog', 'Lady with a lapdog']
		});
		expect(source.asked).toEqual(['ru Дама с собачкой']);
	});

	it('asks for simplified Chinese', async () => {
		const source = fake({ 喜欢: answer(['喜欢', 'like']) });
		expect(await lookUp(source, { code: 'zh' }, { normalised: '喜欢', text: '喜欢' })).toEqual({ translations: ['like'] });
		expect(source.asked).toEqual(['zh-CN 喜欢']);
	});

	it('returns nothing when no answer is to the text itself', async () => {
		expect(await lookUp(fake({ кот: answer(['Кот спит.', 'The cat sleeps.']) }), ru, { normalised: 'кот', text: 'кот' })).toBeUndefined();
	});

	it("says so when the day's allowance is used up, and throws when MyMemory refuses", async () => {
		const quota = fake({ кот: { ...answer(), quotaFinished: true } });
		await expect(lookUp(quota, ru, { normalised: 'кот', text: 'кот' })).rejects.toBeInstanceOf(DailyLimitReached);
		const refused = fake({ кот: { responseStatus: 403, responseDetails: "'XX' IS AN INVALID SOURCE LANGUAGE", matches: '' } });
		await expect(lookUp(refused, ru, { normalised: 'кот', text: 'кот' })).rejects.toThrow('INVALID SOURCE LANGUAGE');
	});
});

describe('myMemoryFromWeb', () => {
	it('asks once per text, with the email when there is one, and asks again after a refusal', async () => {
		const urls: string[] = [];
		const answers = [{ ...answer(), quotaFinished: true }, answer(['кот', 'cat'])];
		const fetchFn = (async (url: string) => (urls.push(url), Response.json(answers.shift()))) as typeof fetch;
		const source = myMemoryFromWeb('me@example.com', fetchFn);
		await expect(source.translate('ru', 'кот')).rejects.toBeInstanceOf(DailyLimitReached);
		expect((await source.translate('ru', 'кот')).matches).toHaveLength(1);
		await source.translate('ru', 'кот');
		expect(urls).toHaveLength(2);
		const url = new URL(urls[0]);
		expect([url.origin + url.pathname, url.searchParams.get('q'), url.searchParams.get('langpair'), url.searchParams.get('de')]).toEqual([
			'https://api.mymemory.translated.net/get',
			'кот',
			'ru|en',
			'me@example.com'
		]);
	});

	it('leaves the email out without one, and treats HTTP 429 as the limit', async () => {
		const urls: string[] = [];
		const fetchFn = (async (url: string) => (urls.push(url), new Response('', { status: 429 }))) as typeof fetch;
		await expect(myMemoryFromWeb('', fetchFn).translate('ru', 'кот')).rejects.toBeInstanceOf(DailyLimitReached);
		expect(new URL(urls[0]).searchParams.has('de')).toBe(false);
	});
});

describe('the mymemory Source migration', () => {
	it('keeps Translations saved before it, and turns them into yours going back', async () => {
		const db = openDatabase(':memory:');
		await migrateTo(db, '0026-chapters');
		await db
			.insertInto('term')
			.values({ language_id: 1, text: 'кот', normalised: 'кот', status: 'learning1', created_at: '2026-01-05T10:00:00.000Z' })
			.execute();
		await db.insertInto('translation').values({ term_id: 1, position: 1, text: 'cat', source: 'azure' }).execute();
		await migrateToLatest(db);
		await db.insertInto('translation').values({ term_id: 1, position: 2, text: 'tomcat', source: 'mymemory' }).execute();
		const sources = () => db.selectFrom('translation').select('source').orderBy('position').execute();
		expect(await sources()).toEqual([{ source: 'azure' }, { source: 'mymemory' }]);
		await migrateTo(db, '0026-chapters');
		expect(await sources()).toEqual([{ source: 'azure' }, { source: 'you' }]);
	});
});
