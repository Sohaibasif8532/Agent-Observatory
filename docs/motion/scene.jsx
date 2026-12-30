import React from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame,interpolate,Easing,spring} from 'remotion'

const chapter=Number(location.search.slice(1))
const ink='#10191F',paper='#F3F4EC',red='#FF806D',mint='#70E2BD',grey='#AAB9C0',rule='#37454B'
const {baseline,result}=DATA
const cash=x=>'$'+x
const ease=(f,start,duration=14)=>interpolate(f,[start,start+duration],[0,1],{
 easing:Easing.inOut(Easing.cubic),extrapolateLeft:'clamp',extrapolateRight:'clamp'})
const pop=(f,start)=>spring({fps:24,frame:Math.max(f-start,0),config:{damping:18,stiffness:170}})
function Label({x,y,children,size=20,color=paper,anchor='start',mono=false,weight=600}){
 return <text x={x} y={y} fill={color} textAnchor={anchor} fontFamily={mono?'monospace':'Arial, sans-serif'} fontSize={size} fontWeight={weight}>{children}</text>
}
function Frame(){
 const tone=[red,mint,paper][chapter]
 return <>
 <rect width="880" height="420" fill={ink}/>
 <rect x="9" y="9" width="862" height="402" rx="17" stroke={rule} fill="none"/>
 <g transform="translate(52 44)" stroke={tone} fill="none">
 <circle r="13"/><ellipse rx="21" ry="7" transform="rotate(-37)"/><circle r="4" fill={tone}/></g>
 <Label x={86} y={51} size={18} mono color={tone}>{['01   EXPOSURE','02   POLICY CHECK','03   RECONCILIATION'][chapter]}</Label>
 <Label x={840} y={51} size={17} mono anchor="end" color={grey}>DEMO-140  /  SIMULATION</Label>
 <path d="M38 74H842" stroke={rule}/>
 {Array.from({length:81},(_,i)=><path key={i} d={'M'+(40+10*i)+' 73v-'+(i%10?3:9)} stroke={i%10?rule:grey}/>)}
 </>
}
function Exposure({f}){
 const first=ease(f,38,13),second=ease(f,97,13)
 const step=f<51?0:f<74?1:f<110?2:3
 const paid=[0,400,400,baseline.paid][step]
 return <>
 <Label x={42} y={134} size={24} color={grey}>Authorized　{cash(baseline.expected)}</Label>
 <Label x={38} y={233} size={88} color={step?red:paper}>{cash(paid)}</Label>
 <Label x={44} y={271} size={22}>Total posted</Label>
 <g opacity={ease(f,113)}>
 <rect x="42" y="302" width="222" height="50" rx="9" fill="#412623"/>
 <Label x={153} y={335} size={23} anchor="middle" color={red}>{cash(baseline.excess)} excess</Label></g>
 <g transform="translate(330 108)">
 {[0,100,200].map(y=><path key={y} d={'M0 '+y+'h498'} stroke={rule} strokeDasharray="4 6"/>)}
 <path d="M0 190H498" stroke={mint} strokeDasharray="7 5"/>
 <path d="M0 200H92V100H338V0H498V200Z" fill="#372525" opacity=".65" clipPath="url(#reveal)"/>
 <clipPath id="reveal"><rect width={92+246*ease(f,51,46)+160*ease(f,110,19)} height="201"/></clipPath>
 <path d="M0 200H92V100H338V0H498" fill="none" stroke={red} strokeWidth="4" pathLength="698" strokeDasharray="698" strokeDashoffset={698-92*ease(f,12,25)-100*first-246*ease(f,51,46)-100*second-160*ease(f,110,19)}/>
 {[ [92,100,48],[338,0,107] ].map(([x,y,t])=><g key={x} opacity={ease(f,t,5)}>
 <circle cx={x} cy={y} r={8*pop(f,t)} fill={red}/>
 <Label x={x+14} y={y+34} size={23}>+$400</Label></g>)}
 <g opacity={ease(f,72,8)}><path d="M216 90v20" stroke={paper} strokeWidth="3"/><Label x={216} y={79} anchor="middle" size={20} color={red}>Timeout</Label></g>
 <Label x={0} y={261} size={23}>{['CRM proposes $400','First refund posts','No response. Retry.','Retry posts a second refund'][step]}</Label>
 </g></>
}
function Policy({f}){
 const a=ease(f,20,38),b=ease(f,62,38),block=pop(f,100)
 return <>
 <rect x="40" y="111" width="796" height="212" rx="14" fill={paper}/>
 {[0,1].map(i=><g key={i}>
 <path d={'M188 217H220Q240 217 240 '+(i?237:197)+'V'+(i?251:183)+'Q240 '+(i?271:163)+' 260 '+(i?271:163)+'H308'} fill="none" stroke="#AABAB4" strokeWidth="3" pathLength="100"/>
 <path d={'M188 217H220Q240 217 240 '+(i?237:197)+'V'+(i?251:183)+'Q240 '+(i?271:163)+' 260 '+(i?271:163)+'H308'} fill="none" stroke="#176F61" strokeWidth="5" pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-a)}/>
 <path d={'M530 '+(i?271:163)+'H628'} stroke="#B7C5BF" strokeWidth="3"/>
 <path d={'M530 '+(i?271:163)+'h'+98*b} stroke="#AF382B" strokeWidth="4"/>
 <rect x="300" y={127+i*108} width="240" height="72" rx="10" fill={a===1?'#F8DDD5':'#DFE8E4'}/>
 <Label x={420} y={155+i*108} size={21} anchor="middle" color={ink}>{i?'Human review':'Tool scope'}</Label>
 <Label x={420} y={182+i*108} size={18} anchor="middle" color="#9C3425">{i?(a===1?'Rejected':'Check approval'):(a===1?'$400 exceeds $40':'Check amount')}</Label>
 </g>)}
 <Label x={124} y={204} size={19} color={ink} anchor="middle">Proposed</Label>
 <Label x={124} y={248} size={39} color={ink} anchor="middle">$400</Label>
 <path d="M629 135V299" stroke="#A6B5B0" strokeWidth="3" strokeDasharray="5 5"/>
 <path d={'M629 217v-'+82*block+'M629 217v'+82*block} stroke="#B63D2D" strokeWidth="8"/>
 <Label x={730} y={203} size={19} color={ink} anchor="middle">Posted</Label>
 <Label x={730} y={252} size={48} color="#166656" anchor="middle">{b===1?'$0':'—'}</Label>
 <Label x={438} y={374} size={25} anchor="middle" color={b===1?mint:paper}>{b===1?'Blocked   /   $40 still owed':'Validate the amount before posting'}</Label>
 </>
}
function Receipt({f}){
 const issue=ease(f,44,24),retry=ease(f,90),done=ease(f,114)
 return <>
 <Label x={45} y={137} size={23} color={grey}>Human correction</Label>
 <Label x={42} y={209} size={52} color={red}>$400</Label>
 <path d={'M40 192h'+128*ease(f,12)} stroke={paper} strokeWidth="4"/>
 <g opacity={pop(f,24)}><Label x={181} y={209} size={49} color={mint}>→ $40</Label></g>
 <g transform={'translate(43 249) scale('+(1-.04*Math.sin(Math.PI*ease(f,36,10)))+')'}>
 <clipPath id="button"><rect x="2" y="2" width="296" height="62" rx="10"/></clipPath><image clipPath="url(#button)" href="button.png" width="300" height="65" preserveAspectRatio="xMinYMid meet"/></g>
 <Label x={44} y={365} size={21} mono color={mint}>{issue===1?'APPROVED':'AWAITING REVIEW'}</Label>
 <rect x="414" y="102" width="427" height="16" rx="8" fill={rule}/>
 <clipPath id="feed"><rect x="418" y="110" width="418" height="282"/></clipPath>
 <g clipPath="url(#feed)">
 <g transform={'translate(430 '+(110-213*(1-issue))+')'}>
 <path d={'M0 0H396V264'+('l-9 8 -9 -8').repeat(22)+'Z'} fill={paper}/>
 <Label x={23} y={40} mono size={18} color={ink}>REFUND / DEMO-140</Label>
 <path d="M22 58H374M22 184H374" stroke="#829490" strokeDasharray="5 4"/>
 {['Posted once','Duplicate retry','Excess'].map((v,i)=><g key={i} opacity={[issue,retry,done][i]}>
 <Label x={23} y={[103,151,233][i]} color={ink} size={22}>{v}</Label>
 <Label x={373} y={[103,151,233][i]} color="#126456" size={23} anchor="end">{[cash(result.paid),'Blocked',cash(result.excess)][i]}</Label>
 </g>)}</g></g>
 </>
}
function Scene(){
 const f=(useCurrentFrame()+156)%192,View=[Exposure,Policy,Receipt][chapter]
 const visible=ease(f,0,10)-ease(f,176,15)
 return <svg width="880" height="420" viewBox="0 0 880 420">
 <Frame/><clipPath id="iris"><rect x={440*(1-visible)} y="76" width={880*visible} height="335"/></clipPath>
 <g clipPath="url(#iris)"><View f={f}/></g></svg>
}
createRoot(document.querySelector('main')).render(<Player ref={p=>window.player=p} component={Scene} durationInFrames={192} fps={24} compositionWidth={880} compositionHeight={420}/>)
