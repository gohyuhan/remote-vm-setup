import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import {
	CustomEditor,
	parseFrontmatter,
	type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";
import type {
	AutocompleteItem,
	AutocompleteProvider,
	AutocompleteSuggestions,
} from "@earendil-works/pi-tui";

const MIDLINE_SLASH_PATTERN = /(?:^|\s)\/([^\s]*)$/;
const INLINE_COMMAND_PATTERN =
	/(^|[\s(\[{"'`])(\/(?:skill:[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+))(?=$|[\s)\]}"'`,;.!?])/g;

type SlashTokenMatch = {
	slashIndex: number;
	prefix: string;
};

type InlineCommandTarget =
	| { kind: "skill"; name: string; filePath: string }
	| { kind: "template"; filePath: string };

type EditorAutocompleteInternals = {
	requestAutocomplete(options: { force: boolean; explicitTab: boolean }): void;
};

function findSlashToken(textBeforeCursor: string): SlashTokenMatch | null {
	const match = MIDLINE_SLASH_PATTERN.exec(textBeforeCursor);
	if (!match) {
		return null;
	}
	const token = `/${match[1]}`;
	return {
		slashIndex: textBeforeCursor.length - token.length,
		prefix: token,
	};
}

function createSlashAwareProvider(base: AutocompleteProvider): AutocompleteProvider {
	const slashItems = new WeakSet<AutocompleteItem>();

	return {
		...(base.triggerCharacters ? { triggerCharacters: base.triggerCharacters } : {}),
		...(base.shouldTriggerFileCompletion
			? { shouldTriggerFileCompletion: base.shouldTriggerFileCompletion.bind(base) }
			: {}),
		async getSuggestions(
			lines: string[],
			cursorLine: number,
			cursorCol: number,
			options: { signal: AbortSignal; force?: boolean },
		): Promise<AutocompleteSuggestions | null> {
			const currentLine = lines[cursorLine] ?? "";
			const textBeforeCursor = currentLine.slice(0, cursorCol);
			const slash = findSlashToken(textBeforeCursor);
			if (slash) {
				if (slash.prefix.slice(1).includes("/")) {
					return null;
				}
				const suggestions = await base.getSuggestions(
					[slash.prefix],
					0,
					slash.prefix.length,
					{ signal: options.signal, force: false },
				);
				if (!suggestions) {
					return null;
				}
				for (const item of suggestions.items) {
					slashItems.add(item);
				}
				return { ...suggestions, prefix: slash.prefix };
			}
			return base.getSuggestions(lines, cursorLine, cursorCol, options);
		},
		applyCompletion(
			lines: string[],
			cursorLine: number,
			cursorCol: number,
			item: AutocompleteItem,
			prefix: string,
		): { lines: string[]; cursorLine: number; cursorCol: number } {
			if (!slashItems.has(item)) {
				return base.applyCompletion(lines, cursorLine, cursorCol, item, prefix);
			}
			const currentLine = lines[cursorLine] ?? "";
			const slashStart = cursorCol - prefix.length;
			if (slashStart < 0) {
				return base.applyCompletion(lines, cursorLine, cursorCol, item, prefix);
			}
			const beforeSlash = currentLine.slice(0, slashStart);
			const afterCursor = currentLine.slice(cursorCol);
			const commandName = item.value.startsWith("/") ? item.value : `/${item.value}`;
			const suffix = afterCursor.startsWith(" ") ? "" : " ";
			const newLine = `${beforeSlash}${commandName}${suffix}${afterCursor}`;
			const newLines = [...lines];
			newLines[cursorLine] = newLine;
			return {
				lines: newLines,
				cursorLine,
				cursorCol: beforeSlash.length + commandName.length + suffix.length,
			};
		},
	};
}

function isPrintableCharacter(data: string): boolean {
	return data.length === 1 && data >= " " && data !== "\x7f";
}

class InlineSlashEditor extends CustomEditor {
	private readonly providerWrappers = new WeakMap<AutocompleteProvider, AutocompleteProvider>();

	constructor(...args: ConstructorParameters<typeof CustomEditor>) {
		super(...args);
	}

	override setAutocompleteProvider(provider: AutocompleteProvider): void {
		const existing = this.providerWrappers.get(provider);
		if (existing) {
			super.setAutocompleteProvider(existing);
			return;
		}
		const wrapped = createSlashAwareProvider(provider);
		this.providerWrappers.set(provider, wrapped);
		super.setAutocompleteProvider(wrapped);
	}

	override handleInput(data: string): void {
		super.handleInput(data);
		if (!isPrintableCharacter(data) || this.isShowingAutocomplete()) {
			return;
		}
		const cursor = this.getCursor();
		const line = this.getLines()[cursor.line] ?? "";
		const textBeforeCursor = line.slice(0, cursor.col);
		const slash = findSlashToken(textBeforeCursor);
		if (!slash || slash.prefix.slice(1).includes("/")) {
			return;
		}
		const beforeSlash = textBeforeCursor.slice(0, slash.slashIndex);
		const handledByEditor = cursor.line === 0 && beforeSlash.trim() === "";
		if (handledByEditor) {
			return;
		}
		(this as unknown as EditorAutocompleteInternals).requestAutocomplete({
			force: false,
			explicitTab: false,
		});
	}
}

function substituteTemplateArgumentsWithEmptyValues(content: string): string {
	return content.replace(
		/\$\{(\d+|ARGUMENTS|@):-([^}]*)\}|\$\{@:(\d+)(?::(\d+))?\}|\$(ARGUMENTS|@|\d+)/g,
		(_match: string, defaultTarget: string | undefined, defaultValue: string | undefined) => {
			if (defaultTarget) {
				return defaultValue ?? "";
			}
			return "";
		},
	);
}

function buildInlineCommandTargets(pi: ExtensionAPI): Map<string, InlineCommandTarget> {
	const targets = new Map<string, InlineCommandTarget>();
	for (const command of pi.getCommands()) {
		if (command.source === "skill") {
			targets.set(`/${command.name}`, {
				kind: "skill",
				name: command.name.slice("skill:".length),
				filePath: command.sourceInfo.path,
			});
		} else if (command.source === "prompt") {
			targets.set(`/${command.name}`, {
				kind: "template",
				filePath: command.sourceInfo.path,
			});
		}
	}
	return targets;
}

async function readCommandFile(
	filePath: string,
	cache: Map<string, string | null>,
): Promise<string | null> {
	if (cache.has(filePath)) {
		return cache.get(filePath) ?? null;
	}
	try {
		const content = await readFile(filePath, "utf8");
		cache.set(filePath, content);
		return content;
	} catch {
		cache.set(filePath, null);
		return null;
	}
}

async function expandInlineSlashCommands(text: string, pi: ExtensionAPI): Promise<string> {
	const targets = buildInlineCommandTargets(pi);
	if (targets.size === 0) {
		return text;
	}
	const matches = [...text.matchAll(INLINE_COMMAND_PATTERN)];
	if (matches.length === 0) {
		return text;
	}
	const fileCache = new Map<string, string | null>();
	let result = "";
	let lastIndex = 0;
	for (const match of matches) {
		const boundary = match[1] ?? "";
		const token = match[2] ?? "";
		const tokenStart = (match.index ?? 0) + boundary.length;
		if (tokenStart < lastIndex) {
			continue;
		}
		const trailingPunctuation = token.match(/[.,;:!?]+$/)?.[0] ?? "";
		const commandToken = trailingPunctuation
			? token.slice(0, -trailingPunctuation.length)
			: token;
		const commandTokenEnd = tokenStart + commandToken.length;
		const target = targets.get(commandToken);
		if (!target) {
			continue;
		}
		const nextCharacter = text[commandTokenEnd] ?? "";
		const builtInHandlesLeadingCommand =
			tokenStart === 0 && (nextCharacter === "" || /\s/.test(nextCharacter));
		if (builtInHandlesLeadingCommand) {
			continue;
		}
		const rawContent = await readCommandFile(target.filePath, fileCache);
		if (rawContent === null) {
			continue;
		}
		let replacement: string;
		try {
			if (target.kind === "skill") {
				const body = parseFrontmatter(rawContent).body.trim();
				const baseDir = dirname(target.filePath);
				replacement = `<skill name="${target.name}" location="${target.filePath}">\nReferences are relative to ${baseDir}.\n\n${body}\n</skill>`;
			} else {
				const body = parseFrontmatter(rawContent).body;
				replacement = substituteTemplateArgumentsWithEmptyValues(body);
			}
		} catch {
			continue;
		}
		result += text.slice(lastIndex, tokenStart) + replacement;
		lastIndex = commandTokenEnd;
	}
	if (lastIndex === 0) {
		return text;
	}
	return result + text.slice(lastIndex);
}

export default function inlineSlashExtension(pi: ExtensionAPI): void {
	pi.on("session_start", (_event, ctx) => {
		if (!ctx.hasUI) {
			return;
		}
		ctx.ui.setEditorComponent(
			(tui, theme, keybindings) => new InlineSlashEditor(tui, theme, keybindings),
		);
	});

	pi.on("input", async (event) => {
		const expanded = await expandInlineSlashCommands(event.text, pi);
		if (expanded === event.text) {
			return { action: "continue" };
		}
		return { action: "transform", text: expanded };
	});
}
