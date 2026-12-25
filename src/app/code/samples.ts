import { csharp } from './samples/csharp';
import { css } from './samples/css';
import { html } from './samples/html';
import { json } from './samples/json';
import { nix } from './samples/nix';
import { python } from './samples/python';
import { rust } from './samples/rust';
import { shell } from './samples/shell';
import { typescript } from './samples/typescript';

export interface Sample {
  file: string;
  language: string;
  source: string;
}

export const SAMPLES: Sample[] = [
  { file: 'SightingStore.cs', language: 'C#', source: csharp },
  { file: 'star-catalog.ts', language: 'TypeScript', source: typescript },
  { file: 'forecast.py', language: 'Python', source: python },
  { file: 'orbit.rs', language: 'Rust', source: rust },
  { file: 'observatory.nix', language: 'Nix', source: nix },
  { file: 'night-sky.css', language: 'CSS', source: css },
  { file: 'index.html', language: 'HTML', source: html },
  { file: 'import.sh', language: 'Shell', source: shell },
  { file: 'comets.json', language: 'JSON', source: json },
];
