import ts from 'typescript';

/** A compiler host that serves `files` from memory and everything else from disk. */
export function memoryHost(files: Record<string, string>): ts.CompilerHost {
	const base = ts.createCompilerHost({});

	return {
		...base,
		fileExists: (file) => file in files || base.fileExists(file),
		directoryExists: (dir) =>
			Object.keys(files).some((file) => file.startsWith(`${dir}/`)) ||
			(base.directoryExists?.(dir) ?? false),
		readFile: (file) => files[file] ?? base.readFile(file),
		getSourceFile: (file, ...rest) =>
			file in files
				? ts.createSourceFile(file, files[file], ts.ScriptTarget.ES2022)
				: base.getSourceFile(file, ...rest)
	};
}
