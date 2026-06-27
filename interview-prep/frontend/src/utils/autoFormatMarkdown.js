/**
 * Auto-format plain text to Markdown.
 *
 * Detects:
 *  - Numbered section headings  (1. JSX  →  ## 1. JSX)
 *  - Language identifiers before code  (jsx\ncode...  →  ```jsx\ncode...\n```)
 *  - Unlabelled code blocks  (consecutive code-like lines  →  fenced block)
 *  - Label patterns  (Example: / Rules: / Note:  →  - **Label:** ...)
 *  - Inline code identifiers  (React.createElement → `React.createElement`)
 */

/* ─── known language identifiers ─── */
const KNOWN_LANGUAGES = new Set([
    'javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx',
    'python', 'py', 'java', 'c', 'cpp', 'c++', 'csharp', 'cs',
    'go', 'golang', 'rust', 'ruby', 'rb', 'php', 'swift', 'kotlin',
    'scala', 'html', 'css', 'scss', 'sass', 'less', 'sql',
    'bash', 'shell', 'sh', 'zsh', 'powershell', 'ps1',
    'json', 'xml', 'yaml', 'yml', 'toml', 'ini',
    'markdown', 'md', 'text', 'txt', 'plaintext',
    'dart', 'lua', 'perl', 'r', 'matlab', 'haskell',
    'graphql', 'gql', 'dockerfile', 'makefile',
    'vue', 'svelte', 'astro', 'solidity', 'sol',
    'objective-c', 'objc', 'assembly', 'asm',
    'elixir', 'erlang', 'clojure', 'lisp', 'ocaml',
    'fsharp', 'vb', 'vbnet', 'terraform', 'tf',
    'proto', 'protobuf', 'nginx', 'apache',
]);

