import { FlatCompat } from '@eslint/eslintrc';
import tseslint from 'typescript-eslint';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default tseslint.config(
    {
        ignores: [
            '.next/',
            '.next/**',
            '.pi/',
            '.pi/**',
            'dist/',
            'dist/**',
            'out/',
            'out/**',
            'node_modules/',
            'node_modules/**',
            'next-env.d.ts',
            '*.cjs',
            '*.js',
        ],
    },
    ...compat.extends('next/core-web-vitals'),
    ...tseslint.configs.recommended,
    {
        rules: {
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
            ],
            'react/no-unescaped-entities': 'off',
            '@next/next/no-img-element': 'off',
        },
    },
);
