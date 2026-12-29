// A path lists consecutive intersections. Each tagged road is listed once,
// with a last safe minute or the signal that allows crossings both ways.
(() => {
  'use strict';

  function district(details, paths, tagged = []) {
    const edges = [];
    for (const street of paths) {
      for (let i = 1; i < street.length; i++) {
        edges.push({a: street[i-1], b: street[i]});
      }
    }
    for (const [a,b,rule] of tagged) {
      edges.push(typeof rule === 'number' ? {a,b,until:rule} : {a,b,gate:rule});
    }
    return {...details, edges};
  }

  const levels = [
    district({
      name: "Salt Quay", title: "Two fares left",
      tip: "Tap a connected dot to drive. Collect both riders before the depot.",
      start: 18, goal: 11, switches: [], par: 7, limit: 13,
      stops: [
        {id: 13, name: "Mei", quote: "My boy still waves from the kitchen window."},
        {id: 9, name: "Jun", quote: "I saved the last warm bun for my sister."}
      ]
    }, [
      [18,19,13,14,8,9,10,11],
      [18,12,6,0,1,2,8], [12,13,7], [7,8],
      [2,3,4,5,11],
      [19,20,21,15,14], [15,16,17,11], [22,23,17]
    ]),

    district({
      name: "Mazu Wharf", title: "The rising tide",
      tip: "A road marked 4 is safe through move 4. Cross before the tide rises.",
      start: 22, goal: 6, switches: [], par: 10, limit: 14,
      stops: [
        {id: 15, name: "Lan", quote: "Dad will be shelling peas on the doorstep."},
        {id: 4, name: "Bo", quote: "I can smell A-ma's ginger soup from here."}
      ]
    }, [
      [22,16,10,11,5,4], [22,23,17,11],
      [22,21,15,9,3], [15,14,8,7,6,0,1,2,8],
      [14,13,12,18,19,20,14], [13,7]
    ], [[10,4,4],[4,3,5]]),

    district({
      name: "Lantern Hill", title: "Change the signal",
      tip: "Only matching gates open. Each visit to a switch flips all signals.",
      start: 0, goal: 23, switches: [8,22], par: 12, limit: 16,
      stops: [
        {id: 7, name: "Yi", quote: "That's our red lantern. Grandpa fixed it."},
        {id: 4, name: "Min", quote: "My cat knows the sound of this bus."},
        {id: 15, name: "An", quote: "I'll be home in time to tuck them in."}
      ]
    }, [
      [0,1,7,8,2,1], [0,6,12,13,7], [12,18,19,20,14,8],
      [3,4,10,9,15,16,22,21,15], [4,5,11,17,16]
    ], [[2,3,"B"],[20,21,"B"],[22,23,"A"]]),

    district({
      name: "Oyster Bay", title: "Across the flats",
      tip: "Check the bridge deadlines before you commit to a signal change.",
      start: 12, goal: 17, switches: [8,9], par: 15, limit: 19,
      stops: [
        {id: 20, name: "Hui", quote: "My wife still waits up after every late shift."},
        {id: 5, name: "Ren", quote: "It's my first night back since I joined the crew."},
        {id: 1, name: "Yu", quote: "I made a paper boat for my little brother."}
      ]
    }, [
      [12,6,0,1,7,13,12,18,19,20], [6,7,8,14,20],
      [2,8], [15,9,3], [9,10,16,22],
      [4,5,11,17,23,22]
    ], [[1,2,5],[20,21,"B"],[21,15,10],[15,16,"B"],[3,4,"A"],[10,11,12]]),

    district({
      name: "Beacon Point", title: "The last crossing",
      tip: "Plan your signal changes all the way to the lighthouse. Rewind any turn.",
      start: 7, goal: 22, switches: [6,14,15], par: 19, limit: 21,
      stops: [
        {id: 23, name: "Ning", quote: "See that porch light? That's my dad."},
        {id: 0, name: "Lin", quote: "My son took his first steps today. I missed it."},
        {id: 18, name: "Shan", quote: "We always split a guava before bed."},
        {id: 5, name: "Kai", quote: "Mum tied a yellow ribbon to our new gate."}
      ]
    }, [
      [7,1,0,6,12,18], [7,13,12], [1,2,8,7],
      [13,19], [20,14,8], [20,21,15,9,3,4],
      [5,11], [17,23,22], [10,4]
    ], [[18,19,7],[19,20,"B"],[8,9,"A"],[15,16,"B"],[4,5,"B"],[10,16,15],[16,17,"B"],[11,17,19]])
  ];

  function start(level) {
    return {at:level.start, t:0, gate:'A', mask:0};
  }

  function options(level, state) {
    if (state.at === level.goal || state.t >= level.limit) return [];
    const targets = [];
    const all = (1 << level.stops.length) - 1;
    for (const {a,b,gate,until} of level.edges) {
      if (a !== state.at && b !== state.at) continue;
      if (gate && gate !== state.gate) continue;
      if (until !== undefined && state.t >= until) continue;
      const to = a === state.at ? b : a;
      if (to !== level.goal || state.mask === all) targets.push(to);
    }
    return targets;
  }

  function advance(level, state, id) {
    const rider = level.stops.findIndex(stop => stop.id === id);
    const flip = level.switches.includes(id);
    return {
      at: id, t: state.t + 1,
      gate: flip ? (state.gate === 'A' ? 'B' : 'A') : state.gate,
      mask: rider < 0 ? state.mask : state.mask | (1 << rider)
    };
  }

  function move(level, state, id) {
    return options(level, state).includes(id) ? advance(level, state, id) : null;
  }

  // Floods only remove roads. Earlier arrivals with identical riders and
  // signal can always take every continuation available to a later one.
  function hint(level, state) {
    const key = s => ((s.mask * 2 + (s.gate === 'B')) * 24 + s.at);
    const seen = new Set([key(state)]);
    const queue = [{state, first:null}];
    for (let i = 0; i < queue.length; i++) {
      const cur = queue[i];
      for (const id of options(level, cur.state)) {
        const next = advance(level, cur.state, id);
        const first = cur.first ?? id;
        if (id === level.goal) return first;
        const k = key(next);
        if (seen.has(k)) continue;
        seen.add(k);
        queue.push({state:next, first});
      }
    }
    return null;
  }

  window.Lines = {levels, start, options, move, hint};
})();
