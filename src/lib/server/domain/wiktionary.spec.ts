import { describe, it, expect } from 'vitest';
import { lookUp, plainText, wiktionaryFromWeb, type RawDefinitions, type WiktionarySource } from './wiktionary';

const entry = (partOfSpeech: string, ...definitions: string[]) => ({
	partOfSpeech,
	definitions: definitions.map((definition) => ({ definition }))
});

function fake(pages: Record<string, RawDefinitions>, wikitexts: Record<string, string> = {}): WiktionarySource & { asked: string[] } {
	const asked: string[] = [];
	return {
		asked,
		definitions: async (title) => (asked.push(title), pages[title]),
		wikitext: async (title) => wikitexts[title]
	};
}

const ru = { code: 'ru' };

describe('plainText', () => {
	it('removes tags, decodes entities and tidies spacing', () => {
		expect(
			plainText('to <a rel="mw:WikiLink" href="/wiki/like" title="like">like</a>; to be <b>fond</b>&nbsp;of &amp; more <span class="x"></span> ( informal ) .')
		).toBe('to like; to be fond of & more (informal).');
		expect(plainText('&#1095;&#x438;')).toBe('чи');
	});

	it('leaves out an inline style sheet', () => {
		expect(plainText('to begin<style data-mw-deduplicate="x">.mw-parser-output .tag{font-style:italic}</style> <span>[with infinitive]</span>')).toBe(
			'to begin [with infinitive]'
		);
	});
});

