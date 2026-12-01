import { Editor, Plugin } from 'obsidian';
import { webFrame } from 'electron';

export default class PinyinReplacer extends Plugin {

	async onload() {
		console.log('loading in pinyin replacer');

		const sBItem = this.addStatusBarItem().createEl("span");
		sBItem.createEl("span", { text: "ā á ǎ à" });

		this.addCommand({
			id: "remove-tone",
			name: "Remove tone",
			hotkeys: [{ modifiers: ["Alt"], key: "r" }],
			callback: () => {
				return this.replaceFocusedTone(0);
			}
		});

		this.addCommand({
			id: "replace-first-tone",
			name: "Replace first tone",
			hotkeys: [{ modifiers: ["Alt"], key: "1" }],
			callback: () => {
				return this.replaceFocusedTone(1);
			}
		});

		this.addCommand({
			id: "replace-second-tone",
			name: "Replace second tone",
			hotkeys: [{ modifiers: ["Alt"], key: "2" }],
			callback: () => {
				return this.replaceFocusedTone(2);
			}
		});

		this.addCommand({
			id: "replace-third-tone",
			name: "Replace third tone",
			hotkeys: [{ modifiers: ["Alt"], key: "3" }],
			callback: () => {
				return this.replaceFocusedTone(3);
			}
		});

		this.addCommand({
			id: "replace-fourth-tone",
			name: "Replace fourth tone",
			hotkeys: [{ modifiers: ["Alt"], key: "4" }],
			callback: () => {
				return this.replaceFocusedTone(4);
			}
		});

	}

	async onunload() {
		console.log('unloading in pinyin replacer');

	}

	private replaceFocusedTone(tone: number) {
		const editor = this.app.workspace.activeEditor?.editor;

		if (editor?.hasFocus()) {
			this.replaceEditorTone(tone, editor);
			return;
		}

		const el = activeDocument.activeElement;
		if (!el || !el.instanceOf(HTMLElement)) return;

		if (el.instanceOf(HTMLInputElement) || el.instanceOf(HTMLTextAreaElement)) {
			this.replaceInputTone(tone, el);
			return;
		}

		if (el.isContentEditable) {
			this.replaceContentEditableTone(tone, el);
			return;
		}
	}

	private getCharacterBeforeCursor(editor: Editor) {
		const lines = editor.getValue().split(/\r\n|\n|\r/);
		const cursor = editor.getCursor();
		let lastChar;
		if (cursor.ch > 0) {
			lastChar = lines[cursor.line][cursor.ch - 1];
		} else {
			lastChar = lines[cursor.line][cursor.ch];
		}
		return lastChar;
	}

	private replaceEditorTone(tone: number, editor: Editor) {
		const lastChar = this.getCharacterBeforeCursor(editor);
		const pinyinTone = this.getTonedVowel(lastChar, tone);

		if (pinyinTone) {
			const cursorPos = editor.getCursor();
			if (cursorPos.ch) {
				editor.replaceRange(pinyinTone, { line: cursorPos.line, ch: cursorPos.ch - 1 }, cursorPos);
			} else {
				editor.replaceRange(pinyinTone, cursorPos, { line: cursorPos.line, ch: cursorPos.ch + 1 });
			}
		}
	}

	private replaceInputTone(tone: number, el: HTMLInputElement | HTMLTextAreaElement) {
		const { value, selectionStart, selectionEnd } = el;
		if (selectionStart === null || selectionStart !== selectionEnd) {
			return;
		}

		const start = selectionStart - 1;
		const pinyinTone = this.getTonedVowel(value.charAt(start), tone);
		if (pinyinTone) {
			el.setSelectionRange(start, selectionStart);
			webFrame.insertText(pinyinTone);
		}
	}

	private replaceContentEditableTone(tone: number, el: HTMLElement) {
		const selection = el.ownerDocument.getSelection();
		const node = selection?.focusNode;
		if (!selection?.isCollapsed || !node || !el.contains(node)) {
			return;
		}

		const caret = selection.getRangeAt(0).cloneRange();
		selection.modify("extend", "backward", "character");

		const start = selection.focusNode;
		if (start && el.contains(start)) {
			const pinyinTone = this.getTonedVowel(selection.toString(), tone);
			if (pinyinTone) {
				webFrame.insertText(pinyinTone);
				return;
			}
		}

		selection.removeAllRanges();
		selection.addRange(caret);
	}

	private getTonedVowel(character: string, tone: number) {
		const vowelIndex = this.vowelMatrix.findIndex(row => row.includes(character.toLowerCase()));

		if (vowelIndex !== -1) {
			return this.vowelMatrix[vowelIndex][tone];
		}
	}

	private readonly vowelMatrix = [
		['a', 'ā', 'á', 'ǎ', 'à'],
		['e', 'ē', 'é', 'ě', 'è'],
		['i', 'ī', 'í', 'ǐ', 'ì'],
		['o', 'ō', 'ó', 'ǒ', 'ò'],
		['u', 'ū', 'ú', 'ǔ', 'ù'],
		['v', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
	];

}