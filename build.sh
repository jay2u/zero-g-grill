# the version number lives in package.json
cat 1.html 2-sim.js 2b-music.js 3-retro.js 3b-ships.js 4-ui.js 5-modern.js 6-loop.js | sed "s/__VERSION_NO__/$(node -p "require('./package.json').version")/" > index.html