/* ─── heuristic: does this line look like source code? ─── */
const CODE_PATTERNS = [
    /^\s*(const|let|var|function|class|import|export|return|if|else|for|while|switch|case|try|catch|throw|new|async|await|def|fn|pub|use|package|require|module|from)\b/,
    /^\s*\/\//,                          // single-line comment
    /^\s*\/\*/,                          // multi-line comment start
    /^\s*\*\s/,                          // multi-line comment body
    /^\s*\*\//,                          // multi-line comment end
    /^\s*#\s*(include|define|import)\b/, // preprocessor / py import
    /[{};]\s*$/,                         // ends with code punctuation
    /=>\s*[{(]?\s*$/,                    // arrow function
    /\)\s*\{\s*$/,                       // opening brace
    /^\s*\}/,                            // closing brace
    /^\s*(const|let|var)\s+\w+\s*=/,     // variable declaration
    /^\s*<\w+[\s/>]/,                    // JSX / HTML tag
    /console\.\w+\(/,                    // console.*
    /document\.\w+/,                     // DOM
    /^\s*@\w+/,                          // decorator
    /^\s*#\[/,                           // Rust attribute
    /^\s*\w+\s*\([^)]*\)\s*[;{]?\s*$/,  // function call / definition
    /^\s*\.\w+\(/,                       // chained method
    /^\s*print\(/,                       // python print
    /^\s*fmt\.\w+/,                      // go fmt
    /^\s*System\.\w+/,                   // java System.*
];

function isCodeLine(line) {
    const t = line.trim();
    if (!t) return false;
    return CODE_PATTERNS.some((p) => p.test(t));
}

/* ─── label patterns (Example:, Rules:, Note: …) ─── */
const LABEL_RE =
    /^(Examples?|Rules?|Syntax|Notes?|Outputs?|Inputs?|Tips?|Warnings?|Important|Definitions?|Usage|Parameters?|Returns?|Descriptions?|Explanations?|Summary|Key\s*Points?|Advantages?|Disadvantages?|Pros?|Cons?|Features?|Benefits?|Limitations?|Steps?|Prerequisites?|Requirements?|Properties|Methods?|Overview|Concepts?|Best\s*Practices?|Common\s*Mistakes?|Performance|Complexity|Time\s*Complexity|Space\s*Complexity)\s*:\s*(.*)$/i;

/* ─── quick check: does the text already look like markdown? ─── */
function isAlreadyMarkdown(text) {
    const fences = (text.match(/```/g) || []).length;
    return fences >= 2; // at least one complete code-fence pair
}

/* ─── detect language from code content ─── */
function detectLanguage(codeLines) {
    const code = codeLines.join('\n');
    if (/<\w+[\s/>]/.test(code) || /React|jsx|className/.test(code)) return 'jsx';
    if (/def\s+\w+|print\(|^\s*from\s+\w+\s+import/m.test(code)) return 'python';
    if (/func\s+\w+|fmt\.\w+|package\s+\w+/m.test(code)) return 'go';
    if (/fn\s+\w+|let\s+mut|println!|use\s+std/m.test(code)) return 'rust';
    if (/public\s+(static\s+)?void|System\.out/m.test(code)) return 'java';
    if (/console\.\w+|const\s+\w+|let\s+\w+|var\s+\w+|=>/m.test(code)) return 'javascript';
    return 'text';
}

/* ─── code beautifier: split single-line code into multi-line ─── */
const JS_LANGS = new Set(['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx']);

/**
 * Split compressed / single-line code into readable multi-line form.
 * Also sanitizes corrupted code (backtick-wrapped tags, excess blank lines).
 */
export function beautifyCode(code, lang) {
    if (!code) return code;

    /* ── Always sanitize: fix common corruption ── */
    // Remove backtick wrapping around HTML/JSX tags inside code blocks
    // e.g. `</ul>` → </ul>  ,  `<div>` → <div>
    let sanitized = code.replace(/`(<\/?[A-Za-z][\w.-]*(?:\s+[^>]*)?\s*\/?>)`/g, '$1');
    // Collapse 2+ consecutive blank lines inside code to a single blank line
    sanitized = sanitized.replace(/\n{3,}/g, '\n\n');
    // Remove leading/trailing blank lines in code block
    sanitized = sanitized.replace(/^\n+/, '').replace(/\n+$/, '');

    const lines = sanitized.split('\n');
    const maxLineLen = Math.max(...lines.map((l) => l.length));

    // Already well-formatted: many lines AND no excessively long line → just return sanitized
    if (lines.length > 4 && maxLineLen < 120) return sanitized;

    // Short enough — no need to split
    if (sanitized.length < 80) return sanitized;

    if (JS_LANGS.has(lang)) {
        return beautifyJS(sanitized);
    }

    // Generic: split after "; "
    if (sanitized.includes('; ')) {
        return sanitized.replace(/; /g, ';\n');
    }
    return sanitized;
}

function beautifyJS(code) {
    /* ── 1. String-aware semicolon split ── */
    let output = '';
    let inStr = false;
    let strCh = '';

    for (let i = 0; i < code.length; i++) {
        const c = code[i];

        // Track strings
        if (!inStr && (c === '"' || c === "'" || c === '`')) {
            inStr = true;
            strCh = c;
        } else if (inStr) {
            if (c === '\\') {
                output += c;
                i++;
                if (i < code.length) output += code[i];
                continue;
            }
            if (c === strCh) inStr = false;
        }

        output += c;

        // After  ;  +  space  →  newline  (outside strings)
        if (!inStr && c === ';' && i + 1 < code.length && code[i + 1] === ' ') {
            output += '\n';
            i++; // skip the trailing space
        }
    }

    /* ── 2. JSX structure splits ── */
    // return ( <…  →  return (\n<…
    output = output.replace(/return\s*\(\s*(?=<)/g, 'return (\n');
    // > followed by < (sibling/child elements)
    output = output.replace(/(>)\s+(<)/g, '$1\n$2');
    // > followed by { (JSX expression child)
    output = output.replace(/(>)\s+(\{)/g, '$1\n$2');
    // } followed by < (end of expression, next element)
    output = output.replace(/(\})\s+(<)/g, '$1\n$2');
    // Closing );  on its own line
    output = output.replace(/\s*(\);)\s*$/, '\n$1');

    /* ── 3. Auto-indent ── */
    return autoIndent(output);
}

function autoIndent(code) {
    const lines = code.split('\n');
    let level = 0;

    return lines
        .map((line) => {
            const t = line.trim();
            if (!t) return '';

            // Decrease indent BEFORE printing for closing tokens
            if (/^[})\]]/.test(t) || /^<\//.test(t)) {
                level = Math.max(0, level - 1);
            }

            const indented = '  '.repeat(level) + t;

            // Count bracket balance for NEXT line
            const opens = (t.match(/[{(]/g) || []).length;
            const closes = (t.match(/[})]/g) || []).length;
            level = Math.max(0, level + opens - closes);

            // JSX opening tag (not self-closing) adds one more level
            if (/<[A-Za-z][^/>]*>$/.test(t)) level++;

            return indented;
        })
        .join('\n');
}

/**
 * Post-process markdown that ALREADY has code fences.
 * Finds each ```lang … ``` block and beautifies the code inside.
 */
export function beautifyExistingMarkdown(markdown) {
    return markdown.replace(
        /```(\w+)?\n([\s\S]*?)```/g,
        (_match, lang, code) => {
            const trimmed = code.replace(/\n$/, '');
            const pretty = beautifyCode(trimmed, lang || 'text');
            return '```' + (lang || '') + '\n' + pretty + '\n```';
        },
    );
}

/* ─── wrap code-like tokens in prose with backticks ─── */
const KNOWN_CAMEL = new Set([
    'className', 'innerHTML', 'outerHTML', 'textContent', 'innerText',
    'getElementById', 'querySelector', 'querySelectorAll', 'addEventListener',
    'createElement', 'appendChild', 'removeChild', 'replaceChild',
    'setState', 'useState', 'useEffect', 'useRef', 'useContext',
    'useReducer', 'useMemo', 'useCallback', 'useLayoutEffect',
    'componentDidMount', 'componentDidUpdate', 'componentWillUnmount',
    'forEach', 'indexOf', 'toString', 'valueOf', 'hasOwnProperty',
    'preventDefault', 'stopPropagation', 'toLowerCase', 'toUpperCase',
    'parseInt', 'parseFloat', 'setTimeout', 'setInterval', 'clearTimeout',
    'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame',
    'innerHTML', 'classList', 'dataset', 'getAttribute', 'setAttribute',
    'removeAttribute', 'getBoundingClientRect', 'offsetWidth', 'offsetHeight',
    'clientWidth', 'clientHeight', 'scrollTop', 'scrollLeft',
    'childNodes', 'parentNode', 'nextSibling', 'previousSibling',
    'firstChild', 'lastChild', 'nodeName', 'nodeType', 'nodeValue',
    'textContent', 'defaultProps', 'propTypes', 'displayName',
    'getInitialState', 'shouldComponentUpdate', 'getDerivedStateFromProps',
    'getSnapshotBeforeUpdate', 'componentDidCatch',
    'dangerouslySetInnerHTML', 'suppressContentEditableWarning',
    'onClick', 'onChange', 'onSubmit', 'onBlur', 'onFocus',
    'onKeyDown', 'onKeyUp', 'onKeyPress', 'onMouseEnter', 'onMouseLeave',
]);

function addInlineCode(text) {
    if (!text.trim()) return text;

    // 1. Dot-notation  e.g. React.createElement, console.log, process.env
    text = text.replace(
        /(?<!`)(\b[A-Za-z]\w*(?:\.\w+)+(?:\([^)]*\))?)(?!`)/g,
        '`$1`',
    );

    // 2. Known camelCase identifiers
    for (const id of KNOWN_CAMEL) {
        text = text.replace(
            new RegExp(`(?<!\`)\\b(${id})\\b(?!\`)`, 'g'),
            '`$1`',
        );
    }

    // 3. Standalone curly-brace expressions  e.g. {} or {expression}
    text = text.replace(/(?<!`)(\{[^}\n]*\})(?!`)/g, '`$1`');

    // 4. Angle-bracket tags in prose  e.g. <div>, <Component />
    text = text.replace(
        /(?<!`)(<\/?[A-Za-z][\w.-]*(?:\s+[^>]*)?\s*\/?>)(?!`)/g,
        '`$1`',
    );

    // 5. "X not Y" after an inline-code span  (use `className` not class → … not `class`)
    text = text.replace(/`([^`]+)`\s+not\s+(\w+)(?!`)/g, '`$1` not `$2`');

    return text;
}

