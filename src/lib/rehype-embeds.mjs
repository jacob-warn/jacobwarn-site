/* A YouTube or Spotify link on a line of its own becomes an embed.
   YouTube gets a light 'facade' (a thumbnail and play button); the real player only loads when clicked
   (see src/scripts/site.js). Spotify gets its standard lazy-loaded player. */
const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });

export default function rehypeEmbeds() {
  return tree => {
    const walk = parent => {
      parent.children = parent.children.map(node => {
        if (node.type !== 'element') return node;
        if (node.tagName === 'p') {
          const kids = node.children.filter(c => !(c.type === 'text' && !c.value.trim()));
          const only = kids.length === 1 ? kids[0] : null;
          const url = only?.type === 'element' && only.tagName === 'a' ? only.properties.href : only?.type === 'text' ? only.value.trim() : null;
          const yt = url && String(url).match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
          if (yt) {
            const id = yt[1];
            return el('div', { className: ['yt'], dataId: id }, [
              el('a', { href: `https://www.youtube.com/watch?v=${id}`, className: ['yt-link'], ariaLabel: 'Play video on YouTube' }, [
                el('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '', loading: 'lazy', width: 480, height: 360 }),
                el('span', { className: ['yt-play'], ariaHidden: 'true' }),
              ]),
            ]);
          }
          const sp = url && String(url).match(/^https:\/\/open\.spotify\.com\/(track|album|playlist|artist|episode|show)\/(\w+)/);
          if (sp) {
            return el('iframe', {
              className: ['spotify'], src: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}`, title: 'Spotify player',
              loading: 'lazy', height: sp[1] === 'track' || sp[1] === 'episode' ? 152 : 352, allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
            });
          }
          return node;
        }
        if (node.children) walk(node);
        return node;
      });
    };
    walk(tree);
  };
}
