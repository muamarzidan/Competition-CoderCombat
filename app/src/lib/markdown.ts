import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import DOMPurify, { type Config } from 'dompurify';


const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code: string, lang: string): string {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      };
      return hljs.highlightAuto(code).value;
    },
  }),
);

marked.setOptions({ breaks: true, gfm: true });

const PURIFY_CONFIG: Config = {
  FORBID_TAGS: ['img', 'svg', 'picture', 'video', 'audio', 'iframe', 'embed', 'object', 'source', 'canvas'],
  FORBID_ATTR: ['src', 'srcset'],
  ALLOW_DATA_ATTR: false,
};

export function renderMarkdown(md: string): string {
  const raw = marked.parse(md) as string;
  return DOMPurify.sanitize(raw, PURIFY_CONFIG) as unknown as string;
};
