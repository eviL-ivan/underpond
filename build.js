import {mkdirSync,cpSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files=['index.html','game.webmanifest','style.css','main.js','icons.js','audio.js','art.js','game.js','rules.js','save.js','content.js','world.js',...readdirSync('assets').map(x=>'assets/'+x)]
const hash=createHash('sha256')
mkdirSync('dist/assets',{recursive:true})
for(const file of files){hash.update(readFileSync(file));cpSync(file,'dist/'+file)}
writeFileSync('dist/sw.js',readFileSync('sw.js','utf8').replace('development',hash.digest('hex').slice(0,14)).replace('/*assets*/',JSON.stringify(files).slice(1,-1)))
