export default {
    extends: ['@commitlint/config-conventional'],
    plugins: [{
        rules: {
            'breaking-token-spelling': (
                parsed: { body?: string | null; footer?: string | null },
                when = 'always',
            ) => {
                const hasBareToken = [parsed.body, parsed.footer].some(
                    (part) => part?.split('\n').some((line) => /^\s*BREAKING\s*:/i.test(line)),
                );

                if (when === 'never') {
                    return [hasBareToken, 'Expected a bare "BREAKING:" token.'] as const;
                }

                return [
                    !hasBareToken,
                    'Use "BREAKING CHANGE:" or "BREAKING-CHANGE:"; "BREAKING:" is not a Conventional Commits footer token and release tooling ignores it.',
                ] as const;
            },
        },
    }],
    rules: {
        'body-max-line-length': [0],
        'footer-max-line-length': [0],
        'breaking-token-spelling': [2, 'always'],
    },
};
