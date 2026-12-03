/* CEH Atlas registry.
   Content files call ATLAS.section({...}) to add a "line" of lessons.
   A future track (SOC analyst, blue team...) is just another set of sections
   with a different `track` id, plus an entry in js/content/tracks.js. */
window.ATLAS = {
  sections: [],      // ordered lines on the map
  lessons: {},       // id -> lesson
  order: [],         // lesson ids in reading order
  mocks: [],         // mock interview scenarios
  commands: {},      // command library groups
  tracks: [],        // track registry
  widgets: {},       // interactive widgets by name
  pages: {},         // extra routes (#/tools, #/owasp, #/news, #/mock) registered by pages.js / interview.js
  ui: {},            // shared render helpers, filled in by app.js
  tools: [], toolCats: [], owasp: [], events: [],
  section(sec) {
    sec.track = sec.track || 'ceh';
    sec.lessons.forEach(l => {
      l.section = sec.id;
      this.lessons[l.id] = l;
      this.order.push(l.id);
    });
    this.sections.push(sec);
  }
};
