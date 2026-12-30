import path from "node:path"
import {defineConfig} from "vite"

export default defineConfig({
	build: {
		outDir: "../dist",
		emptyOutDir: true,
		rolldownOptions: {
			// The server decides which page a visitor gets, see server/pages.ts
			input: ["main.html", "nope.html"].map(page => path.resolve(import.meta.dirname, page))
		}
	}
})
