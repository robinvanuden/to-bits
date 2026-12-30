import typescriptEslint from "@typescript-eslint/eslint-plugin"
import globals from "globals"
import tsParser from "@typescript-eslint/parser"
import path from "node:path"
import {fileURLToPath} from "node:url"
import js from "@eslint/js"
import {FlatCompat} from "@eslint/eslintrc"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const compat = new FlatCompat({
	baseDirectory: __dirname,
	recommendedConfig: js.configs.recommended,
	allConfig: js.configs.all
})

export default [
	...compat.extends("eslint:recommended", "plugin:@typescript-eslint/recommended"),
	{
		plugins: {
			"@typescript-eslint": typescriptEslint,
		},

		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},

			parser: tsParser,
			ecmaVersion: "latest",
			sourceType: "module",
		},

		rules: {
			indent: ["error", "tab"],
			"linebreak-style": ["error", "unix"],
			quotes: ["error", "double"],
			semi: ["error", "never"],
			"no-unused-vars": "off",

			"@typescript-eslint/no-unused-vars": ["error", {
				argsIgnorePattern: "^_",
				varsIgnorePattern: "^_",
				caughtErrorsIgnorePattern: "^_",
			}],
		},
	},
	// Imports only go one way: socket -> game -> repository, world and entities
	{
		files: ["server/{entities,repository,world}/**/*.ts"],
		ignores: ["**/*.test.ts"],
		rules: {
			"no-restricted-imports": ["error", {
				patterns: [{
					group: ["**/game", "**/socket/*"],
					message: "Pass what you need as a parameter instead, this import would create a cycle.",
				}],
			}],
		},
	},
	{
		files: ["server/game.ts"],
		rules: {
			"no-restricted-imports": ["error", {
				patterns: [{
					group: ["**/socket/*"],
					message: "Return a GameEvent instead, the socket layer sends it.",
				}],
			}],
		},
	},
]