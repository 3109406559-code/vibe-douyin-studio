import {exec,python,jobDir} from './common.mjs';
const id=process.argv[2];
jobDir(id);
console.log(exec(python,['scripts/tts_align.py',id]).stdout);
