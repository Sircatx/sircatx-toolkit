import { FuzzySuggestModal, Notice, Platform, TFile } from "obsidian";
import { getTranslations } from "./i18n";
import type ViewModeLockPlugin from "./main";

interface QuickSearchItem {
	file: TFile;
	searchText: string;
}

const MAX_PROPERTY_VALUE_LENGTH = 200;

class QuickSearchModal extends FuzzySuggestModal<QuickSearchItem> {
	constructor(private readonly plugin: ViewModeLockPlugin) {
		super(plugin.app);
		this.inputEl.placeholder = getTranslations().quickSearchPlaceholder;
	}

	getItems(): QuickSearchItem[] {
		const { vault, metadataCache } = this.plugin.app;
		// Apply Obsidian's own exclusions before indexing properties and pinyin.
		const cache = metadataCache as typeof metadataCache & {
			isUserIgnored?(path: string): boolean;
		};
		const files = vault.getMarkdownFiles().filter(file => !cache.isUserIgnored?.(file.path));
		return files.map((file) => {
			const frontmatter = metadataCache.getFileCache(file)?.frontmatter ?? {};
			const propertyParts: string[] = [];
			const aliases: string[] = [];

			for (const [key, rawValue] of Object.entries(frontmatter)) {
				if (key === "position" || rawValue === null || rawValue === undefined) continue;
				propertyParts.push(key);
				const values = Array.isArray(rawValue) ? rawValue : [rawValue];
				for (const value of values) {
					if (typeof value === "object") continue;
					const text = String(value).trim().slice(0, MAX_PROPERTY_VALUE_LENGTH);
					if (!text) continue;
					propertyParts.push(text);
					if (key === "aliases" || key === "alias") aliases.push(text);
				}
			}

			const pinyinSource = [file.basename, ...aliases].join(" ");
			const keys = this.plugin.getPinyinSearchKeys(pinyinSource);
			return {
				file,
				searchText: [file.basename, ...propertyParts, keys.fullPinyin, keys.initials]
					.join(" ")
					.toLowerCase()
			};
		});
	}

	getItemText(item: QuickSearchItem): string {
		return item.searchText;
	}

	renderSuggestion(match: { item: QuickSearchItem }, el: HTMLElement): void {
		el.createDiv({ cls: "suggestion-title", text: match.item.file.basename });
		el.createDiv({ cls: "suggestion-note", text: match.item.file.path });
	}

	onChooseItem(item: QuickSearchItem): void {
		void this.plugin.app.workspace.getLeaf(false).openFile(item.file, { active: true });
	}
}

export class QuickSearchManager {
	constructor(private readonly plugin: ViewModeLockPlugin) {}

	private openSidebarSearch(): boolean {
		const app = this.plugin.app as typeof this.plugin.app & {
			commands?: { executeCommandById(id: string): boolean };
		};
		if (!app.commands?.executeCommandById("global-search:open")) return false;
		this.focusSidebarSearch();
		return true;
	}

	private cancelFocus?: () => void;

	private focusSidebarSearch(): void {
		this.cancelFocus?.();
		const app = this.plugin.app as typeof this.plugin.app & {
			nativeChrome?: { searchField?: {
				focus?(input: HTMLInputElement, options: { select: boolean }): boolean;
			} };
		};
		const deadline = performance.now() + 600;
		let frame = 0;
		let stable = 0;
		const stop = () => {
			window.cancelAnimationFrame(frame);
			document.removeEventListener("visibilitychange", stop);
			window.removeEventListener("pointerdown", stop, true);
			window.removeEventListener("keydown", stop, true);
			window.removeEventListener("input", stop, true);
			this.cancelFocus = undefined;
		};
		const focus = () => {
			if (performance.now() > deadline) return stop();
			const view = app.workspace.getLeavesOfType("search")[0]?.view;
			const input = view?.containerEl.querySelector<HTMLInputElement>(
				".global-search-input-container input, input[type=search]"
			);
			// The drawer may still be mounting when the native button fires.
			if (input && input.getClientRects().length) {
				if (app.nativeChrome?.searchField?.focus?.(input, { select: false })) return stop();
				if (document.activeElement !== input) {
					stable = 0;
					input.focus({ preventScroll: true });
				}
				if (document.activeElement === input && ++stable >= 3) return stop();
			}
			if (this.cancelFocus === stop) frame = window.requestAnimationFrame(focus);
		};
		this.cancelFocus = stop;
		document.addEventListener("visibilitychange", stop);
		window.addEventListener("pointerdown", stop, true);
		window.addEventListener("keydown", stop, true);
		window.addEventListener("input", stop, true);
		focus();
	}

	private registerNativeNavbar(): void {
		// Native iOS buttons invoke this method directly, bypassing DOM clicks.
		const app = this.plugin.app as typeof this.plugin.app & {
			mobileNavbar?: { openQuickSwitcher?: () => void };
		};
		const navbar = app.mobileNavbar;
		const original = navbar?.openQuickSwitcher;
		if (!navbar || typeof original !== "function") return;

		const redirect = () => {
			if (this.plugin.settings.quickSearchReplaceMobileNavbar && this.openSidebarSearch()) return;
			original.call(navbar);
		};
		navbar.openQuickSwitcher = redirect;
		this.plugin.register(() => {
			if (navbar.openQuickSwitcher === redirect) navbar.openQuickSwitcher = original;
		});
	}

	register(): void {
		if (Platform.isMobileApp) {
			this.plugin.register(() => this.cancelFocus?.());
			let unloaded = false;
			this.plugin.register(() => { unloaded = true; });
			this.plugin.app.workspace.onLayoutReady(() => {
				if (!unloaded) this.registerNativeNavbar();
			});
		}
		this.plugin.registerDomEvent(window, "click", (event) => {
			if (!Platform.isMobileApp
				|| !this.plugin.settings.quickSearchReplaceMobileNavbar) return;

			const target = event.target;
			if (!(target instanceof Element)) return;
			const switcher = target.closest(".mobile-navbar-action-quick-switcher");
			if (!switcher) {
				// Older builds only identify the search action by its icon.
				const action = target.closest(".mobile-navbar .mobile-navbar-action");
				if (!action?.querySelector(".lucide-search")) return;
			}

			if (!this.openSidebarSearch()) return;

			event.preventDefault();
			event.stopImmediatePropagation();
		}, { capture: true });
	}

	open(): void {
		if (!this.plugin.settings.quickSearchEnabled) {
			new Notice(getTranslations().quickSearchDisabledNotice);
			return;
		}
		new QuickSearchModal(this.plugin).open();
	}
}
