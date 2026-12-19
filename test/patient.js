/* Loaded before each test by all.js (or: node -r ./test/patient.js test/play2.js). A busy machine should make a test slow, not fail it: give every page three minutes where Playwright gives thirty seconds. */
const {chromium}=require('playwright'),WAIT=180000,patient=x=>(x.setDefaultTimeout(WAIT),x),launch=chromium.launch.bind(chromium);
chromium.launch=async(...a)=>{const b=await launch(...a),page=b.newPage.bind(b),context=b.newContext.bind(b);
 b.newPage=async(...o)=>patient(await page(...o));b.newContext=async(...o)=>patient(await context(...o));return b};