describe('lookUp', () => {
	it("returns the definitions in the Language's section only", async () => {
		const source = fake({
			люблю: { uk: [entry('Verb', 'Ukrainian')], ru: [entry('Verb', 'first-person singular of <i>любить</i>', '')] }
		});
		expect(await lookUp(source, ru, { normalised: 'люблю', text: 'Люблю' })).toEqual({
			title: 'люблю',
			entries: [{ partOfSpeech: 'Verb', definitions: ['first-person singular of любить'] }]
		});
	});

	it('lists a definition once when two senses read the same', async () => {
		const source = fake({ мышь: { ru: [entry('Noun', 'mouse', '<i>mouse</i>', 'computer mouse')] } });
		expect((await lookUp(source, ru, { normalised: 'мышь', text: 'мышь' }))?.entries[0].definitions).toEqual(['mouse', 'computer mouse']);
	});

	it('looks Bosnian up under Serbo-Croatian', async () => {
		const source = fake({ knjiga: { sh: [entry('Noun', 'book')], other: [] } });
		expect((await lookUp(source, { code: 'bs' }, { normalised: 'knjiga', text: 'knjiga' }))?.entries[0].definitions).toEqual(['book']);
	});

	it('falls back to the text as written, e.g. for names', async () => {
		const source = fake({ Москва: { ru: [entry('Proper noun', 'Moscow')] } });
		expect((await lookUp(source, ru, { normalised: 'москва', text: 'Москва' }))?.title).toBe('Москва');
		expect(source.asked).toEqual(['москва', 'Москва']);
	});

	it('follows a simplified Chinese page to its traditional form', async () => {
		const source = fake({ 喜歡: { zh: [entry('Verb', 'to like')] } }, { 喜欢: '==Chinese==\n{{zh-see|喜歡}}' });
		expect(await lookUp(source, { code: 'zh' }, { normalised: '喜欢', text: '喜欢' })).toEqual({
			title: '喜歡',
			entries: [{ partOfSpeech: 'Verb', definitions: ['to like'] }]
		});
	});

	it("offers the page's Etymology in the Language as Origins", async () => {
		const source = fake({ вокзал: { ru: [entry('Noun', 'station')] } }, { вокзал: '==Russian==\n===Etymology===\n{{bor+|ru|en|Vauxhall}}.\n===Noun===\n' });
		expect((await lookUp(source, ru, { normalised: 'вокзал', text: 'вокзал' }))?.etymologies).toEqual([
			{ heading: 'Etymology', links: [{ kind: 'loanword', language: 'English', word: 'Vauxhall' }], note: 'Borrowed from English Vauxhall.' }
		]);
	});

	describe('a form of another word', () => {
		const glossary = (word: string) => `<a rel="mw:WikiLink" href="/wiki/Appendix:Glossary#${word}" title="Appendix:Glossary">${word}</a>`;
		const link = (title: string, written: string) =>
			`<span class="form-of-definition-link"><i class="Cyrl mention" lang="ru"><a rel="mw:WikiLink" href="/wiki/${title}#Russian" title="${title}">${written}</a></i> <span class="mention-gloss-paren annotation-paren">(</span><span class="mention-tr tr Latn">x</span><span class="mention-gloss-paren annotation-paren">)</span></span>`;
		const forms = (...words: string[]) => `<span class="form-of-definition use-with-mention">${words.map(glossary).join(' ')}</span>`;

		it("offers an inflection's word as the Parent, with its forms and that word's meanings", async () => {
			const source = fake({
				спецовки: {
					ru: [
						entry(
							'Noun',
							`<span class="form-of-definition use-with-mention">inflection of ${link('спецовка', 'спецо́вка')}:</span><ol><li>${forms('genitive', 'singular')}</li>\n<li>${forms('nominative', 'plural')}</li></ol>`,
							// The API lists the forms again, on their own.
							forms('genitive', 'singular'),
							forms('nominative', 'plural')
						)
					]
				},
				спецовка: { ru: [entry('Noun', 'work clothes')] }
			});
			expect(await lookUp(source, ru, { normalised: 'спецовки', text: 'спецовки' })).toEqual({
				title: 'спецовки',
				entries: [
					{
						partOfSpeech: 'Noun',
						definitions: [],
						formOf: [
							{
								parent: 'спецовка',
								written: 'спецо́вка',
								forms: ['genitive singular', 'nominative plural'],
								entries: [{ partOfSpeech: 'Noun', definitions: ['work clothes'] }]
							}
						]
					}
				]
			});
		});

		it('reads the forms written before "of", beside the meanings of the word itself', async () => {
			const source = fake({
				привыкший: {
					ru: [
						entry('Participle', `<span class="form-of-definition use-with-mention">${glossary('past')} ${glossary('participle')} of ${link('привыкнуть', 'привы́кнуть')}</span>`),
						entry('Adjective', 'accustomed')
					]
				},
				привыкнуть: { ru: [entry('Verb', 'to get used to')] }
			});
			expect((await lookUp(source, ru, { normalised: 'привыкший', text: 'привыкший' }))?.entries).toEqual([
				{
					partOfSpeech: 'Participle',
					definitions: [],
					formOf: [{ parent: 'привыкнуть', written: 'привы́кнуть', forms: ['past participle'], entries: [{ partOfSpeech: 'Verb', definitions: ['to get used to'] }] }]
				},
				{ partOfSpeech: 'Adjective', definitions: ['accustomed'] }
			]);
		});

		it("keeps to the Parent's meanings of the same part of speech, when it has some", async () => {
			const source = fake({
				стали: { ru: [entry('Verb', `<span class="form-of-definition use-with-mention">${glossary('past')} of ${link('стать', 'стать')}</span>`)] },
				стать: { ru: [entry('Verb', 'to become'), entry('Noun', 'build')] }
			});
			const [verb] = (await lookUp(source, ru, { normalised: 'стали', text: 'стали' }))!.entries;
			expect(verb.formOf?.[0].entries).toEqual([{ partOfSpeech: 'Verb', definitions: ['to become'] }]);
		});

		it("still offers the Parent when its meanings can't be read", async () => {
			const source = fake({ стали: { ru: [entry('Verb', `<span class="form-of-definition use-with-mention">${glossary('past')} of ${link('стать', 'стать')}</span>`)] } });
			source.definitions = async (title) => {
				if (title === 'стать') throw new Error('Wiktionary answered 429');
				return { ru: [entry('Verb', `<span class="form-of-definition use-with-mention">${glossary('past')} of ${link('стать', 'стать')}</span>`)] };
			};
			const [verb] = (await lookUp(source, ru, { normalised: 'стали', text: 'стали' }))!.entries;
			expect(verb.formOf).toEqual([{ parent: 'стать', written: 'стать', forms: ['past'], entries: [] }]);
		});
	});

	it('returns nothing when no page has the Language', async () => {
		expect(await lookUp(fake({ кот: { uk: [entry('Noun', 'x')] } }), ru, { normalised: 'кот', text: 'кот' })).toBeUndefined();
	});
});

describe('wiktionaryFromWeb', () => {
	it('asks once per page, with a User-Agent, and treats 404 as no page', async () => {
		const urls: string[] = [];
		const fetchFn = (async (url: string, init?: RequestInit) => {
			urls.push(url);
			expect(new Headers(init?.headers).get('User-Agent')).toContain('Reader');
			return url.includes('missing') ? new Response('', { status: 404 }) : Response.json({ ru: [] });
		}) as typeof fetch;
		const source = wiktionaryFromWeb(fetchFn);
		expect(await source.definitions('в течение')).toEqual({ ru: [] });
		await source.definitions('в течение');
		expect(await source.definitions('missing')).toBeUndefined();
		expect(urls).toEqual([
			'https://en.wiktionary.org/api/rest_v1/page/definition/%D0%B2_%D1%82%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5',
			'https://en.wiktionary.org/api/rest_v1/page/definition/missing'
		]);
	});
});
