import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const cwd=fileURLToPath(new URL('./reference/',import.meta.url))
function run(cmd,want=0,expect){
 const [bin,...args]=cmd.split(' ')
 const r=spawnSync(bin,args,{cwd,timeout:300000,encoding:'utf8',shell:process.platform==='win32'})
 const out=(r.stdout||'')+(r.stderr||'')
 console.log('$ '+cmd)
 if(want===0)process.stdout.write(out)
 else console.log(out.match(expect)?.[0]||'未检测到指定反例')
 if(r.error||r.status!==want||expect&&!expect.test(out))throw Error(cmd+' 未达到预期退出码或输出 '+String(r.error??r.status))
 console.log('exit='+r.status+(want?' 预期反例':''))
}
const recordsOnly=process.argv.includes('--records-only')
run('node -v')
run('npm -v')
run('node ../offline.mjs')
run('npm ci')
if(!recordsOnly)run('npx playwright install chromium')
run('npm run audit:files')
run('npm run build')
if(!recordsOnly){run('npm test');run('npm run replay')}
run('npm run records')
run('npm run fault',1,/第2步 x=2 首跳 期望 36 实际 45/)
run('npm run fault:paint',1,/第2步 x=2 画面落点不符/)
run('node ../rubric/audit.mjs --missing',1,/缺失证据 rubric\/evidence\/compact-win.png/)
run('npm run audit:files')
console.log(recordsOnly?'归档复验通过，跳过浏览器安装和操作':'整体验收通过')
