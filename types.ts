export enum FileType {
  TEXT = 'text',
  DOCX = 'docx',
  PDF = 'pdf'
}

export interface DocumentState {
  name: string;
  content: string;
  type: FileType;
}

// Based on the 'diff' library output
export interface DiffPart {
  value: string;
  added?: boolean;
  removed?: boolean;
  count?: number;
}

export interface MergeSegment {
  id: string;
  text: string;
  type: 'unchanged' | 'added' | 'removed';
  originalIndex?: number; // helper to track origin
}
