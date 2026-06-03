export interface Category {
  id: string;
  name: string;
  color: string; // Tailwind color class e.g., 'indigo', 'emerald', 'rose', etc.
}

export type BlockType = 'text' | 'note' | 'code' | 'terminal';

export interface BaseBlock {
  id: string;
  type: BlockType;
  isCollapsed?: boolean;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string; // Markdown supported
}

export type NoteType = 'info' | 'warning' | 'success' | 'error' | 'tip';

export interface NoteBlock extends BaseBlock {
  type: 'note';
  noteType: NoteType;
  title: string;
  content: string;
}

export interface CodeBlock extends BaseBlock {
  type: 'code';
  language: string;
  code: string;
  showLineNumbers?: boolean;
}

export interface TerminalBlock extends BaseBlock {
  type: 'terminal';
  command: string;
  output: string;
}

export type TutorialBlock = TextBlock | NoteBlock | CodeBlock | TerminalBlock;

export interface TutorialSection {
  id: string;
  title: string;
  blocks: TutorialBlock[];
}

export interface TutorialMetadata {
  id: string;
  title: string;
  description: string;
  category: string; // Category ID
  createdAt: number;
  updatedAt: number;
  isDraft: boolean;
}

export interface Tutorial extends TutorialMetadata {
  sections: TutorialSection[];
}
