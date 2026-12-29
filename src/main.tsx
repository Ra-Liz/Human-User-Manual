import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,ArrowRight,Clock,Layers,Printer,ArrowLeft,ShieldCheck} from 'lucide-react'
import {questions,extras,covers,lines,invites} from './content'
import printer from '../printer.svg'
import './style.css'

const split=(s:string)=>Array.from(new Intl.Segmenter().segment(s),v=>v.segment)
const key='human.manual.1'
const initial={step:-1,name:'',answers:[] as number[]}
function read():typeof initial{
 try{return JSON.parse(sessionStorage.getItem(key)||'null')||initial}catch{return initial}
}
function manual(a:number[],name:string){
 const bits=Array.from('EPSC',group=>Number(questions.filter((q,i)=>q[3][0]===group&&q[3][2+a[i]*2]==='1').length>=2))
 const index=2*bits[0]+bits[1]
 const [animal,quote]=covers[index]
 const sections=bits.map((b,i)=>lines[2*i+b])
 sections.push(['隐藏开关',extras[a[12]][1]],['请勿操作',extras[4+a[13]][1]],['可以这样找我',invites[2*bits[1]+bits[3]]])
 return {title:(name.trim()||'某某')+'人类使用手册',model:bits.join(''),animal,icon:['🐱🛏️','🦦📅','🐶🛹','🐧🚩'][index],quote,sections}
}
const note='本手册仅描述我最近的偏好。本人拥有随时改变主意的权利。'
function poster(m:ReturnType<typeof manual>){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1440
 const c=canvas.getContext('2d')!
 c.fillStyle='#fffcf0';c.fillRect(0,0,1080,1440)
 const navy='#192e49',orange='#e75122'
 function write(s:string,y:number,size:number,color=navy){
 c.fillStyle=color;c.font='bold '+size+'px sans-serif'
 let row=''
 for(const char of split(s)){
 if(c.measureText(row+char).width>900){c.fillText(row,86,y);row='';y+=size+14}
 row+=char
 }
 c.fillText(row,86,y)
 }
 write('SOMEVIBE   /   HUMAN MANUAL                 NO. '+m.model,96,32,orange)
 write(m.title,200,48)
 write(m.icon+' '+m.animal,345,75)
 write(m.quote,440,42)
 m.sections.slice(4).forEach(([h,t],i)=>{write('0'+(i+1)+'   '+h,630+i*236,36,orange);write(t,697+i*236,39)})
 write('SomeVibe    /    你这款人类呢？',1360,36)
 return canvas.toDataURL()
}
function App(){
 const [state,set]=useState(read)
 const {step,name,answers}=state
 const [busy,lock]=useState(false),[warn,warning]=useState(false),[popup,show]=useState(''),[hide,toggle]=useState(false),[image,img]=useState('')
 const update=(step:number,changes={})=>set({...state,step,...changes})
 useEffect(()=>{try{sessionStorage.setItem(key,JSON.stringify(state))}catch{warning(true)}},[state])
 useEffect(()=>{window.scrollTo(0,0);document.querySelector('h1')?.focus()},[step])
 useEffect(()=>{if(step===15){const timer=setTimeout(()=>update(16),1050);return()=>clearTimeout(timer)}},[step])
 useEffect(()=>{if(popup==='card')document.fonts.ready.then(()=>img(poster(manual(answers,hide?'':name))))},[popup,hide])
 const m=step>=15?manual(answers,name):null
 const full=m?[m.title,m.animal+' · '+m.model,m.quote,...m.sections.map(r=>r.join('｜')),note].join('\n\n'):''
 const q=questions[step]
 const choices=q?q.slice(1,3):extras.slice((step-12)*4,(step-11)*4).map(r=>r[0].slice(2))
 function choose(i:number){
 if(busy)return
 const next=[...answers];next[step]=i
 lock(true);update(step,{answers:next})
 setTimeout(()=>{lock(false);update(step+1,{answers:next})},220)
 }
 return <>
 <header><strong><BookOpen/> SomeVibe</strong><button onClick={()=>show('help')}>使用说明 <b>?</b></button></header>
 <main><article>
 <aside>HUMAN USER MANUAL <span>VOL. 01</span></aside>
 {step===-1?<div className="center">
 <img className="machine" src={printer} alt="吐出笑脸纸条的打印机"/>
 <h1 tabIndex={-1}>人类使用手册</h1>
 <p>你这款人类，怎么相处？<br/>答完 14 题，印一本给朋友的说明书。</p>
 <div className="meta"><Layers/>14 道选择题　<Clock/>约 2 分钟</div>
 <button className="primary" onClick={()=>update(0)}>开始装订 <ArrowRight/></button>
 </div>:step<14?<div>
 <progress value={step+1} max={14}/>
 <small>QUESTION　{String(step+1).padStart(2,'0')} / 14</small>
 <h1 tabIndex={-1}>{q?.[0]||['哪个瞬间让你觉得「这个人真的懂我」？','如果机身只能贴一张警告标签，你贴哪张？'][step-12]}</h1>
 {choices.map((s,i)=><button key={step+'-'+i} className={'option '+(answers[step]===i?'active':'')} onClick={()=>choose(i)}><b>{'ABCD'[i]}</b>{s}</button>)}
 <p>按最近一个月的自己来选，选更常发生的。</p>
 </div>:step===14?<div>
 <h1 tabIndex={-1}>封面上写谁的名字？</h1>
 <input aria-label="昵称" placeholder="昵称（选填，最多 12 个字）" value={name} onChange={e=>update(14,{name:split(e.target.value).slice(0,12).join('')})}/>
 <p>封面预览 · {name.trim()||'某某'}人类使用手册</p>
 <button className="primary" onClick={()=>update(matchMedia('(prefers-reduced-motion: reduce)').matches?16:15)}><Printer/>打印我的手册</button></div>:step===15?<div className="center"><img className="machine" src={printer}/><div className="print"><h2>{m!.title}</h2>{m!.model} · {m!.quote}</div><button onClick={()=>update(16)}>跳过打印</button></div>:m&&<>
 <h1 tabIndex={-1}>{m.title}</h1><small>MODEL　{m.model}</small>
 <h2>{m.icon} {m.animal}</h2><p>{m.quote}</p>
 {m.sections.map(([h,t],i)=><section key={h}><strong>0{i+1}　{h}</strong><div>{t}</div></section>)}
 <p>{note}</p>
 <button className="primary" onClick={()=>{img('');toggle(false);show('card')}}>保存分享卡</button>
 <button className="option" onClick={async()=>{try{await navigator.clipboard.writeText(full);show('ok')}catch{show('copy')}}}>复制含署名全文</button>
 <nav><button onClick={()=>update(0)}>修改答案</button><button onClick={()=>{if(confirm('请先保存手册。确定清空答案和昵称重新测试？'))set(initial)}}>重新测试</button></nav></>}
 {step>=0&&step<=14&&<button disabled={busy} onClick={()=>update(step-1)}><ArrowLeft/>{step?'上一题':'返回封面'}</button>}
 <aside className="end"><i/> SV — 001</aside>
 </article></main>
 <footer><ShieldCheck/>{warn?'浏览器存储不可用，刷新会丢失进度':'仅在当前标签页保存 · 无需登录'}</footer>
 {popup&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>show('')}>
 <nav><strong>{popup==='card'?'分享卡预览':popup==='help'?'使用说明':'复制全文'}</strong><button onClick={()=>show('')}>关闭 ×</button></nav>
 {popup==='card'?<><label><input type="checkbox" checked={hide} onChange={()=>{img('');toggle(!hide)}}/>隐藏昵称</label>{image&&<><img src={image} alt="分享卡"/><a className="primary" href={image} download="human-manual.png">下载图片（也可长按保存）</a></>}</>:popup==='help'?<p>按最近一个月的真实反应完成 14 道单选题。两项都像时，选更常发生的。可返回修改，署名选填。<br/><br/>手册只供娱乐，分享卡可以隐藏昵称。示例警告：请勿连续按下「在吗」键。</p>:popup==='ok'?'已复制含署名全文':<textarea readOnly value={full} onFocus={e=>e.target.select()}/>}
 </dialog>}
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