/* ────────────────────────────────────────────
   Main entry point
   ──────────────────────────────────────────── */
export function autoFormatToMarkdown(text) {
    if (!text || !text.trim()) return text;
    if (isAlreadyMarkdown(text)) return text;

    const lines = text.split('\n');
    const result = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        /* ── empty line ── */
        if (!trimmed) {
            result.push('');
            i++;
            continue;
        }

        /* ── 1. Numbered heading  "1. JSX" ── */
        const headingMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
        if (headingMatch && !isCodeLine(trimmed)) {
            const headingText = headingMatch[2];
            const wordCount = headingText.split(/\s+/).length;

            // Peek: is the next non-empty line ALSO numbered? → list, not headings
            const nextNonEmpty = lines.slice(i + 1).find((l) => l.trim());
            const nextIsNumbered =
                nextNonEmpty && /^\d+\.\s+/.test(nextNonEmpty.trim());

            if (wordCount <= 6 && !nextIsNumbered) {
                result.push('');
                result.push(`## ${trimmed}`);
                result.push('');
                i++;
                continue;
            }
        }

        /* ── 2. Language identifier on its own line ── */
        if (KNOWN_LANGUAGES.has(trimmed.toLowerCase()) && trimmed.length < 20) {
            const lang = trimmed.toLowerCase();
            const codeLines = [];
            i++; // skip the language line

            while (i < lines.length) {
                const nextTrimmed = lines[i].trim();

                // Stop at label patterns
                if (nextTrimmed && LABEL_RE.test(nextTrimmed)) break;

                // Stop at numbered headings
                if (
                    nextTrimmed.match(/^\d+\.\s+[A-Z]/) &&
                    !isCodeLine(nextTrimmed)
                )
                    break;

                // Stop at empty line followed by non-code
                if (!nextTrimmed) {
                    let lookAhead = i + 1;
                    while (
                        lookAhead < lines.length &&
                        !lines[lookAhead].trim()
                    )
                        lookAhead++;

                    if (lookAhead < lines.length) {
                        const after = lines[lookAhead].trim();
                        if (
                            !isCodeLine(after) &&
                            !KNOWN_LANGUAGES.has(after.toLowerCase())
                        ) {
                            break;
                        }
                    } else {
                        break; // EOF
                    }
                }

                codeLines.push(lines[i]);
                i++;
            }

            // Trim trailing blanks from code block
            while (
                codeLines.length &&
                !codeLines[codeLines.length - 1].trim()
            )
                codeLines.pop();

            if (codeLines.length) {
                const raw = codeLines.join('\n');
                const pretty = beautifyCode(raw, lang);
                result.push('');
                result.push(`\`\`\`${lang}`);
                result.push(pretty);
                result.push('```');
                result.push('');
            }
            continue;
        }

        /* ── 3. Unlabelled code block (2 + consecutive code-like lines) ── */
        if (isCodeLine(trimmed)) {
            const codeLines = [lines[i]];
            let j = i + 1;

            while (j < lines.length) {
                const nt = lines[j].trim();
                if (!nt) {
                    // blank line — does code resume?
                    let la = j + 1;
                    while (la < lines.length && !lines[la].trim()) la++;
                    if (la < lines.length && isCodeLine(lines[la].trim())) {
                        codeLines.push(lines[j]);
                        j++;
                        continue;
                    }
                    break;
                }
                if (isCodeLine(nt)) {
                    codeLines.push(lines[j]);
                    j++;
                } else {
                    break;
                }
            }

            if (codeLines.length >= 2) {
                while (
                    codeLines.length &&
                    !codeLines[codeLines.length - 1].trim()
                )
                    codeLines.pop();

                const lang = detectLanguage(codeLines);
                const raw = codeLines.join('\n');
                const pretty = beautifyCode(raw, lang);
                result.push('');
                result.push(`\`\`\`${lang}`);
                result.push(pretty);
                result.push('```');
                result.push('');
                i = j;
                continue;
            }
            // single code line → fall through to regular text
        }

        /* ── 4. Label pattern  "Example:" / "Rules: ..." ── */
        const labelMatch = trimmed.match(LABEL_RE);
        if (labelMatch) {
            const label = labelMatch[1];
            const rest = labelMatch[2].trim();
            if (rest) {
                result.push(`\n- **${label}:** ${addInlineCode(rest)}`);
            } else {
                result.push('');
                result.push(`- **${label}:**`);
            }
            i++;
            continue;
        }

        /* ── 5. Sub-heading pattern  "Title" alone on a line (short, capitalized) ── */
        // e.g.  "Virtual DOM" or "Lifecycle Methods"
        // Only if surrounded by blank lines and ≤ 4 words
        if (
            trimmed.length < 40 &&
            trimmed.split(/\s+/).length <= 4 &&
            /^[A-Z]/.test(trimmed) &&
            !trimmed.includes(':') &&
            !trimmed.includes('.') &&
            i > 0 &&
            !lines[i - 1]?.trim() &&
            (i + 1 >= lines.length || !lines[i + 1]?.trim() || lines[i + 1]?.trim().length > 0)
        ) {
            // Check if next non-empty line is a paragraph (not another short title)
            const nextNE = lines.slice(i + 1).find((l) => l.trim());
            if (nextNE && nextNE.trim().split(/\s+/).length > 4) {
                result.push('');
                result.push(`### ${trimmed}`);
                result.push('');
                i++;
                continue;
            }
        }

        /* ── 6. Regular text — apply inline-code wrapping ── */
        result.push(addInlineCode(line));
        i++;
    }

    let output = result.join('\n');

    // Clean up excessive blank lines
    output = output.replace(/\n{3,}/g, '\n\n');

    return output.trim();
}

export { isAlreadyMarkdown };
