/* 9.9.16: üç kişilik hata avının düzeltmeleri. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:'klasik'});let ok=0,no=0;
const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};
const ev=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms);
await ev(async()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms));
 await DB.update('profiles/u1',{username:K51_OWNER});const P=(id,u,n)=>DB.set('profiles/'+id,{uid:id,username:u,name:n,bio:'',avatar:null,following:{},createdAt:1});await P('h0','halil','Halil Öz');
 await DB.set('posts/ph',{uid:'h0',at:now()-1e5,kind:'note',text:'selam',bg:1,caption:''});
 window.T=[];const t0=toast;toast=(x,...a)=>{T.push(x);return t0(x,...a)};
 window.kir=()=>{window._o=[DB.set,DB.update,DB.merge];DB.set=DB.update=DB.merge=async()=>{throw Object.assign(new Error('x'),{code:'resource-exhausted'})}};window.onar=()=>{[DB.set,DB.update,DB.merge]=_o};
 kAI.ready=()=>!window._off;kAI.ask=async()=>{if(window._gec)await W(_gec);return{text:_a,provider:'groq'}};kAI.pusula=async()=>{throw Error('y')}});await w(400);
/* Akış, profil */
let r=await ev(async()=>{openComments('ph');const i=$('#cmtIn');i.value='uzun yorum';i.dispatchEvent(new Event('input'));kir();i.closest('form').requestSubmit();await W(500);onar();const x=[$('#cmtIn').value,/uzun yorum/.test($('#cmtList').innerText)];closeAll();return x});
t('gitmeyen yorum kutuya döner, listede kalmaz',r[0]==='uzun yorum'&&!r[1],r);
r=await ev(async()=>{kir();await toggleLike('ph');const a=iLike('ph');await toggleSave('ph');const s=isSaved('ph');onar();await toggleLike('ph');await toggleSave('ph');return[a,s,iLike('ph'),isSaved('ph')]});
t('gitmeyen beğeni ve kaydetme geri alınır, sonra çalışır',!r[0]&&!r[1]&&r[2]&&r[3],r);
r=await ev(async()=>{kir();await toggleFollow('h0');const a=isFollowing(S.uid,'h0');onar();await toggleFollow('h0');return[a,isFollowing(S.uid,'h0')]});
t('gitmeyen takip geri alınır, sonra çalışır',!r[0]&&r[1],r);
r=await ev(async()=>{const o=DB.set;DB.set=async(...a)=>{if(/^posts/.test(a[0]))await W(900);return o.apply(DB,a)};await openComposer('note');S.cmp.text='yavaş not';drawComposer();publishComposer();await W(100);closeLayer('composer');openChat('u:h0');await W(1500);DB.set=o;return[S.route.name,Object.values(S.posts).some(x=>x.text==='yavaş not')]});
t('paylaşılırken çıkınca bulunduğun sayfada kalırsın',r[0]==='chat'&&r[1],r);
r=await ev(async()=>{closeAll();go('settings');await W(300);const o=DB.update;DB.update=async()=>{throw new Error('x')};$('#setPrivate').click();await W(400);const x=[$('#setPrivate').checked,!!me().private];DB.update=o;return x});
t('gizli hesap anahtarı kaydedilemeyince geri döner',!r[0]&&!r[1],r);
/* Pusula */
const pl=x=>ev(x=>((PUSULA._t.pLocal(x)||{}).do||[]).map(d=>d.a).join(),x);
await ev(()=>ACT.pusula());await p.waitForSelector('.pu12 #puIn');await w(200);
r=[await pl("ayse'nin son paylaşımını sil"),await pl('duyuru: yarın koyu temaya geçiyoruz'),await pl("halil'e onay ver"),await pl('mert beni takip ediyor mu'),await pl('temayı koyu yap')];
t('Pusula cümleleri doğru anlıyor',r.join('|')==='son_paylasimi_sil|duyuru|onay_ver||tema',r);
r=await ev(()=>{const q=PUSULA._t.pPrep({a:'hesap_sil',u:'cansu'});return[!!q.err,PUSULA._t.pPrep({a:'mesaj',u:"can'a",metin:'a'}).x.un]});
t('"cansu" yazınca @can seçilmez',r[0]&&r[1]==='can',r);
const say=async(m,d,ms)=>{await ev(a=>{window._a=a},JSON.stringify({say:'tamam',do:d}));await p.fill('#puIn',m);await p.keyboard.press('Enter');await w(ms)};
await say('halile yaz',[{a:'mesaj',u:'halil',metin:'TEKMESAJ'}],400);
r=await ev(async()=>{const s=sendMessage;let n=0;sendMessage=async(...a)=>{n++;await W(700);return s(...a)};[...$$('.pu12 [data-puy]')].pop().click();await W(100);closeLayer('pusula');await W(100);ACT.pusula();await W(300);const b=[...$$('.pu12 [data-puy]')].length;await W(900);sendMessage=s;return[b,n,PUSULA._t.PU.log.slice(-1)[0].acts[0].st]});
t('iş sürerken kapatıp açınca iki kez gitmez',r[0]===0&&r[1]===1&&r[2]==='ok',r);
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/v9916-'+W+'.png'});
await ev(()=>{const d={...(LS.get('kadraj_chess_bot_u1')||{}),moves:['e2e4','e7e5','g1f3','b8c6'],over:null};LS.set('kadraj_chess_bot_u1',d)});
await say('shark aç',[{a:'satranc_baslat',motor:'shark',seviye:1}],600);
r=await ev(()=>[S.route.name,LS.get('kadraj_chess_bot_u1').moves.length,/Yarım kalan/.test($('.pu12').innerText)]);
t('yarım satranç oyunu sorulmadan silinmez',r[0]!=='chessgame'&&r[1]===4&&r[2],r);
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/v9916b-'+W+'.png'});
await ev(()=>{closeAll();window._gec=900;ACT.pusula()});await w(300);await say('ayarlar',[{a:'git',yer:'ayarlar'}],100);
r=await ev(async()=>{closeLayer('pusula');tab('explore');await W(1300);window._gec=0;return S.route.name});
t('kapatılan Pusula başka sayfaya atmaz',r==='explore',r);
/* Rota: art arda iki resim */
r=await ev(async()=>{closeAll();S.caps.sample=async()=>({text:'Y'});S.botchats={...S.botchats,rota:{msgs:[]}};openChat('u:bot:rota');await W(300);const c=document.createElement('canvas');c.width=c.height=700;c.getContext('2d').fillRect(0,0,300,300);const u=c.toDataURL('image/jpeg');sendMessage('u:bot:rota',{img:u});sendMessage('u:bot:rota',{img:u});sendMessage('u:bot:rota',{text:'bu ne'});await W(1800);const m=S.botchats.rota.msgs.filter(x=>x.from===S.uid);return[m.filter(x=>x.img).length,m.some(x=>x.text==='bu ne')]});
t("Rota'ya art arda atılan resimlerin hepsi kalır",r[0]===2&&r[1],r);
/* Satranç */
await ev(()=>{closeAll();window.mv=u=>chUser(CC.fromUci(CH.g,u));window.wait=async(f,n=80)=>{for(let i=0;i<n;i++){if(f())return true;await W(100)}return false}});
r=await ev(async()=>{const d={players:['u1','u2'],w:'u1',b:'u2',from:'u1',to:'u2',status:'over',result:'0-1',reason:'mat',moves:['f2f3','e7e5','g2g4','d8h4'],at:now()-9e5,updatedAt:now()-6e5,lastBy:'u2'};await DB.set('games/cg-x',d);await W(300);const o=[];for(let i=0;i<3;i++){go('chess');await W(200);chOpenOnline('cg-x');await W(800);o.push(chhList().filter(x=>x.g==='cg-x').length);chNew('local')}return o});
t('biten oyunu yeniden açmak yeni kayıt eklemez',r.join()==='1,1,1',r);
r=await ev(async()=>{closeAll();settings.chessClock='0';settings.chessEng='sf';settings.chessLevel=1;settings.chessColor='w';LS.del('kadraj_chess_bot_u1');const o=sfMove;let bir=1;sfMove=function(){if(bir){bir=0;return Promise.reject(0)}return o.apply(this,arguments)};go('chess');await W(300);$('.c6bot [data-chs=botnew]').click();await W(500);mv('e2e4');await wait(()=>CH.moves.length>1,200);await W(300);const a=$('#cplT').innerText.split('\n')[0];mv('d2d4');await wait(()=>CH.moves.length>3,200);await W(300);const b=$('#cplT').innerText.split('\n')[0];sfMove=o;return[a,b]});
t('Stockfish geri gelince adı da geri gelir',/Shark/.test(r[0])&&/Stockfish/.test(r[1]),r);
r=await ev(async()=>{settings.chessClock='3+2';$('[data-chs=undo]').click();await W(500);const x=[!!CH.tc,CH.moves.length];settings.chessClock='0';return x});
t('süresiz oyunda Geri al saat başlatmaz',!r[0]&&r[1]===2,r);
r=await ev(async()=>{const d={players:['u1','li_x'],w:'u1',b:'li_x',from:'u1',to:'u1',status:'active',moves:['e2e4','e7e5','g1f3','b8c6'],at:now(),updatedAt:now()};window.LIP={li_x:{uid:'li_x',username:'x',name:'x',chess:{r:1500}}};window.LICHESS={move(){},resign(){},draw(){},open(){}};S.games={...S.games,'li-1':{id:'li-1',...d}};chOpenOnline('li-1');CH.li='1';chUI();await W(500);chSync({id:'li-1',...d,moves:d.moves.slice(0,3)});await W(500);const li=CH.li;T.length=0;ACT.anGame();await W(300);const x=[li,!!$('[data-chs=hint]'),!!rvShow(),S.route.name,T.slice(-1)[0]||''];$('[data-chs=menu]').click();await W(300);x.push(!!$('#overlay [data-act=rvopen]'));closeAll();return x});
t('Lichess maçında ipucu, rozet, inceleme ve analiz kapalı',r[0]==='1'&&!r[1]&&!r[2]&&r[3]==='chessgame'&&/Lichess/.test(r[4])&&!r[5],r);
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})();
