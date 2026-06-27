import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { beautifyCode } from '../utils/autoFormatMarkdown';

/* ── Copy button inside code blocks ── */
const CopyButton = ({ text }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            /* fallback */
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
        >
            {copied ? (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Copied!
                </>
            ) : (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                        <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                    Copy
                </>
            )}
        </button>
    );
};

/* ── Custom theme tweaks on top of oneDark ── */
const customTheme = {
    ...oneDark,
    'pre[class*="language-"]': {
        ...oneDark['pre[class*="language-"]'],
        background: '#1e1e2e',
        margin: 0,
        borderRadius: 0,
        padding: '1.25rem 1.5rem',
        fontSize: '0.875rem',
        lineHeight: '1.7',
    },
    'code[class*="language-"]': {
        ...oneDark['code[class*="language-"]'],
        background: 'transparent',
        fontSize: '0.875rem',
    },
};

/* ── Custom components for ReactMarkdown ── */
const markdownComponents = {
    code({ node, inline, className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || '');
        const rawCode = String(children).replace(/\n$/, '');

        if (!inline && (match || rawCode.includes('\n'))) {
            const language = match ? match[1] : 'text';
            // Beautify single-line code blocks
            const codeString = beautifyCode(rawCode, language);
            return (
                <div className="rounded-xl overflow-hidden border border-slate-700/50 my-6 shadow-lg">
                    {/* Header bar */}
                    <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a2e] border-b border-slate-700/50">
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                            {language}
                        </span>
                        <CopyButton text={codeString} />
                    </div>
                    {/* Code content */}
                    <SyntaxHighlighter
                        style={customTheme}
                        language={language}
                        PreTag="div"
                        codeTagProps={{
                            style: {
                                display: 'block',
                                width: '100%',
                                background: 'transparent',
                                padding: 0,
                                border: 'none',
                                borderRadius: 0,
                                fontSize: 'inherit',
                                lineHeight: 'inherit',
                            }
                        }}
                        showLineNumbers={codeString.split('\n').length > 3}
                        lineNumberStyle={{
                            color: '#4a4a6a',
                            fontSize: '0.75rem',
                            paddingRight: '1rem',
                            minWidth: '2rem',
                            userSelect: 'none',
                        }}
                        {...props}
                    >
                        {codeString}
                    </SyntaxHighlighter>
                </div>
            );
        }

        // Inline code
        return (
            <code className="px-1.5 py-0.5 rounded-md bg-slate-800 text-indigo-300 text-sm font-medium border border-slate-700/50" {...props}>
                {children}
            </code>
        );
    },

    h1({ children }) {
        return <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-8 mb-4 tracking-tight">{children}</h1>;
    },
    h2({ children }) {
        return (
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-10 mb-4 pb-2 border-b border-gray-200 dark:border-slate-700 tracking-tight">
                {children}
            </h2>
        );
    },
    h3({ children }) {
        return <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-3 tracking-tight">{children}</h3>;
    },
    h4({ children }) {
        return <h4 className="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-2">{children}</h4>;
    },

    p({ children }) {
        return <p className="text-base leading-relaxed text-gray-700 dark:text-gray-300 mb-4">{children}</p>;
    },

    ul({ children }) {
        return <ul className="list-disc list-outside ml-6 mb-4 space-y-2 text-gray-700 dark:text-gray-300">{children}</ul>;
    },
    ol({ children }) {
        return <ol className="list-decimal list-outside ml-6 mb-4 space-y-2 text-gray-700 dark:text-gray-300">{children}</ol>;
    },
    li({ children }) {
        return <li className="text-base leading-relaxed pl-1">{children}</li>;
    },

    blockquote({ children }) {
        return (
            <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-r-lg pl-4 pr-4 py-3 my-4 text-gray-700 dark:text-gray-300 italic">
                {children}
            </blockquote>
        );
    },

    a({ href, children }) {
        return (
            <a href={href} className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline" target="_blank" rel="noopener noreferrer">
                {children}
            </a>
        );
    },

    table({ children }) {
        return (
            <div className="overflow-x-auto my-6 rounded-xl border border-gray-200 dark:border-slate-700">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">{children}</table>
            </div>
        );
    },
    thead({ children }) {
        return <thead className="bg-gray-50 dark:bg-slate-800/80">{children}</thead>;
    },
    th({ children }) {
        return <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">{children}</th>;
    },
    td({ children }) {
        return <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 border-t border-gray-100 dark:border-slate-700/50">{children}</td>;
    },

    hr() {
        return <hr className="my-8 border-gray-200 dark:border-slate-700" />;
    },

    strong({ children }) {
        return <strong className="font-bold text-gray-900 dark:text-white">{children}</strong>;
    },

    img({ src, alt }) {
        return <img src={src} alt={alt} className="rounded-xl shadow-md my-6 max-w-full" />;
    },
};

/* ── Main MarkdownRenderer component ── */
const MarkdownRenderer = ({ content, className = '' }) => {
    if (!content || !content.trim()) {
        return (
            <div className="text-center py-16">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No content yet</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">This subtopic hasn't been filled in yet.</p>
            </div>
        );
    }

    return (
        <div className={`markdown-body ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

export default MarkdownRenderer;
