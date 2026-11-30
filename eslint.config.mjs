import { defineConfig } from "eslint/config";
import oharagroup from "eslint-config-oharagroup";

export default defineConfig(
	...oharagroup.ts,
	{
		name: "loot/base",
		languageOptions: {
			parserOptions: {
				projectService: {
					allowDefaultProject: ["*.?(m|c)js", "src/index.test.js"],
					maximumDefaultProjectFileMatchCount_THIS_WILL_SLOW_DOWN_LINTING: 10,
				},
			},
		},
		rules: {
			// Disabled for camelcase in Typescript interfaces
			camelcase: "off",
			// Disabled due to too many any types in 3rd party dependencies
			"@typescript-eslint/no-unsafe-call": "off",
			// Disabled due to too many any types in 3rd party dependencies
			"@typescript-eslint/no-unsafe-member-access": "off",
			// Relaxed to allow standalone mapped types (e.g. WithStringProperties), which can't be expressed as interfaces
			"@typescript-eslint/no-type-alias": [
				"error",
				{
					allowAliases: "in-unions-and-intersections",
					allowCallbacks: "always",
					allowConditionalTypes: "always",
					allowConstructors: "always",
					allowLiterals: "in-unions-and-intersections",
					allowMappedTypes: "always",
					allowTupleTypes: "in-unions-and-intersections",
					allowGenerics: "always",
				},
			],
		},
	},
	{
		name: "loot/tests",
		files: ["**/*.test.ts", "**/mocks/**/*"],
		rules: {
			// Disable to allow Chai-as-promised assertions
			"@typescript-eslint/no-floating-promises": "off",
			// Disable to allow Chai assertions (e.g. `expect(..).to.have.been.called`)
			"@typescript-eslint/no-unused-expressions": "off",
		},
	},
);
