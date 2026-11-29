import { describe, expect, it } from 'vitest';
import { htmlToMarkdown } from '../markdown';

const CDN = 'https://cdn.example.com/assets/2026/hero-image.jpg?w=1600&auto=format';

describe('htmlToMarkdown', () => {
  it('keeps link text without the href', () => {
    const markdown = htmlToMarkdown(
      '<p>Read <a href="https://example.com/posts/very/long/slug?utm_source=feed">the follow-up</a> first.</p>',
    );

    expect(markdown).toContain('the follow-up');
    expect(markdown).not.toContain('http');
    expect(markdown).not.toContain('utm_source');
  });

  it('keeps inline formatting inside links', () => {
    const markdown = htmlToMarkdown(
      '<p><a href="https://example.com/a"><strong>release notes</strong></a></p>',
    );

    expect(markdown).toContain('**release notes**');
    expect(markdown).not.toContain('example.com');
  });

  it('keeps image alt text in a placeholder without the src', () => {
    const markdown = htmlToMarkdown(`<p><img src="${CDN}" alt=" Architecture of the pipeline "></p>`);

    expect(markdown).toContain('<img alt="Architecture of the pipeline" />');
    expect(markdown).not.toContain('cdn.example.com');
    expect(markdown).not.toContain('![');
  });

  it('keeps a bare placeholder for images without alt', () => {
    const markdown = htmlToMarkdown(`<p>Before</p><p><img src="${CDN}" alt=""></p><p>After</p>`);

    expect(markdown).not.toContain('cdn.example.com');
    expect(markdown).toBe('Before\n\n<img />\n\nAfter');
  });

  it('drops images that never got a source', () => {
    const markdown = htmlToMarkdown('<p>Before</p><p><img alt=""></p><p><img></p><p>After</p>');

    expect(markdown).toBe('Before\n\nAfter');
  });

  it('drops alt text that is really an asset url or file name', () => {
    expect(htmlToMarkdown(`<img src="${CDN}" alt="https://cdn.example.com/hero.jpg">`)).toBe('<img />');
    expect(htmlToMarkdown(`<img src="${CDN}" alt="IMG_20261129_103000.jpg">`)).toBe('<img />');
  });

  it('escapes attribute quotes in alt text', () => {
    const markdown = htmlToMarkdown(
      '<img src="hero.jpg" alt=\'The "before" & <after> states\'>',
    );

    expect(markdown).toBe('<img alt="The &quot;before&quot; &amp; &lt;after&gt; states" />');
  });

  it('keeps a media placeholder inside a link but drops the href', () => {
    const markdown = htmlToMarkdown(
      `<p>Intro</p><a href="https://social.example.com/share?s=1"><img src="${CDN}" alt=""></a>`,
    );

    expect(markdown).toBe('Intro\n\n<img />');
  });

  it('keeps video and audio placeholders', () => {
    expect(htmlToMarkdown('<video src="clip.mp4" controls></video>')).toBe('<video />');
    expect(htmlToMarkdown('<video><source src="clip.webm"><source src="clip.mp4"></video>')).toBe(
      '<video />',
    );
    expect(htmlToMarkdown('<audio controls><source src="episode.mp3"></audio>')).toBe('<audio />');
  });

  it('drops iframes and other embeds', () => {
    const markdown = htmlToMarkdown(
      '<p>Intro</p><iframe src="https://ads.example.com/frame"></iframe><embed src="x.swf">',
    );

    expect(markdown).toBe('Intro');
  });

  it('keeps figure captions around the image placeholder', () => {
    const markdown = htmlToMarkdown(
      `<figure><img src="${CDN}" alt="Chart"><figcaption>Figure 1: growth</figcaption></figure>`,
    );

    expect(markdown).toContain('<img alt="Chart" />');
    expect(markdown).toContain('Figure 1: growth');
    expect(markdown).not.toContain('cdn.example.com');
  });

  it('keeps links whose anchor text is the url itself', () => {
    const markdown = htmlToMarkdown(
      '<p>Source: <a href="https://example.com/paper.pdf">https://example.com/paper.pdf</a></p>',
    );

    expect(markdown).toContain('https://example.com/paper.pdf');
  });

  it('collapses blank lines left by removed media', () => {
    const markdown = htmlToMarkdown('<h2>Title</h2><p><img alt=""></p><p>Body text</p>');

    expect(markdown).toBe('## Title\n\nBody text');
  });

  it('keeps blank lines inside fenced code blocks', () => {
    const markdown = htmlToMarkdown('<pre><code>first\n\n\nsecond</code></pre>');

    expect(markdown).toContain('first\n\n\nsecond');
  });

  it('drops spacer and tracking images', () => {
    expect(
      htmlToMarkdown('<p>Before</p><img src="s.gif" width="0" height="1"><p>After</p>'),
    ).toBe('Before\n\nAfter');
    expect(htmlToMarkdown('<img src="pixel.gif" width="1" height="1" alt="tracker">')).toBe('');
    expect(htmlToMarkdown(`<img src="${CDN}" width="640" alt="Chart">`)).toBe(
      '<img alt="Chart" />',
    );
  });

  it('renders tables as gfm tables', () => {
    expect(
      htmlToMarkdown(
        '<table><thead><tr><th>Name</th><th>Score</th></tr></thead><tbody><tr><td>Ann</td><td>42</td></tr></tbody></table>',
      ),
    ).toBe('| Name | Score |\n| --- | --- |\n| Ann | 42 |');
  });

  it('uses the first row as the header when the table has no thead', () => {
    expect(
      htmlToMarkdown('<table><tr><th>Key</th><th>Value</th></tr><tr><td>a</td><td>1</td></tr></table>'),
    ).toBe('| Key | Value |\n| --- | --- |\n| a | 1 |');
  });

  it('treats headerless layout tables as plain containers', () => {
    const markdown = htmlToMarkdown(
      '<table><tr><td><p>First layout cell</p></td></tr><tr><td><p>Second layout cell</p></td></tr></table>',
    );

    expect(markdown).toContain('First layout cell');
    expect(markdown).toContain('Second layout cell');
    expect(markdown).not.toContain('|');
  });

  it('escapes pipes and flattens block content inside table cells', () => {
    expect(
      htmlToMarkdown(
        '<table><tr><th>A</th><th>B</th></tr><tr><td>a|b</td><td><p>one</p><p>two</p></td></tr></table>',
      ),
    ).toBe('| A | B |\n| --- | --- |\n| a\\|b | one two |');
  });

  it('keeps a table between paragraphs', () => {
    const markdown = htmlToMarkdown(
      '<p>Intro</p><table><tr><th>K</th></tr><tr><td>V</td></tr></table><p>Outro</p>',
    );

    expect(markdown).toContain('| K |');
    expect(markdown).toContain('| V |');
    expect(markdown.indexOf('Intro')).toBeLessThan(markdown.indexOf('| K |'));
    expect(markdown.indexOf('| V |')).toBeLessThan(markdown.indexOf('Outro'));
  });

  it('returns empty output for empty input', () => {
    expect(htmlToMarkdown('')).toBe('');
    expect(htmlToMarkdown('   ')).toBe('');
  });
});
