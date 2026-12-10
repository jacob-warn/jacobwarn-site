/* Turns a 5 Bullet Friday edition's Markdown into the edition layout:
   each '## heading' starts a section; the first five are numbered 1.-5. (id="bullet-1" ...),
   any later ones (like 'Opportunities') aren't, and their lists get the boxed 'opps' style.
   A horizontal rule ('---') closes the current section without drawing a line.
   Older editions (from WordPress) number their bullets in bold paragraphs instead, so numbering
   only happens when an edition has at least five '##' headings.
   Only runs on posts with `type: newsletter`; essays and music are left alone. */
export default function rehypeBullets() {
  return (tree, file) => {
    if (file.data?.astro?.frontmatter?.type !== 'newsletter') return;
    const out = [];
    let section = null, count = 0;
    const numberThem = tree.children.filter(n => n.type === 'element' && n.tagName === 'h2').length >= 5;
    const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
    for (const node of tree.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        count++;
        const numbered = numberThem && count <= 5;
        section = el('section', numbered ? { className: ['bullet'], id: `bullet-${count}` } : { className: ['bullet'] });
        if (numbered) section.children.push(el('span', { className: ['i'], ariaHidden: 'true' }, [{ type: 'text', value: `${count}.` }]));
        section.children.push(node);
        section.numbered = numbered;
        out.push(section);
        continue;
      }
      if (node.type === 'element' && node.tagName === 'hr' && section) { section = null; continue; }
      if (section) {
        if (!section.numbered && node.type === 'element' && node.tagName === 'ul') node.properties.className = ['opps'];
        section.children.push(node);
      } else out.push(node);
    }
    out.forEach(n => { if (n.numbered !== undefined) delete n.numbered; });
    tree.children = out;
  };
}
