import { parseHTML } from 'linkedom';
import { describe, expect, it } from 'vitest';
import { extractContent, type ExtractedContent } from '../extract-html';

function extract(html: string): ExtractedContent {
  const { document } = parseHTML(html);
  return extractContent(document as unknown as Document);
}

const DISCUSSION = `<!doctype html>
<html>
  <head><title>Lua as a Query Language | Example Forum</title></head>
  <body>
    <nav>Site navigation marker</nav>
    <main>
      <div class="story">
        <h1><a href="https://example.com/lua-ql">Lua as a Query Language</a></h1>
        <div class="meta">56 points by remywang 6 hours ago | 16 comments</div>
      </div>
      <table class="comment-tree">
        <tr>
          <td>
            <div class="comment">
              <div class="commtext">First comment opens with a long enough lead paragraph that the extractor should keep it even though it is a bare text node followed by more paragraphs.<p>Second paragraph of the first comment, also long enough to matter for coverage.</p><div class="reply"><a href="/reply">reply to this comment</a></div></div>
            </div>
          </td>
        </tr>
        <tr>
          <td>
            <div class="comment">
              <div class="commtext">Second comment body explains how relational predicates work in both directions and why that matters for a query language like the one in the post.</div>
            </div>
          </td>
        </tr>
        <tr>
          <td>
            <div class="comment">
              <div class="commtext">Third comment body shows a small code sample that should survive extraction as a fenced block.<pre><code>const answer = 42;
console.log(answer);</code></pre></div>
            </div>
          </td>
        </tr>
      </table>
    </main>
    <footer>Footer boilerplate marker</footer>
  </body>
</html>`;

describe('extractContent', () => {
  it('keeps the whole discussion page, including every block', () => {
    const { markdown } = extract(DISCUSSION);

    expect(markdown).toContain('Lua as a Query Language');
    expect(markdown).toContain('56 points by remywang');
    expect(markdown).toContain('First comment opens');
    expect(markdown).toContain('Second paragraph of the first comment');
    expect(markdown).toContain('Second comment body');
    expect(markdown).toContain('Third comment body');
    expect(markdown).toContain('const answer = 42;');
    expect(markdown).toContain('```');
  });

  it('drops navigation, footers and dialogs but keeps the rest of the body', () => {
    const { markdown } = extract(DISCUSSION);

    expect(markdown).not.toContain('Site navigation marker');
    expect(markdown).not.toContain('Footer boilerplate marker');
  });

  it('treats layout tables as plain containers instead of gfm tables', () => {
    const { markdown } = extract(DISCUSSION);

    expect(markdown).not.toContain('| --- |');
    expect(markdown).not.toContain('| Site navigation');
    expect(markdown).not.toMatch(/^\|/m);
  });

  it('keeps article prose and the rest of the body, dropping sidebars only', () => {
    const { markdown } = extract(`<!doctype html>
      <html>
        <head><title>Article</title></head>
        <body>
          <nav>Navigation marker</nav>
          <article>
            <h1>Article title</h1>
            <p>Alpha paragraph explains the main idea of this test article. It contains enough words for the extractor to treat it as the main content of the page rather than boilerplate.</p>
            <p>Beta paragraph adds supporting detail about how the pipeline converts HTML into Markdown. The generated output should keep headings and paragraphs intact.</p>
            <p>Gamma paragraph closes the article with a short conclusion that the model should receive inside the page context block.</p>
          </article>
          <aside>Sidebar marker with a long promotional paragraph that is not part of the article body and must stay out of the context.</aside>
          <div class="related">
            <ul>
              <li><a href="https://example.com/one">Related story number one with a long headline</a></li>
              <li><a href="https://example.com/two">Related story number two with a long headline</a></li>
            </ul>
          </div>
          <div role="dialog">Cookie consent dialog marker</div>
        </body>
      </html>`);

    expect(markdown).toContain('Alpha paragraph');
    expect(markdown).toContain('Beta paragraph');
    expect(markdown).toContain('Gamma paragraph');
    expect(markdown).toContain('Related story number one');
    expect(markdown).not.toContain('Navigation marker');
    expect(markdown).not.toContain('Sidebar marker');
    expect(markdown).not.toContain('Cookie consent dialog marker');
  });

  it('drops scripts and styles instead of leaking their text', () => {
    const { markdown } = extract(`<!doctype html>
      <html>
        <head><title>Scripts</title></head>
        <body>
          <style>.hidden { color: red; }</style>
          <script>const secret = 'hidden';</script>
          <p>Visible paragraph that should be the only content in the output.</p>
        </body>
      </html>`);

    expect(markdown).toContain('Visible paragraph');
    expect(markdown).not.toContain('secret');
    expect(markdown).not.toContain('color: red');
  });

  it('uses the document title', () => {
    expect(extract(DISCUSSION).title).toBe('Lua as a Query Language | Example Forum');
  });

  it('falls back to plain text when the body cannot be converted', () => {
    const { markdown } = extract(
      '<!doctype html><html><head><title>Short</title></head><body><p>Only a short paragraph.</p></body></html>',
    );

    expect(markdown).toContain('Only a short paragraph.');
  });

  it('returns an empty string for an empty page', () => {
    expect(extract('<!doctype html><html><head><title>Empty</title></head><body></body></html>').markdown).toBe('');
  });
});
