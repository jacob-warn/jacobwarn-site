// Only the classes the story uses, scoped to its container so they can't leak into the rest of the site.
module.exports = {
  content: [__dirname + '/story.jsx'],
  important: '#fish-story-container',
  corePlugins: { preflight: false },
};
