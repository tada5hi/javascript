import lint from '@commitlint/lint';
import load from '@commitlint/load';
import {
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';

let config: Awaited<ReturnType<typeof load>>;

beforeAll(async () => {
    config = await load({}, { file: 'src/index.ts' });
});

async function check(message: string) {
    return lint(message, config.rules, {
        plugins: config.plugins,
        parserOpts: config.parserPreset?.parserOpts,
    });
}

describe('breaking-token-spelling', () => {
    it.each([
        'fix: example\n\nBREAKING: migration',
        'fix: example\n\nDetails\n  breaking : migration',
        'feat: example\n\nDetails\n\nRefs: #10\nBREAKING: migration',
        'fix: example\n\nBREAKING CHANGE: supported\nBREAKING: misspelled',
        'fix: example\n\nDetails\r\n\tBrEaKiNg: migration',
    ])('rejects %j', async (message) => {
        const result = await check(message);

        expect(result.valid).toBe(false);

        const error = result.errors.find((entry) => entry.name === 'breaking-token-spelling');

        expect(error?.message).toContain('BREAKING CHANGE:');
        expect(error?.message).toContain('BREAKING-CHANGE:');
    });

    it.each([
        'feat: example',
        'feat!: example\n\nBREAKING CHANGE: migration',
        'feat!: example\n\nBREAKING-CHANGE: migration',
        'fix: example\n\nMention BREAKING: inside ordinary prose.',
        'fix: example\n\nBREAKING NEWS: unrelated',
        'fix: example\n\nNOT BREAKING: ordinary text',
    ])('allows %j', async (message) => {
        const result = await check(message);

        expect(result.valid).toBe(true);
    });

    it('keeps conventional rules enabled', async () => {
        const result = await check('not conventional');

        expect(result.errors.some((error) => error.name === 'type-empty')).toBe(true);
    });
});
