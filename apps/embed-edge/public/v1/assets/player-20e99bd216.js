var gt=Object.defineProperty,Le=(e,t)=>()=>(e&&(t=e(e=0)),t),Ye=(e,t)=>{for(var i in t)gt(e,i,{get:t[i],enumerable:!0})};function bt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>it.test(i))||/^\d+$/.test(e))}function $e(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Pe.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||bt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||tt.some(s=>t===s||t.endsWith(`.${s}`)))}function C(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||Pe.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!$e(n)||!$e(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function xe(e,t=!1){return C(e,{requireOriginOnly:!0,allowLocalDev:t})}function Q(e,t=!1){let i=C(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Ze(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:at.test(e)}function Je(e){return typeof e=="string"&&st.test(e)}function ft(e){if(typeof e!="string")return null;let t=e.trim();if(rt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function v(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function D(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function vt(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function Z(e,t,i,a){return Math.round(vt(e,t,i,a))}function ie(e,t,i){return typeof e=="string"&&t.includes(e)?e:i}function oe(e){return typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=999999}function yt(e){return oe(e)?`CH ${String(e).padStart(2,"0")}`:""}function Y(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function wt(e){return[...e].sort((t,i)=>{if(t.sortOrder!==i.sortOrder)return t.sortOrder-i.sortOrder;let a=oe(t.channelNumber)?t.channelNumber:Number.MAX_SAFE_INTEGER,s=oe(i.channelNumber)?i.channelNumber:Number.MAX_SAFE_INTEGER;return a!==s?a-s:Number(i.isFeatured)-Number(t.isFeatured)||(t.featuredRank??1/0)-(i.featuredRank??1/0)||(t.createdAtMs??1/0)-(i.createdAtMs??1/0)||t.name.localeCompare(i.name)||t.id.localeCompare(i.id)})}function xt(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:e==null?"public":"hidden"}function kt(e,t={}){let i=D(e);if(!i)return null;let a=t.allowLocalDev===!0,s=$=>C($,{allowLocalDev:a}),r=$=>xe($,a),n=xt(i.directoryVisibility),l=n==="coming_soon",c=v(i.id,128),h=v(i.name,160),o=typeof i.slug=="string"?i.slug.trim().toLowerCase():"";if(o&&!Je(o))return null;let d=o||(l?null:"");if(!c||!h||!d&&!l)return null;let u=r(i.publicOrigin)??r(i.url);if(!u&&!l)return null;let p=D(i.branding)??{},m=D(p.streamOverrides)??{},S=s(i.hlsMasterUrl)??s(m.hlsMasterUrl)??s(i.hlsUrl)??s(m.hlsUrl)??(u?`${u}/api/hls/channel/master.m3u8`:""),k=s(i.hlsUrl)??s(m.hlsUrl)??S,L=s(i.nowPlayingUrl)??s(m.nowPlayingUrl)??(u?`${u}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`:""),x=s(i.tvGuideUrl)??s(m.tvGuideUrl)??(u?`${u}/tv-guide`:""),E=oe(i.channelNumber)?i.channelNumber:0,b=typeof i.sortOrder=="number"&&Number.isSafeInteger(i.sortOrder)&&i.sortOrder>=0?i.sortOrder:100,y=Array.isArray(p.originAliases)?p.originAliases.map(r).filter($=>!!$).slice(0,10):void 0,P=Array.isArray(p.socialLinks)?p.socialLinks.map($=>{let z=D($);if(!z)return null;let V=v(z.platform,32),te=s(z.url);return V&&te?{platform:V,url:te}:null}).filter($=>!!$).slice(0,12):void 0,_=Q(p.logoUrl,a)?s(p.logoUrl):null,I=Q(p.posterUrl,a)?s(p.posterUrl):null,q=ft(p.accentColor),R=typeof i.isFeatured=="boolean"?i.isFeatured:p.isFeatured===!0,A=i.featuredRank===void 0?p.featuredRank:i.featuredRank,F=typeof A=="number"&&Number.isInteger(A)&&A>=1&&A<=3?A:null,j={displayName:v(p.displayName,160)||h,shortName:v(p.shortName,40)||v(i.shortName,40)||h,tagline:v(p.tagline,200)||v(i.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:R,featuredRank:F,featuredBadge:v(i.featuredBadge??p.featuredBadge,40)||null,logoUrl:_,posterUrl:I,accentColor:q,originAliases:y,socialLinks:P,placeholder:!!p.placeholder},K=i.category===null?null:v(i.category,64)||void 0,ce=Array.isArray(i.tags)?i.tags.map($=>v($,40)).filter($=>!!$).slice(0,24):void 0,N=i.language===null?null:v(i.language,16)||void 0,O=D(i.liveState),ee=O?{...typeof O.isLive=="boolean"?{isLive:O.isLive}:{},...v(O.channelMode,32)?{channelMode:v(O.channelMode,32)}:{},...O.lastHeartbeatAt===null?{lastHeartbeatAt:null}:v(O.lastHeartbeatAt,64)?{lastHeartbeatAt:v(O.lastHeartbeatAt,64)}:{}}:void 0;return{id:c,name:h,shortName:j.shortName,slug:d,tagline:j.tagline,description:v(i.description,500)||void 0,channelNumber:E,displayNumber:v(i.displayNumber,24)||(E>0?yt(E):"CH --"),sortOrder:b,directoryVisibility:n,status:v(i.status,32)||void 0,...K!==void 0?{category:K}:{},...ce?{tags:ce}:{},...N!==void 0?{language:N}:{},...ee?{liveState:ee}:{},url:s(i.url)??u??"",publicOrigin:u,broadcasterDid:v(i.broadcasterDid,512),hlsUrl:k,hlsMasterUrl:S,nowPlayingUrl:L,tvGuideUrl:x,isFeatured:R,featuredRank:F,featuredBadge:j.featuredBadge??null,branding:j,version:typeof i.version=="number"&&Number.isInteger(i.version)?i.version:1,updatedAt:v(i.updatedAt,64)||void 0}}function Be(e,t=64,i=256){if(!Array.isArray(e))return[];let a=[];for(let s of e){let r=v(s,i);if(r&&a.push(r),a.length>=t)break}return a}function Xe(e,t={}){let i=D(e);if(!i)return structuredClone(le);let a=t.allowLocalDev===!0,s=le,r=s.features,n=s.hlsOverrides,l=i.autoplayPolicy==="user-gesture"||i.autoplayPolicy==="muted-autoplay"?i.autoplayPolicy:s.autoplayPolicy,c=typeof i.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(i.defaultSkinId.trim())?i.defaultSkinId.trim():s.defaultSkinId,h=Array.isArray(i.allowedEmbedOrigins)?i.allowedEmbedOrigins.map(b=>xe(b,a)).filter(b=>!!b).slice(0,128):[],o=D(i.killSwitch)??{},d=Array.isArray(o.blockedEmbedOrigins)?o.blockedEmbedOrigins.map(b=>xe(b,a)).filter(b=>!!b).slice(0,128):[],u=D(i.features)??{},p=u.webmcp==="readonly"||u.webmcp==="transport"?u.webmcp:"off",m=D(i.hlsOverrides)??{},S=(b,y)=>typeof b=="boolean"?b:y,k={liveSyncDurationCount:Z(m.liveSyncDurationCount,2,8,n.liveSyncDurationCount),liveMaxLatencyDurationCount:Z(m.liveMaxLatencyDurationCount,4,16,n.liveMaxLatencyDurationCount),maxBufferLength:Z(m.maxBufferLength,10,60,n.maxBufferLength),maxMaxBufferLength:Z(m.maxMaxBufferLength,20,120,n.maxMaxBufferLength),backBufferLength:Z(m.backBufferLength,0,90,n.backBufferLength),capLevelToPlayerSize:S(m.capLevelToPlayerSize,n.capLevelToPlayerSize),abrEwmaDefaultEstimate:Z(m.abrEwmaDefaultEstimate,25e4,15e6,n.abrEwmaDefaultEstimate)},L=i.telemetryEndpoint==null?null:C(i.telemetryEndpoint,{allowLocalDev:a}),x=typeof i.castReceiverAppId=="string"?i.castReceiverAppId.trim().toUpperCase():"",E=/^[A-F0-9]{8}$/.test(x)?x:void 0;return{schemaVersion:1,autoplayPolicy:l,defaultSkinId:c,...E?{castReceiverAppId:E}:{},allowedEmbedOrigins:h,killSwitch:{global:!!o.global,reason:v(o.reason,200)||void 0,disabledChannels:Be(o.disabledChannels,1e3,80),disabledWorks:Be(o.disabledWorks,256,512),blockedEmbedOrigins:d},features:{channelSwitcher:S(u.channelSwitcher,r.channelSwitcher),pip:S(u.pip,r.pip),airplay:S(u.airplay,r.airplay),cast:S(u.cast,r.cast),provenanceDrawer:S(u.provenanceDrawer,r.provenanceDrawer),statsHud:S(u.statsHud,r.statsHud),commandPalette:S(u.commandPalette,r.commandPalette),webmcp:p},hlsOverrides:k,telemetryEndpoint:L}}function Qe(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function St(e,t="registry"){if(typeof e!="string")return"none";let i=e.trim().toLowerCase();return i==="failed"||i==="invalid"?"failed":i==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":i==="registry_attested"||i==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":i==="self_asserted"||i==="self_asserted_unverified"||i==="detected"?"self_asserted_unverified":"none"}function et(e,t={}){let i=t.shareScale===100?100:1e4,a=t.allowLocalDev===!0,s=[];for(let l of e){let c=D(l);if(!c)continue;let h=v(c.name??c.creatorName,120);if(!h)continue;let o=v(c.role,48)||"contributor",d=c.rightsSide==="master"||c.rightsSide==="composition"||c.rightsSide==="performance"||c.rightsSide==="unclassified"?c.rightsSide:void 0,u=0;if(typeof c.shareBps=="number"&&Number.isFinite(c.shareBps)?u=Math.round(c.shareBps):typeof c.shares=="number"&&Number.isFinite(c.shares)?u=Math.round(i===100?c.shares*100:c.shares):typeof c.sharePercent=="number"&&Number.isFinite(c.sharePercent)&&(u=Math.round(c.sharePercent*100)),u<0||u>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let p=C(c.cubiUrl??c.creatorCubiUrl,{allowLocalDev:a})??void 0;s.push({name:h,role:o,...d?{rightsSide:d}:{},shareBps:u,...p?{cubiUrl:p}:{}})}let r=t.splitState??(s.length>0?"complete":"unallocated");if(r!=="complete")return{splitState:r,splits:s,valid:!0};if(s.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let n=new Map;for(let l of s){let c=l.rightsSide??"default";n.set(c,(n.get(c)??0)+l.shareBps)}for(let[l,c]of n)if(c!==1e4)return{splitState:"unallocated",splits:s,valid:!1,reason:`split_pool_${l}_sum_${c}_expected_10000`};return{splitState:"complete",splits:s,valid:!0}}function Ct(e,t={}){let i=D(e);if(!i)return null;let a=t.allowLocalDev===!0,s=b=>C(b,{allowLocalDev:a})??void 0,r=ie(i.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),n=ie(i.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),l=ie(i.status,["live","vod","offline","coming_soon","preparing"],r==="live-channel"?"live":"vod"),c=v(i.title,200);if(!c||i.slug!=null&&!Je(i.slug)||i.channelNumber!=null&&i.channelNumber!==0&&!oe(i.channelNumber))return null;let h=Array.isArray(i.sources)?i.sources:[],o=[];for(let b of h){let y=D(b);if(!y)continue;let P=C(y.url,{allowLocalDev:a});if(!P)continue;let _=ie(y.type,["hls","mp4","m4a","opus"],P.includes(".m3u8")?"hls":"mp4");o.push({url:P,type:_,mimeType:Qe(typeof y.mimeType=="string"?y.mimeType:void 0),label:v(y.label,48)||void 0})}let d=D(i.provenance)??{},u=Array.isArray(d.splits)?et(d.splits,{splitState:d.splitState==="complete"||d.splitState==="unallocated"||d.splitState==="dynamic"?d.splitState:void 0,allowLocalDev:a}):{splitState:r==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},p=ie(d.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),m=b=>Ze(b)?b:void 0,S=Array.isArray(d.creators)?d.creators.map(b=>{let y=D(b);if(!y)return null;let P=v(y.name,120);return P?{name:P,did:m(y.did),url:s(y.url),role:v(y.role,48)||void 0,itemCount:typeof y.itemCount=="number"?y.itemCount:void 0}:null}).filter(b=>!!b):[],k=D(d.showrunner),L={c2paVerificationState:p,c2paSignerCn:v(d.c2paSignerCn,120)||void 0,c2paClaimGenerator:v(d.c2paClaimGenerator,120)||void 0,contentDid:m(d.contentDid),playlistDid:m(d.playlistDid),broadcasterDid:m(d.broadcasterDid),showrunner:k&&v(k.name,120)?{name:v(k.name,120),did:m(k.did),url:s(k.url),didVerified:!!k.didVerified}:void 0,creators:S,splitState:u.splitState,splits:u.splits},x=D(i.publicMode),E=D(i.epg);return{schemaVersion:1,kind:r,authStrategy:n,status:l,channelNumber:i.channelNumber||void 0,slug:i.slug??void 0,title:c,subtitle:v(i.subtitle,200)||void 0,sources:o,posterUrl:Q(i.posterUrl,a)?s(i.posterUrl):void 0,artwork:Array.isArray(i.artwork)?i.artwork.map(b=>{let y=D(b);if(!y)return null;let P=Q(y.src,a)?s(y.src):void 0;if(!P)return null;let _=v(y.sizes,32)||void 0,I=v(y.type,48)||void 0;return{src:P,..._?{sizes:_}:{},...I?{type:I}:{}}}).filter(b=>b!==null).slice(0,12):void 0,prerollUrl:s(i.prerollUrl),spriteVttUrl:s(i.spriteVttUrl),captions:Array.isArray(i.captions)?i.captions.map(b=>{let y=D(b);if(!y)return null;let P=s(y.src),_=v(y.srclang,16),I=v(y.label,64);return P&&_&&I?{src:P,srclang:_,label:I,default:!!y.default}:null}).filter(b=>b!==null):void 0,peaksUrl:s(i.peaksUrl),telemetryTrackUrl:s(i.telemetryTrackUrl),telemetryFormat:i.telemetryFormat==="ocme-telemetry/v1"||i.telemetryFormat==="ocme-telemetry-v1"||i.telemetryFormat==="gpx"||i.telemetryFormat==="gpmf"?i.telemetryFormat:void 0,publicMode:x?{allowPip:typeof x.allowPip=="boolean"?x.allowPip:!0,disableDownload:!!x.disableDownload,disableStageClickToPlay:!!x.disableStageClickToPlay}:void 0,provenance:L,epg:E?{nowPlaying:E.nowPlaying,upcoming:Array.isArray(E.upcoming)?E.upcoming:[]}:void 0}}var tt,it,Pe,at,Ie,st,rt,le,W=Le(()=>{"use strict";tt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],it=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Pe=/[\u0000-\u001f\u007f\s]/,at=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,512}$/,Ie="^[a-z0-9-]{1,80}$",st=new RegExp(Ie),rt=/^#[0-9a-fA-F]{6}$/,le={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null}}),nt={};Ye(nt,{createHls:()=>Et});function Et(e,t){let i=t.allowLocalDev===!0,a=e.DefaultConfig.loader;class s extends a{load(c,h,o){if(!C(c.url,{allowLocalDev:i})){o.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},c,null,this.stats);return}let d={...o,onSuccess:(u,p,m,S)=>{let k=u.url||m.url;if(k&&!C(k,{allowLocalDev:i})){o.onError({code:403,text:"Blocked unsafe redirected HLS URL"},m,S,p);return}o.onSuccess(u,p,m,S)}};super.load(c,h,d)}}let r=!!(t.workerPath&&(t.workerPath.startsWith("/")||C(t.workerPath,{allowLocalDev:i}))),n=t.hlsOverrides??{};return new e({autoStartLoad:!1,enableWorker:r,...r&&t.workerPath?{workerPath:t.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:t.isLive,liveSyncDurationCount:n.liveSyncDurationCount??3,liveMaxLatencyDurationCount:n.liveMaxLatencyDurationCount??10,maxBufferLength:n.maxBufferLength??30,maxMaxBufferLength:n.maxMaxBufferLength??60,backBufferLength:n.backBufferLength??30,capLevelToPlayerSize:n.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:n.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:s})}var Lt=Le(()=>{"use strict";W()}),ot={};Ye(ot,{bindCast:()=>At,whenCastReady:()=>Pt});function Pt(e){let t=window;if(t.cast?.framework)return e(),()=>{};if(!me){me=!0;let i=t.__onGCastApiAvailable,a=s=>{try{i?.(s)}catch{}s&&(ne.forEach(r=>{try{r()}catch{}}),ne.clear(),me=!1,t.__onGCastApiAvailable===a&&(t.__onGCastApiAvailable=i))};t.__onGCastApiAvailable=a}return ne.add(e),()=>{ne.delete(e)}}function At(e,t,i,a){let s=window,r=s.cast?.framework,n=s.chrome?.cast;if(!r||!n?.media)return;let l=n.media,c=r.CastContext.getInstance(),h=()=>c.setOptions({receiverApplicationId:e()||l.DEFAULT_MEDIA_RECEIVER_APP_ID||"CC1AD845",autoJoinPolicy:n.AutoJoinPolicy?.ORIGIN_SCOPED||"origin_scoped"});U||h();let o=new r.RemotePlayer,d=new r.RemotePlayerController(o),u=()=>U===o,p=0,m=()=>{let b=c.getCastState();b!=="CONNECTED"&&u()&&(U=null,i.onCafRemoteControl?.({connected:!1})),a(b!=="NO_DEVICES_AVAILABLE",u(),c.getCurrentSession()?.getCastDevice?.()?.friendlyName)},S=()=>{u()&&o.isConnected&&i.onCafRemoteControl?.({connected:!0,isPaused:o.isPaused,currentTimeSec:o.currentTime})},k=r.CastContextEventType?.CAST_STATE_CHANGED||"caststatechanged",L=r.RemotePlayerEventType,x=L?[L.IS_PAUSED_CHANGED,L.CURRENT_TIME_CHANGED,L.IS_CONNECTED_CHANGED]:[];c.addEventListener(k,m);for(let b of x)d.addEventListener(b,S);m();function E(){if(p++,!!u()){U=null,i.onCafRemoteControl?.({connected:!1});try{c.getCurrentSession()?.endSession(!0)}catch{}m()}}return{connected:u,stop:E,async load(b){if(U&&!u())return!1;let y=C(b.url,{allowLocalDev:t});if(!y||/[?#]/.test(y))return!1;let P=++p;h(),await c.requestSession();let _=c.getCurrentSession();if(!_||P!==p||U)return!1;let I=b.type==="hls"?"application/x-mpegurl":b.type==="mp4"?"video/mp4":b.type==="m4a"?"audio/mp4":"audio/ogg",q=new l.MediaInfo(y,I);q.streamType=b.isLive?l.StreamType?.LIVE||"LIVE":l.StreamType?.BUFFERED||"BUFFERED";let R=new l.GenericMediaMetadata;R.title=b.title,R.subtitle=b.subtitle||"OCME Broadcast Network";let A=b.artworkUrl&&!/[?#]/.test(b.artworkUrl)?C(b.artworkUrl,{allowLocalDev:t}):null;A&&n.Image&&(R.images=[new n.Image(A)]),q.metadata=R;let F=new l.LoadRequest(q);return F.autoplay=!0,b.isLive||(F.currentTime=Math.max(0,b.currentTimeSec)),await _.loadMedia(F),P!==p||c.getCurrentSession()!==_?(U||_.endSession(!0),!1):(U=o,m(),S(),u())},toggle:()=>d.playOrPause(),seek(b){o.currentTime=b,d.seek()},dispose(){E(),c.removeEventListener(k,m);for(let b of x)d.removeEventListener(b,S)}}}var ne,me,U,Mt=Le(()=>{"use strict";W(),ne=new Set,me=!1,U=null});W();var Tt=/^#[0-9a-fA-F]{6}$/;function ke(e){if(typeof e!="string")return null;let t=e.trim();if(Tt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function lt(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function Dt(e,t,i){let a=s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0");return`#${a(e)}${a(t)}${a(i)}`}function ve(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function Re(e){let[t,i,a]=lt(e);return .2126*ve(t)+.7152*ve(i)+.0722*ve(a)}function Oe(e,t){let i=Re(e),a=Re(t),s=Math.max(i,a),r=Math.min(i,a);return(s+.05)/(r+.05)}function ct(e,t="#090a10",i=4.5){let a=ke(e)??"#818cf8",s=ke(t)??"#090a10";if(Oe(a,s)>=i)return a;let[r,n,l]=lt(a),c=[244,246,251];for(let h=1;h<=40;h++){let o=h/40,d=Dt(r+(c[0]-r)*o,n+(c[1]-n)*o,l+(c[2]-l)*o);if(Oe(d,s)>=i)return d}return"#818cf8"}function ye(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function J(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Se(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function ae(e,t,i,a){return Math.round(Se(e,t,i,a))}var _t=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],$t=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,dt=/[\u0000-\u001f\u007f\s]/,Bt="^[a-z0-9-]{1,80}$",Di=new RegExp(Bt),It=/^[a-zA-Z0-9._/-]+$/;function Rt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>$t.test(i))||/^\d+$/.test(e))}function Fe(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||dt.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Rt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||_t.some(s=>t===s||t.endsWith(`.${s}`)))}function ht(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||dt.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!Fe(n)||!Fe(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Ot(e,t=!1){let i=ht(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Ft(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!It.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var Nt=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),Ut={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},ge={light:!1,...Ut};function we(e,t){return typeof e=="string"&&Nt.has(e.trim())?e.trim():t}function de(e,t){return ke(e)??t}function Ht(e){let t=!!e.light,i=de(e.background,ge.background),a=de(e.panelBg,ge.panelBg),s=(n,l=4.5)=>t?n:ct(n,a,l),r={light:t};for(let[n,l]of Object.entries(ge))n!=="light"&&(r[n]=de(e[n],n==="chassis"?i:l));return r.panelBg=a,r.accent=s(r.accent,4.5),r.secondary=s(r.secondary,3.5),r.muted=s(r.muted,4.5),r.inkMeta=s(r.inkMeta,4.5),r.inkDomain=s(r.inkDomain,4.5),r.accentBright=de(e.accentBright,r.accent),r}function ut(e,t={}){let i=J(e);if(!i||i.schemaVersion!==2&&i.version!==2)return null;let a=typeof i.id=="string"&&/^[a-z0-9-]{2,48}$/.test(i.id.trim())?i.id.trim():"",s=ye(i.name,80);if(!a||!s)return null;let r=t.enforceSourceKind??(i.sourceKind==="local-package"||i.sourceKind==="remote-https"?i.sourceKind:"remote-https"),n=J(i.core)??{},l=J(n.palette)??{},c=J(n.typography)??{},h=J(n.radii)??{},o=J(n.glass)??{},d;typeof n.logoUrl=="string"&&n.logoUrl.trim()&&(r==="local-package"?Ft(n.logoUrl)&&(d=n.logoUrl.trim()):Ot(n.logoUrl,t.allowLocalDev===!0)&&(d=ht(n.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let u;return r==="local-package"&&i.extensions&&typeof i.extensions=="object"&&i.extensions.omarchyDesktop&&(u={omarchyDesktop:i.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:r,id:a,name:s,subtitle:ye(i.subtitle,140)||void 0,author:ye(i.author,80)||void 0,core:{palette:Ht(l),typography:{displayFamily:we(c.displayFamily,"Inter"),bodyFamily:we(c.bodyFamily,"Inter"),monoFamily:we(c.monoFamily,"JetBrains Mono")},radii:{panelPx:ae(h.panelPx,0,28,16),capsulePx:ae(h.capsulePx,0,999,999),buttonPx:ae(h.buttonPx,0,24,12)},glass:{blurPx:ae(o.blurPx,0,32,18),saturatePct:ae(o.saturatePct,100,220,160),panelAlpha:Se(o.panelAlpha,.55,.98,.78),specularRimAlpha:Se(o.specularRimAlpha,0,.45,.22)},...d?{logoUrl:d}:{}},...u?{extensions:u}:{}}}function se(e,t,i,a,s={}){return ut({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:i,core:{palette:{...ge,...a},typography:{displayFamily:s.displayFamily??"Inter",bodyFamily:s.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:s.panelPx??16,capsulePx:s.capsulePx??999,buttonPx:s.buttonPx??12},glass:{blurPx:s.blurPx??18,saturatePct:s.saturatePct??160,panelAlpha:s.panelAlpha??.78,specularRimAlpha:s.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var re={"ocme-liquid-glass":se("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":se("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":se("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:se("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":se("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function Ne(e,t){if(!t)return e;let i=ct(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:i,accentBright:i,inkDomain:i}}}}W();W();W();W();var qt=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),zt=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),Vt=new Set(["network","media","auth","manifest","ssrf","unknown"]),Wt=/^[a-zA-Z0-9._:-]{1,128}$/,jt=/^[a-zA-Z0-9._-]{1,32}$/;function he(e,t,i){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(i,Math.round(e)))}function Kt(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,i=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","bitrateKbps","errorCategory"]);for(let a of Object.keys(t))if(!i.has(a))return null;return t.schemaVersion!==1||!qt.has(t.event)||!zt.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!Wt.test(t.targetId)||typeof t.playerVersion!="string"||!jt.test(t.playerVersion)||t.errorCategory!==void 0&&!Vt.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:he(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:he(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:he(t.stalledMs,0,6e5)}:{},...t.bitrateKbps!==void 0?{bitrateKbps:he(t.bitrateKbps,0,1e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function Gt(e,t={}){let i=C(e,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a={Accept:"application/json"};t.etag&&(a["If-None-Match"]=t.etag);let s=await fetch(i,{headers:a,signal:t.signal});if(s.status===304)return null;if(!s.ok)throw new Error(`Bootstrap HTTP ${s.status}`);let r=await s.json(),n=Array.isArray(r.channels)?r.channels:[],l=wt(n.map(o=>kt(o,{allowLocalDev:t.allowLocalDev})).filter(o=>!!o)),c=r.config?Xe(r.config,{allowLocalDev:t.allowLocalDev}):structuredClone(le),h={};if(r.tvGuideBySlug&&typeof r.tvGuideBySlug=="object")for(let[o,d]of Object.entries(r.tvGuideBySlug)){if(!d||typeof d!="object")continue;let u=d;h[o]={nowPlaying:u.nowPlaying,upcoming:Array.isArray(u.upcoming)?u.upcoming:[]}}return{channels:l,config:c,tvGuideBySlug:h,etag:s.headers.get("ETag")??void 0}}function Ue(e,t){let i=Y(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":i?"live":"offline",channelNumber:e.channelNumber,slug:e.slug??void 0,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:i&&e.hlsMasterUrl?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",contentDid:t?.nowPlaying?.contentDid||void 0,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function He(e,t={}){let i=C(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a=await fetch(i,{headers:{Accept:"application/json"},signal:t.signal});if(!a.ok)return null;let s=await a.json(),r=s.currentSlot&&typeof s.currentSlot=="object"?s.currentSlot:null,n=s.nextSlot&&typeof s.nextSlot=="object"?s.nextSlot:null,l=s.currentItem&&typeof s.currentItem=="object"?s.currentItem:null,c=s.attribution&&typeof s.attribution=="object"?s.attribution:null,h=(Array.isArray(s.currentProgram)?s.currentProgram:Array.isArray(c?.programItems)?c.programItems:[])[0],o=typeof h?.contentDid=="string"&&h.contentDid||typeof l?.contentDid=="string"&&l.contentDid||typeof l?.mediaDid=="string"&&l.mediaDid||void 0,d={title:typeof h?.title=="string"&&h.title||typeof l?.title=="string"&&l.title||typeof r?.broadcastTitle=="string"&&r.broadcastTitle||e.name,creatorName:typeof h?.creatorName=="string"&&h.creatorName||typeof l?.creatorName=="string"&&l.creatorName||void 0,showName:typeof r?.broadcastTitle=="string"?r.broadcastTitle:void 0,startedAt:typeof r?.startTime=="string"?r.startTime:void 0,endsAt:typeof r?.endTime=="string"?r.endTime:void 0,startTimeMs:typeof r?.startTimeMs=="number"?r.startTimeMs:void 0,endTimeMs:typeof r?.endTimeMs=="number"?r.endTimeMs:void 0,durationSeconds:typeof r?.durationSeconds=="number"?r.durationSeconds:void 0,contentDid:o},u=n?[{title:typeof n.broadcastTitle=="string"&&n.broadcastTitle||"Up Next",startedAt:typeof n.startTime=="string"?n.startTime:void 0}]:[],p;if(c){let m=c.showrunner&&typeof c.showrunner=="object"?c.showrunner:null,S=Array.isArray(c.creators)?c.creators:[],k=Array.isArray(h?.splitContributors)?h.splitContributors:[],L=et(k,{splitState:k.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});p={c2paVerificationState:St(h?.c2paStatus,"registry"),contentDid:o,playlistDid:typeof c.playlistDid=="string"?c.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:m&&typeof m.name=="string"?{name:m.name,did:typeof m.showrunnerDid=="string"?m.showrunnerDid:void 0,url:C(m.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!m.showrunnerDid}:void 0,creators:S.map(x=>typeof x.name=="string"?{name:x.name,did:typeof x.creatorDid=="string"?x.creatorDid:void 0,url:C(x.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof x.role=="string"?x.role:void 0,itemCount:typeof x.itemCount=="number"?x.itemCount:void 0}:null).filter(x=>!!x),splitState:L.splitState,splits:L.splits}}else o&&(p={c2paVerificationState:"none",contentDid:o,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]});return{nowPlaying:d,upcoming:u,provenance:p,channelMode:typeof s.channelMode=="string"?s.channelMode:void 0,isGoLive:!!s.goLive}}function Yt(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var Zt={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",airplay:"AirPlay",cast:"Cast to TV",playingOnAirplay:"Playing via AirPlay",playingOnCast:"Playing on TV",switchDevice:"Switch Device",expandMini:"Expand player",dismissMini:"Dismiss mini player",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",airplay:"AirPlay",cast:"Transmitir a TV",playingOnAirplay:"Reproduciendo por AirPlay",playingOnCast:"Reproduciendo en TV",switchDevice:"Cambiar dispositivo",expandMini:"Expandir reproductor",dismissMini:"Cerrar minirreproductor",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}},Jt=new TextEncoder;function pt(e,t,i){if(!e||typeof fetch!="function"||Jt.encode(t).byteLength>i)return!1;try{fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:t,keepalive:!0}).catch(()=>{})}catch{}return!0}var Xt=class{#t;#a;#i=new Map;constructor(e,t=!1){this.#a=t,this.#t=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.#t=e?C(e,{allowLocalDev:this.#a}):null}report(e){if(!this.#t||typeof fetch!="function")return;let t=Date.now(),i=`${e.event}:${e.targetId}`,a=this.#i.get(i)??0;if(e.event==="stall"&&t-a<6e4||e.event==="heartbeat"&&t-a<3e4)return;this.#i.set(i,t);let s=Kt({schemaVersion:1,...e});s&&pt(this.#t,JSON.stringify(s),4096)}},Qt="org.ocme.sponsor.cue.v1",ei=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/,ti=[["impression_start",0],["quartile_25",.25],["quartile_50",.5],["quartile_75",.75],["complete",.95]],H=(e,t=160)=>{if(typeof e!="string"||ei.test(e))return"";let i=e.trim();return i.length<=t?i:""},qe=(e,t)=>e!==void 0?Date.parse(H(e,64)):t instanceof Date?t.getTime():NaN,ze=e=>{let t=new Uint8Array(e);if(typeof globalThis.crypto?.getRandomValues=="function")globalThis.crypto.getRandomValues(t);else for(let i=0;i<e;i++)t[i]=Math.random()*256|0;return Array.from(t,i=>(i+256).toString(16).slice(1)).join("")};function ii(e){if(!e||typeof e!="object")return[];let t=[],i=new Set,a=e instanceof Map?e.values():Object.values(e);for(let s of a){if(t.length>=64)break;if(!s||typeof s!="object")continue;let r=s,n=r.attr&&typeof r.attr=="object"?r.attr:r;if((n.CLASS??r.class)!==Qt)continue;let l=H(n.ID??r.id),c=H(n["X-OCME-PLACEMENT-ID"]),h=H(n["X-OCME-COMMERCIAL-CLASS"]),o=H(n["X-OCME-SLOT-CODE"]),d=H(n["X-OCME-CHANNEL-ID"]);if(!l||!c||!h||!o||!d||i.has(l))continue;let u=n["X-OCME-AD-ORDER-ID"],p=u===void 0?void 0:H(u);if(u!==void 0&&!p)continue;let m=n["X-OCME-AD-CREATIVE-ID"],S=m===void 0?void 0:H(m);if(m!==void 0&&!S)continue;let k=qe(n["START-DATE"],r.startDate);if(!Number.isFinite(k))continue;let L=n["PLANNED-DURATION"]??n.DURATION??r.plannedDuration??r.duration,x=NaN;if(L!=null&&(typeof L!="number"&&(typeof L!="string"||!H(L,32))||(x=Number(L),!Number.isFinite(x)||x<=0||x>86400)))continue;let E=n["END-DATE"]!==void 0||r.endDate instanceof Date?qe(n["END-DATE"],r.endDate):k+Math.round(x*1e3);!Number.isFinite(E)||E<=k||E-k>864e5||(i.add(l),t.push({id:l,startDateMs:k,endDateMs:E,plannedDurationSec:Number.isFinite(x)?x:(E-k)/1e3,placementId:c,commercialClass:h,slotCode:o,channelId:d,...p?{adOrderId:p}:{},...S?{adCreativeId:S}:{}}))}return t.sort((s,r)=>s.startDateMs-r.startDateMs||(s.id<r.id?-1:1))}function ai(e,t){return typeof t=="number"&&Number.isFinite(t)?e.find(i=>t>=i.startDateMs&&t<i.endDateMs)??null:null}var si=class{endpoint;viewerSessionHash=`ocme_vsh_${ze(16)}`;#t;#a=new Set;constructor(e=null,t=!1){this.#t=t,this.endpoint=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?C(e,{allowLocalDev:this.#t}):null}trackPlayback(e,t){if(!this.endpoint||!e||!Number.isFinite(t))return;let i=e.endDateMs-e.startDateMs,a=t-e.startDateMs;if(!Number.isFinite(i)||i<=0||a<0||a>i)return;let s=a/i;for(let[r,n]of ti){if(s<n)break;let l=`${e.id}:${r}`;if(this.#a.has(l))continue;let c=JSON.stringify({contractVersion:"sponsor-commerce/v1",schemaVersion:"ocme_ad_telemetry/v1",eventId:`ocme_ad_${ze(12)}`,eventType:r,placementId:e.placementId,adOrderId:e.adOrderId??e.placementId,adCreativeId:e.adCreativeId??e.id,targetChannelId:e.channelId,viewerSessionHash:this.viewerSessionHash,playheadMs:Math.round(a),deliveryMode:"sgai_daterange",writesToPlayRecords:!1,occurredAt:new Date().toISOString()});pt(this.endpoint,c,2048)&&(this.#a.size>=512&&this.#a.delete(this.#a.values().next().value),this.#a.add(l))}}};function Ce(e){return!!(e&&typeof e=="object"&&e.name==="AbortError")}var ri=()=>Promise.all([import("/v1/assets/hls-1cdeb2c8f7.js"),Promise.resolve().then(()=>(Lt(),nt))]),Ve=null;function ni(){return Ve??=ri().catch(e=>{throw Ve=null,e})}function oi(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=typeof window<"u"&&!!window.MSStream,i=(/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)&&!t,a=/^((?!chrome|android).)*safari/i.test(e);return!i&&!a?!1:document.createElement("video").canPlayType("application/vnd.apple.mpegurl")!==""}var li=class{#t;#a;#i=null;#y=null;currentOptions=null;#S=0;#u=null;#w=null;#n=0;#x=0;#c=0;#k=!1;#L=0;#m=0;#o=!1;#l=0;#g=!1;#r=!1;#v=!1;#C=!1;#h=!1;#d=!1;#T=()=>{this.#d||(this.#r=!1,this.currentOptions&&!this.#t.paused&&(this.#v=!0),this.#n=0,this.#x=0,this.#a.onBuffering(!1),this.#a.onPlaying(),this.#L=this.#t.currentTime,this.#m=Date.now())};#b=()=>{this.#d||this.#C||this.#h||!this.currentOptions||(this.#t.ended||(this.#r=!0),this.#a.onPaused?.())};#f=()=>{this.#d||(this.#a.onBuffering(!0),!this.#r&&this.#k&&this.#A().ahead<.15&&this.#_(!0))};#D=()=>{this.#d||(this.#a.onTimeUpdate(this.#t.currentTime||0,Number.isFinite(this.#t.duration)?this.#t.duration:0),this.#t.currentTime!==this.#L&&(this.#L=this.#t.currentTime,this.#m=Date.now()),this.#B(),!this.#r&&this.#k&&this.#A().ahead<.15&&this.#_(!0))};#U=()=>{if(this.#d||this.#h)return;let e=this.#t.error?.code;this.#a.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)};constructor(e,t){this.#t=e,this.#a=t,this.#p(!0)}#p(e){let t=e?"addEventListener":"removeEventListener";for(let[i,a]of[["playing",this.#T],["pause",this.#b],["waiting",this.#f],["timeupdate",this.#D],["error",this.#U]])this.#t[t](i,a)}isUserPaused(){return this.#r}setUserPaused(e){this.#r=e}prepareResume(){let e=this.#r;if(this.#r=!1,this.#i){let t=!!this.currentOptions?.isLive;if((!this.#g||e&&t)&&(this.#g=!0,this.#i.startLoad(t?-1:0)),e&&t){let i=this.#i.liveSyncPosition;typeof i=="number"&&Number.isFinite(i)&&i>(this.#t.currentTime||0)+1.5&&(this.#t.currentTime=i)}return}if(e&&this.currentOptions?.isLive&&this.currentOptions.type==="hls"){let t=this.resolveSafeReloadUrl();t&&this.#P(t)}}#P(e){this.#C=!0;try{this.#t.src=e,this.#t.load()}finally{this.#C=!1}}async load(e){if(this.teardownPlayback(),this.#a.prepareOutput&&!this.#a.prepareOutput())return;let t=this.#l;this.#r=!1,this.#n=0,this.#x=0,this.#c=0,this.#k=!1;let i=C(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!i){this.#a.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.currentOptions={...e,url:i},this.#v=e.autoplay,this.#t.muted=e.muted,this.#t.setAttribute("playsinline",""),this.#t.setAttribute("webkit-playsinline","true"),e.type!=="hls"||oi()){if(e.type!=="hls"){let a=Qe(e.mimeType);a&&this.#t.setAttribute("data-ocme-mime",a)}this.#P(i),e.autoplay&&await this.#E(t);return}try{let[a,{createHls:s}]=await ni();if(this.#d||t!==this.#l)return;let r=a.default;if(this.#y=r,!r.isSupported()){this.#P(i),e.autoplay&&await this.#E(t);return}let n=s(r,e);this.#i=n,n.attachMedia(this.#t),n.loadSource(i);let l=()=>this.#d||t!==this.#l||this.#i!==n,c=h=>h.map((o,d)=>({index:d,height:o.height||1080,bitrate:o.bitrate||0}));n.on(r.Events.MANIFEST_PARSED,(h,o)=>{l()||(this.#a.onLevels(c(o.levels),n.currentLevel),this.#r||(this.#g=!0,n.startLoad(e.isLive?-1:0),e.autoplay&&this.#E(t)))}),n.on(r.Events.LEVEL_SWITCHED,(h,o)=>{l()||(this.#a.onLevels(c(n.levels),o.level),this.#B())}),r.Events?.LEVEL_UPDATED&&n.on(r.Events.LEVEL_UPDATED,(h,o)=>{l()||this.#a.onSponsorDateRanges?.(ii(o?.details?.dateRanges))}),n.on(r.Events.FRAG_LOADED,()=>{l()||!this.#t.paused&&!this.#r&&(this.#n=0,this.#x=0)}),n.on(r.Events.ERROR,(h,o)=>{if(!l()){if(o.response?.code===403){this.#$("Segment signature expired (403); refreshing manifest");return}if(o.details==="bufferAppendError"||o.details==="bufferAddCodecError"||o.details==="fragParsingError"){this.#k=!0;let{ahead:d}=this.#A();if(d>.35)return;this.#_(!0);return}if(o.details==="bufferStalledError"&&this.#k){this.#_(!0);return}if(o.fatal){if(o.type===r.ErrorTypes.MEDIA_ERROR){this.#_();return}if(o.type===r.ErrorTypes.NETWORK_ERROR){this.#$(`Network error (${o.details})`);return}this.#a.onError("ERR_HLS_FATAL",`Fatal HLS error: ${o.details}`,!0)}}}),this.#R()}catch(a){if(this.#d||t!==this.#l)return;this.#a.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async#E(e=this.#l){if(!(!this.#v||this.#d||this.#r||e!==this.#l))try{await this.#t.play()}catch(t){if(this.#d||e!==this.#l||Ce(t))return;if(t?.name==="NotAllowedError"&&!this.#t.muted){this.#t.muted=!0,this.#a.onAutoplayBlocked();try{if(this.#d||this.#r||e!==this.#l)return;await this.#t.play()}catch(i){if(Ce(i))return}}}}#A(){let e=this.#t.currentTime||0;try{let t=this.#t.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let a=0;a<t.length;a++)if(e>=t.start(a)-.1&&e<=t.end(a)+.1){let s=t.end(a);return{ahead:Math.max(0,s-e),bufferedEnd:s}}let i=t.end(t.length-1);return{ahead:Math.max(0,i-e),bufferedEnd:i}}catch{return{ahead:0,bufferedEnd:e}}}#_(e=!1){if(!this.#i||!this.currentOptions||this.#d||this.#r)return;let t=Date.now();if(!(!(e&&this.#A().ahead<.25)&&t-this.#c<2500)){if(this.#c=t,this.#S++,this.#x++,this.#a.onRecovering("Recovering stream codec boundary"),e&&this.#y){this.#k=!1;let{bufferedEnd:i}=this.#A(),a=Math.max(this.#t.currentTime||0,i)+.15,s=this.#i,r=this.#l;s.once(this.#y.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.#i!==s||this.#d||r!==this.#l||this.#r||(this.#t.currentTime=a,this.#g=!0,s.startLoad(a),this.#E(r))})}),s.recoverMediaError();return}this.#x===1?this.#i.recoverMediaError():this.#x===2?(this.#i.swapAudioCodec(),this.#i.recoverMediaError()):this.#x<=4?this.#$("Resetting pipeline after codec transition"):this.#a.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}setAirPlaying(e){if(this.#o=e,e&&!this.#r){let t=this.#l;this.#i&&!this.#t.paused&&(this.#g=!0,this.#i.startLoad(this.currentOptions?.isLive?-1:0)),this.#t.paused||setTimeout(()=>{!this.#d&&!this.#t.paused&&!this.#r&&t===this.#l&&this.#E(t)},300)}}resolveSafeReloadUrl(){if(!this.currentOptions)return null;let e=this.currentOptions.allowLocalDev===!0,t=C(this.currentOptions.url,{allowLocalDev:e});if(!t)return null;if(!this.#i&&this.currentOptions.isLive)try{let i=new URL(t);return i.searchParams.set("_live",String(Date.now())),C(i.toString(),{allowLocalDev:e})}catch{return null}return t}#$(e){if(this.#d||!this.currentOptions||this.#r||this.#u)return;if(this.#n>=6){this.#a.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=this.#o?2e3:1e3,i=Math.max(t,Math.min(16e3,1e3*Math.pow(2,this.#n)));this.#n++,this.#S++,this.#a.onRecovering(e);let a=this.#l;this.#u=setTimeout(()=>{this.#u=null,this.#O(a)},i)}#R(){this.#i&&(this.#w&&clearInterval(this.#w),this.#m=Date.now(),this.#w=setInterval(()=>{!this.currentOptions?.isLive||this.#t.paused||this.#r||Date.now()-this.#m>8e3&&this.#i&&(this.#m=Date.now(),this.#g=!0,this.#i.startLoad(-1))},2e3))}jumpToLiveEdge(){this.#i&&typeof this.#i.liveSyncPosition=="number"&&(this.#t.currentTime=this.#i.liveSyncPosition,this.#g=!0,this.#i.startLoad(-1))}setQualityLevel(e){this.#i&&(this.#i.currentLevel=e)}handleOnline(){!this.#v||this.#d||!this.currentOptions||(this.#n=0,this.#O(this.#l,!0))}#O(e,t=!1){if(this.#d||!this.currentOptions||e!==this.#l||this.#r)return;let i=this.resolveSafeReloadUrl();i&&(this.#i?(this.#i.loadSource(i),this.#g=!0,this.#i.startLoad(this.currentOptions.isLive?-1:0),t&&this.#t.paused&&this.#E(e)):(this.#P(i),this.#E(e)))}handleVisibilityChange(e){!this.#i||!this.currentOptions?.isLive||this.#r||e&&!this.#t.paused&&(this.#g=!0,this.#i.startLoad(-1))}#B(){let e=0;try{let r=this.#t.buffered;for(let n=0;n<r.length;n++)if(this.#t.currentTime>=r.start(n)&&this.#t.currentTime<=r.end(n)){e=Math.max(0,Math.round((r.end(n)-this.#t.currentTime)*10)/10);break}}catch{}let t=null;if(this.#i?.playingDate instanceof Date)t=this.#i.playingDate.getTime();else if(typeof this.#t.getStartDate=="function"){let r=this.#t.getStartDate();r instanceof Date&&!Number.isNaN(r.getTime())&&(t=r.getTime()+this.#t.currentTime*1e3)}let i=this.#i&&this.#i.currentLevel>=0?this.#i.levels[this.#i.currentLevel]:void 0,a=this.#t,s=a.videoWidth&&a.videoHeight?`${a.videoWidth}x${a.videoHeight}`:i?`${i.width}x${i.height}`:void 0;this.#a.onStatsUpdate({codec:i?`${i.videoCodec||"avc1"} / ${i.audioCodec||"mp4a"}`:void 0,resolution:s,bitrateKbps:i?Math.round(i.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.#S})}teardownPlayback(){this.#l++,this.#g=!1,this.#v=!1,this.currentOptions=null,this.#k=!1,this.#h=!0,this.#C=!0;try{this.#u&&(clearTimeout(this.#u),this.#u=null),this.#w&&(clearInterval(this.#w),this.#w=null),this.#i&&(this.#i.destroy(),this.#i=null),this.#t.removeAttribute("src"),this.#t.load()}finally{this.#h=!1,this.#C=!1}}dispose(){this.#d=!0,this.#p(!1),this.teardownPlayback()}},ci=["96x96","128x128","192x192","256x256","384x384","512x512"];function di(e){let t=e.split(/[?#]/)[0]?.toLowerCase()??"";if(t.endsWith(".webp"))return"image/webp";if(t.endsWith(".png"))return"image/png";if(t.endsWith(".jpg")||t.endsWith(".jpeg"))return"image/jpeg";if(t.endsWith(".avif"))return"image/avif"}function hi(e,t){if(t&&t.length>0)return t.slice(0,12);if(!e)return[];let i=di(e);return ci.map(a=>({src:e,sizes:a,...i?{type:i}:{}}))}var ui=class{#t=null;#a=new Map;#i=0;register(e){this.#a.set(e.id,e)}unregister(e){this.#a.delete(e),this.#t?.id===e&&(this.#t=null,this.#u())}claimActive(e){let t=this.#a.get(e);t&&(this.#t&&this.#t.id!==e&&this.#t.pauseFromCoordinator(),this.#t=t,this.#S(t,!0))}updateMetadata(e){this.#t?.id===e&&this.#S(this.#t,!0)}updatePosition(e,t=!1){if(this.#t?.id!==e)return;let i=Date.now();!t&&i-this.#i<2e3||(this.#i=i,this.#y(this.#t.getMediaSessionPayload()))}#y(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let i=t.mediaSession;try{if(i.playbackState=e.isPlaying?"playing":"paused",!i.setPositionState)return;if(e.isLive){i.setPositionState();return}let a=e.durationSec??0,s=e.currentTimeSec??0;Number.isFinite(a)&&a>0&&Number.isFinite(s)&&s>=0&&i.setPositionState({duration:a,playbackRate:e.playbackRate&&e.playbackRate>0?e.playbackRate:1,position:Math.min(s,a)})}catch{}}#S(e,t){let i=typeof navigator<"u"?navigator:void 0;if(!i||!("mediaSession"in i))return;let a=i.mediaSession,s=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:s.title,artist:s.artist,album:s.album??"OCME Broadcast Network",artwork:hi(s.artworkUrl,s.artwork)}));try{a.setActionHandler("play",s.onPlay),a.setActionHandler("pause",s.onPause),a.setActionHandler("stop",s.onStop??s.onPause),a.setActionHandler("previoustrack",s.onPrev??null),a.setActionHandler("nexttrack",s.onNext??null),a.setActionHandler("seekto",!s.isLive&&s.onSeekTo?r=>{typeof r.seekTime=="number"&&Number.isFinite(r.seekTime)&&s.onSeekTo(r.seekTime)}:null),a.setActionHandler("seekbackward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(-(r.seekOffset&&r.seekOffset>0?r.seekOffset:10)):null),a.setActionHandler("seekforward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(r.seekOffset&&r.seekOffset>0?r.seekOffset:10):null)}catch{}t&&(this.#i=Date.now(),this.#y(s))}#u(){let e=typeof navigator<"u"?navigator:void 0;if(!e||!("mediaSession"in e))return;let t=e.mediaSession;try{t.metadata=null,t.playbackState="none";for(let i of["play","pause","stop","previoustrack","nexttrack","seekto","seekbackward","seekforward"])try{t.setActionHandler(i,null)}catch{}}catch{}}},pi=class{#t=null;#a=!1;async sync(e){if(!e){await this.release();return}if(this.#t||this.#a)return;let t=typeof navigator<"u"?navigator:void 0;if(t?.wakeLock&&!(typeof document<"u"&&document.visibilityState!=="visible")){this.#a=!0;try{this.#t=await t.wakeLock.request("screen")}catch{}finally{this.#a=!1}}}async release(){let e=this.#t;if(this.#t=null,e)try{await e.release()}catch{}}},B=new ui,mi=class{#t=null;#a;#i;#y;#S;#u=null;#w=0;#n=!1;#x=!1;#c=!1;#k=!1;#L=!1;#m=!1;#o;#l;#g=()=>{Promise.resolve().then(()=>(Mt(),ot)).then(({bindCast:e,whenCastReady:t})=>{this.#m||this.#o||!this.#c||(this.#l?.(),this.#l=t(()=>{this.#m||this.#o||(this.#o=e(()=>this.#S,this.#i,this.#a,(i,a,s)=>{this.#L=i,a?this.#f({castState:"connected",remoteTargetKind:"chromecast",remoteDeviceName:s||"Chromecast"}):this.#r.remoteTargetKind==="chromecast"&&this.#T(),this.#b()}))}))}).catch(()=>{})};#r={airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none"};#v=e=>{let t=e.availability==="available";this.#f({airplayAvailable:t})};#C=()=>{let e=!!this.#t?.webkitCurrentPlaybackTargetIsWireless;if(e&&!this.#x){this.#a.onBlockedRemote?.();return}this.#a.onAirPlayWirelessChange(e),this.#f({castState:e?"connected":this.#r.airplayAvailable||this.#r.remoteAvailable?"available":"unavailable",remoteTargetKind:e?"airplay":"none",remoteDeviceName:e?"AirPlay":void 0})};#h=()=>{if(!this.#c)return this.#a.onBlockedRemote?.();this.#f({castState:"connecting",remoteTargetKind:"remote-playback"})};#d=()=>{if(!this.#c)return this.#a.onBlockedRemote?.();this.#f({castState:"connected",remoteTargetKind:"remote-playback",remoteDeviceName:"TV"})};#T=()=>{this.#f({castState:this.#r.remoteAvailable?"available":"unavailable",remoteTargetKind:"none",remoteDeviceName:void 0})};constructor(e,t={}){this.#a=e,this.#y=!!t.nativeOnly,this.#i=!!t.allowLocalDev,this.#S=t.castReceiverAppId}setReceiverAppId(e){this.#S=e}getSnapshot(){return this.#r}bindMedia(e){if(this.#D(),this.#m)return;let t=e;this.#t=t,this.#n=typeof window<"u"&&("WebKitPlaybackTargetAvailabilityEvent"in window||typeof t.webkitShowPlaybackTargetPicker=="function"),this.setPermissions(!1,!1),this.#n&&(t.addEventListener("webkitplaybacktargetavailabilitychanged",this.#v),t.addEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#C),typeof t.webkitShowPlaybackTargetPicker=="function"&&this.#f({airplayAvailable:!0})),!this.#n&&t.remote&&(t.remote.addEventListener("connecting",this.#h),t.remote.addEventListener("connect",this.#d),t.remote.addEventListener("disconnect",this.#T))}setPermissions(e,t){let i=this.#t,a=this.#c!==t;if(this.#x=e,this.#c=t,!i)return!0;a&&(this.#l?.(),t&&!this.#y&&!this.#n&&typeof window<"u"&&this.#g());let s=this.#n?e:t;if(s?i.removeAttribute("disableremoteplayback"):i.setAttribute("disableremoteplayback",""),"disableRemotePlayback"in i&&(i.disableRemotePlayback=!s),i.setAttribute("x-webkit-airplay",e?"allow":"deny"),a&&!this.#n&&i.remote){let r=++this.#w;if(!t)this.#u!==null&&i.remote.cancelWatchAvailability(this.#u).catch(()=>{}),this.#u=null,this.#k=!1,this.#b();else try{i.remote.watchAvailability(n=>{this.#m||i!==this.#t||r!==this.#w||(this.#k=!!n,this.#b())}).then(n=>{if(this.#m||i!==this.#t||r!==this.#w){i.remote?.cancelWatchAvailability(n).catch(()=>{});return}this.#u=n}).catch(()=>{})}catch{}}return(e||!i.webkitCurrentPlaybackTargetIsWireless)&&(s||i.remote?.state!=="connected"&&i.remote?.state!=="connecting")}#b(){let e=this.#k||this.#L,t=this.#r.castState==="connected"||this.#r.castState==="connecting";this.#f({remoteAvailable:e,castState:t?this.#r.castState:e?"available":"unavailable"})}promptAirPlay(){if(this.#x)try{this.#t?.webkitShowPlaybackTargetPicker?.()}catch{}}async promptRemotePlayback(e){if(this.#c){if(e&&this.#o&&this.#L){try{await this.#o.load(e)&&this.#t?.pause()}catch{}return}if(this.#t?.remote&&!this.#n)try{await this.#t.remote.prompt()}catch{}}}stopCasting(){this.#o?.stop()}isCafConnected(){return this.#o?.connected()??!1}toggleCafPlayPause(){this.isCafConnected()&&this.#o?.toggle()}seekCaf(e){this.isCafConnected()&&this.#o?.seek(e)}#f(e){let t={...this.#r,...e};t.airplayAvailable===this.#r.airplayAvailable&&t.remoteAvailable===this.#r.remoteAvailable&&t.castState===this.#r.castState&&t.remoteTargetKind===this.#r.remoteTargetKind&&t.remoteDeviceName===this.#r.remoteDeviceName||(this.#r=t,this.#a.onStateChange(t))}#D(){let e=this.#t;e&&(this.#w++,e.removeEventListener("webkitplaybacktargetavailabilitychanged",this.#v),e.removeEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#C),e.remote&&(e.remote.removeEventListener("connecting",this.#h),e.remote.removeEventListener("connect",this.#d),e.remote.removeEventListener("disconnect",this.#T),this.#u!==null&&e.remote.cancelWatchAvailability(this.#u).catch(()=>{})),this.#u=null,this.#t=null)}dispose(){this.#m=!0,this.#l?.(),this.#o?.dispose(),this.#D()}},gi=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function X(e,t=160){return typeof e!="string"?"":e.replace(gi,"").trim().slice(0,t)}var bi=class{#t=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let i=navigator.modelContext;if(!i||typeof i.registerTool!="function")return;let a=s=>{i.registerTool(s),this.#t.push(s.name)};a({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{isPlaying:s.isPlaying,currentTimeSec:s.currentTimeSec,durationSec:s.durationSec,muted:s.muted,captionsEnabled:s.captionsEnabled,isLive:s.isLive}}}),a({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:X(s.title,160),channelSlug:X(s.channelSlug,64),c2paVerificationState:s.c2paVerificationState}}}),a({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:s.creators.slice(0,16).map(r=>({name:X(r.name,80),role:X(r.role,40)})),splits:s.splits.slice(0,24).map(r=>({name:X(r.name,80),role:X(r.role,40),shareBps:r.shareBps}))}}}),e==="transport"&&a({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:s,value:r})=>(s==="play"?t.play():s==="pause"?t.pause():s==="seek"&&typeof r=="number"?t.seek(r):s==="setMuted"&&typeof r=="boolean"?t.setMuted(r):s==="setCaptions"&&typeof r=="boolean"&&t.setCaptions(r),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.#t=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.#t)try{e.unregisterTool(t)}catch{}this.#t=[]}},fi=/^z?[1-9A-HJ-NP-Za-km-z]{44,48}$/,We=/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;function je(e){if(!e||/[\u0000-\u0020\u007f\s]/.test(e))return null;let t=e.split(":");if(t.length<5||t[0]!=="did"||t[1]!=="webvh")return null;let i,a,s;if(t.length>=6&&fi.test(t[2]??"")&&(t[3]?.includes(".")??!1)&&We.test((t[3]??"").toLowerCase()))i=t[3].toLowerCase(),a=(t[4]??"").toLowerCase(),s=t.slice(5);else if((t[2]?.includes(".")??!1)&&We.test((t[2]??"").toLowerCase()))i=t[2].toLowerCase(),a=(t[3]??"").toLowerCase(),s=t.slice(4);else return null;if(a==="split-sheet"&&(a="splitsheet"),!a||s.length===0||s.some(n=>n.length===0))return null;let r=a==="showrunner"&&s.length===3&&s[1].toLowerCase()==="site";return s.length!==1&&!r?null:(r&&(s=[s[0],"site",s[2]]),{envBucket:i==="prod.ocmeregistry.com"||i==="did.ocmeregistry.com"?"prod":i==="dev.ocmeregistry.com"?"dev":i==="local-did.ocmeregistry.com"?"local":`host:${i}`,kind:a,canonicalId:s.join(":")})}function vi(e,t){let i=e.trim();if(!i||!t||t.length===0)return!1;let a=je(i);for(let s of t){let r=typeof s=="string"?s.trim():"";if(r){if(r===i)return!0;if(a){let n=je(r);if(n&&n.kind===a.kind&&n.envBucket===a.envBucket&&n.canonicalId===a.canonicalId)return!0}}}return!1}var Ee="0.4.2",yi=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;#t=null;engine=null;#a=new Set;#i;#y;#S;#u=new bi;#w=new pi;#n;#x;#c;#k;#L;#m=null;#o=null;#l=null;#g=0;#r=!1;#v=0;#C=0;#h=0;#d=0;#T=!1;#b=!1;#f=!1;#D;#U=1;#p=null;#P;#E;#A={};#_=()=>this.engine?.handleOnline();#$=()=>this.setPipState(!0);#R=()=>this.setPipState(!1);#O(e){return e.webkitPresentationMode==="picture-in-picture"||typeof document<"u"&&document.pictureInPictureElement===e}#B=()=>{this.#t&&this.setPipState(this.#O(this.#t))};#V=()=>{if(typeof document<"u"){let e=document.visibilityState==="visible";this.engine?.handleVisibilityChange(e),!e&&this.#e.mode==="hero-ambient"&&this.#e.muted&&this.#e.isPlaying&&this.#t?.pause(),this.#M()}};#e;constructor(e={}){this.#c=!!e.allowLocalDev,this.#k=e.startPaused===!0,this.#L=e.workerPath,e.disableQoE||(this.#i=new Xt(null,this.#c)),this.#y=new si(e.adTelemetryEndpoint??null,this.#c),this.#S=e.onSponsorCueChange;let t=re[e.skinId??"ocme-liquid-glass"]??re["ocme-liquid-glass"];this.#n=new mi({onStateChange:a=>{this.#s({airplayAvailable:a.airplayAvailable,remoteAvailable:a.remoteAvailable,castState:a.castState,remoteTargetKind:a.remoteTargetKind,remoteDeviceName:a.remoteDeviceName})},onAirPlayWirelessChange:a=>{this.engine?.setAirPlaying(a)},onBlockedRemote:()=>this.#j(),onCafRemoteControl:a=>{a.connected?(this.#s({...typeof a.isPaused=="boolean"?{isPlaying:!a.isPaused}:{},...typeof a.currentTimeSec=="number"?{currentTimeSec:a.currentTimeSec}:{}}),B.updatePosition(this.instanceId,!0)):this.#s({isPlaying:!1})}},{allowLocalDev:this.#c,nativeOnly:e.nativeOnly});let i=e.mode??"cinema";this.#e={ready:!1,mode:i,collapsed:i==="mini-dock"?e.collapsed??!0:!1,locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:e.startMuted===!0||i==="hero-ambient"||i==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:i==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none",isFullscreen:!1,pipSupported:!1,isInPip:!1,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(le),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null,activeSponsorCue:null,sponsorCues:[]}}getState(){return this.#e}get activeSponsorCue(){return this.#e.activeSponsorCue}getAdTelemetryEndpoint(){return this.#y.endpoint}setAdTelemetryEndpoint(e){this.#y.setEndpoint(e)}isUserPaused(){return this.engine?this.engine.isUserPaused():this.#b}getLabels(){return Zt[this.#e.locale]}subscribe(e){return this.#a.add(e),e(this.#e),()=>this.#a.delete(e)}#s(e){this.#e={...this.#e,...e};for(let t of this.#a)t(this.#e)}#te(e){if(typeof document>"u"||typeof window>"u"||!(typeof HTMLVideoElement<"u"?e instanceof HTMLVideoElement:e.tagName?.toUpperCase()==="VIDEO"))return!1;let t=e;if(t.disablePictureInPicture)return!1;let i=!!(window.top===window&&window.documentPictureInPicture?.requestWindow),a=!!(document.pictureInPictureEnabled&&typeof t.requestPictureInPicture=="function"),s=!!(typeof t.webkitSupportsPresentationMode=="function"&&t.webkitSupportsPresentationMode("picture-in-picture"));return i||a||s}#H=()=>{let e=this.#W().some(t=>t.mode==="showing");e!==this.#e.captionsEnabled&&this.#s({captionsEnabled:e})};#W(){return Array.from(this.#t?.textTracks??[]).filter(e=>e.kind==="captions"||e.kind==="subtitles")}attachMedia(e){this.#t&&this.#t!==e&&(this.#t.textTracks?.removeEventListener?.("change",this.#H),this.#t.removeEventListener("enterpictureinpicture",this.#$),this.#t.removeEventListener("leavepictureinpicture",this.#R),this.#t.removeEventListener("webkitpresentationmodechanged",this.#B)),this.#t=e,e.textTracks?.addEventListener?.("change",this.#H),this.engine?.dispose(),this.engine=new li(e,{prepareOutput:()=>this.#K(),onPlaying:()=>{if(this.#b=!1,this.#s({isPlaying:!0,isBuffering:!1,error:null}),this.#M(),e.muted||B.claimActive(this.instanceId),B.updateMetadata(this.instanceId),this.#ee(),!this.#r){this.#r=!0;let a=this.#g>0?Math.max(0,Date.now()-this.#g):void 0;this.#N("startup",{startupMs:a})}this.#se()},onPaused:()=>{this.#n.isCafConnected()||(this.#b=this.engine?.isUserPaused()??!0,this.#s({isPlaying:!1,isBuffering:!1}),this.#z(),this.#M(),B.updateMetadata(this.instanceId))},onBuffering:a=>{this.#s({isBuffering:a}),a&&this.#r&&this.#v===0?(this.#v=Date.now(),this.#C+=1,this.#N("rebuffer",{rebufferCount:this.#C})):a||this.#ee()},onTimeUpdate:(a,s)=>{this.#n.isCafConnected()||(this.#s({currentTimeSec:a,durationSec:s}),B.updatePosition(this.instanceId))},onLevels:(a,s)=>this.#s({levels:a,currentLevel:s}),onAutoplayBlocked:()=>this.#s({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.#s({isBuffering:!0}),onError:(a,s,r)=>{this.#s({error:{code:a,message:s,fatal:r},isBuffering:!1}),this.#M(),this.#N("error",{errorCategory:a.includes("SSRF")?"ssrf":a.includes("AUTH")?"auth":"media",includeBitrate:!1})},onStatsUpdate:a=>{let s=Yt(a.playingDateMs);this.#s({stats:a,liveLagSec:s}),this.#F(a.playingDateMs)},onSponsorDateRanges:a=>{this.#F(this.#e.stats.playingDateMs,a)}}),e.addEventListener("enterpictureinpicture",this.#$),e.addEventListener("leavepictureinpicture",this.#R),e.addEventListener("webkitpresentationmodechanged",this.#B);let t=this.#te(e),i=this.#O(e);this.#n.bindMedia(e),B.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",artist:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#p?.channelName||"OCME Network",album:this.#p?this.#p.channelCode?`${this.#p.channelCode} \xB7 ${this.#p.channelName}`:this.#p.channelName:this.#e.activeChannel?.name||"OCME Broadcast Network",artworkUrl:this.#e.manifest?.posterUrl,artwork:this.#e.manifest?.artwork,isLive:this.#e.isLive,isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,playbackRate:this.#t?.playbackRate||1,onPlay:()=>this.play(),onPause:()=>this.pause(),onStop:()=>{this.pause(),!this.#e.isLive&&this.#e.seekable&&this.seek(0)},onPrev:this.#P??(this.#e.channels.length>1?()=>void this.prevChannel():void 0),onNext:this.#E??(this.#e.channels.length>1?()=>void this.nextChannel():void 0),onSeekTo:a=>this.seek(Math.max(0,a)),onSeekBy:a=>this.seek(Math.max(0,this.#e.currentTimeSec+a))})}),typeof window<"u"&&(window.addEventListener("online",this.#_),document.addEventListener("visibilitychange",this.#V)),this.#s({ready:!0,pipSupported:t,isInPip:i}),this.#p?this.loadDirectStream(this.#p):this.#e.manifest&&this.loadManifest(this.#e.manifest)}setMode(e){this.#s({mode:e,...e!=="mini-dock"?{collapsed:!1}:{},aspectMode:e==="hero-ambient"?"cover":"contain"}),this.#M()}setCollapsed(e){if(this.#e.collapsed!==e&&(this.#s({collapsed:e}),!e))if(this.#e.channels.length>0&&!this.#e.manifest){let t=this.#e.channels.find(Y)??this.#e.channels[0],i=this.#x||t.slug||t.channelNumber;this.tuneChannel(i)}else this.#e.manifest&&!this.#e.isPlaying&&this.play()}setFullscreenState(e){this.#e.isFullscreen!==e&&this.#s({isFullscreen:e})}setPipState(e){this.#e.isInPip!==e&&this.#s({isInPip:e})}async togglePictureInPicture(){if(typeof document>"u"||!this.#t||this.#e.manifest?.publicMode?.allowPip===!1)return!1;let e=this.#t;try{if(document.pictureInPictureElement)return await document.exitPictureInPicture(),this.#s({isInPip:!1}),!1;if(typeof e.requestPictureInPicture=="function"&&document.pictureInPictureEnabled!==!1)return await e.requestPictureInPicture(),this.#s({isInPip:!0}),!0;if(typeof e.webkitSupportsPresentationMode=="function"&&typeof e.webkitSetPresentationMode=="function"&&e.webkitSupportsPresentationMode("picture-in-picture")){let t=e.webkitPresentationMode!=="picture-in-picture";return e.webkitSetPresentationMode(t?"picture-in-picture":"inline"),this.#s({isInPip:t}),t}}catch{}return this.#e.isInPip}promptAirPlay(){!this.#e.error&&!this.#e.config.killSwitch.global&&this.#e.config.features.airplay&&this.#e.manifest?.authStrategy==="public"&&this.#n.promptAirPlay()}async promptRemotePlayback(){if(this.#n.isCafConnected()){let t=this.#e.currentTimeSec;this.#n.stopCasting(),this.#e.seekable&&this.seek(t),this.play();return}if(!this.#e.config.features.cast||this.#e.manifest?.authStrategy!=="public"||this.#e.config.killSwitch.global||this.#e.error)return;let e=this.#e.manifest?.sources[0];await this.#n.promptRemotePlayback(e?{url:e.url,type:e.type,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",subtitle:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#e.manifest?.subtitle,artworkUrl:this.#e.manifest?.posterUrl,isLive:this.#e.isLive,currentTimeSec:this.#e.currentTimeSec}:void 0)}#M(){let e=(typeof document>"u"||document.visibilityState==="visible")&&this.#e.isPlaying&&!this.#e.muted&&this.#e.mode!=="audio-card"&&this.#e.mode!=="hero-ambient";this.#w.sync(e)}setLocale(e){this.#s({locale:e})}#q(e,t,i=null){let a=this.#e.config.killSwitch,s=t&&vi(t,a.disabledWorks),r=[e,i?.id,i?.publicOrigin].some(n=>n&&a.disabledChannels?.includes(n));return!a.global&&!s&&!r?!1:(++this.#h,this.#o&&clearInterval(this.#o),this.#z(),this.#I({activeChannel:i,error:{code:s?"ERR_WORK_DISABLED":"ERR_CHANNEL_DISABLED",message:a.reason||(s?"Work unavailable":"Channel temporarily unavailable"),fatal:!0}}),!0)}#j(){this.#I({error:{code:"ERR_REMOTE_OUTPUT_RESTRICTED",message:"Disconnect the wireless display before playing this media.",fatal:!0}})}#K(){let{manifest:e,config:t,error:i}=this.#e,a=e?.authStrategy==="public"&&!i?.fatal&&!t.killSwitch.global&&(e.status==="live"||e.status==="vod"),s=this.#n.setPermissions(a&&t.features.airplay,a&&t.features.cast);return!s&&!i?.fatal&&this.#j(),s}setConfig(e){this.#T=!0,this.#G(e)}#G(e){let t=Xe(e,{allowLocalDev:this.#c});this.#i?.setEndpoint(t.telemetryEndpoint),this.#n.setReceiverAppId(t.castReceiverAppId),t.features.cast||this.#n.stopCasting(),this.#s({config:t}),this.syncWebMcp(t.features.webmcp);let{manifest:i,activeChannel:a,error:s,collapsed:r}=this.#e;!i&&!a||this.#q(a?.slug??i?.slug,i?.provenance.contentDid,a)||(s?.code.endsWith("_DISABLED")&&this.engine&&i?.authStrategy==="public"?(this.#f=r||this.#b,this.retry(),this.#f&&this.pause(),this.#f=!1):this.#K())}setSkin(e){let t=null;typeof e=="string"?t=re[e]??re["ocme-liquid-glass"]:t=ut(e,{allowLocalDev:this.#c,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.#e.activeChannel?.branding.accentColor&&(t=Ne(t,this.#e.activeChannel.branding.accentColor)),this.#s({skin:t}))}setChannels(e){this.#s({channels:e})}async loadBootstrap(e,t){let i=this.#h,a=++this.#d,s=()=>a!==this.#d||i!==this.#h,r=await Gt(e,{allowLocalDev:this.#c}).catch(n=>{if(!s())throw n});if(!r||s())return this.#e.channels;if(this.#x=t,this.#T||this.#G(r.config),this.setChannels(r.channels),this.#A=r.tvGuideBySlug,this.#e.mode==="mini-dock"&&this.#e.collapsed){let n=(t?r.channels.find(l=>l.slug===t||String(l.channelNumber)===t):void 0)??r.channels.find(Y)??r.channels[0]??null;return n&&this.#s({activeChannel:n}),r.channels}if(i===this.#h){if(t)await this.tuneChannel(t);else if(!this.#e.activeChannel&&r.channels.length>0){let n=r.channels.find(Y)??r.channels[0];await this.tuneChannel(n.slug??n.channelNumber)}}return r.channels}#F(e,t=this.#e.sponsorCues){let i=this.#e.activeSponsorCue,a=ai(t,e);a&&e!==null&&this.#y.trackPlayback(a,e);let s=i?.id!==a?.id||i?.startDateMs!==a?.startDateMs||i?.endDateMs!==a?.endDateMs;(s||t!==this.#e.sponsorCues)&&this.#s({activeSponsorCue:a,sponsorCues:t}),s&&this.#S?.(a,t)}#I(e={}){this.#n.stopCasting(),this.#n.setPermissions(!1,!1),this.engine?.teardownPlayback(),this.#F(null,[]),this.#s({isPlaying:!1,isBuffering:!1,...e}),this.#M(),B.updateMetadata(this.instanceId)}async tuneChannel(e){this.#p=null,this.#P=void 0,this.#E=void 0,this.#b=!1;let t=this.#e.channels.find(l=>typeof e=="number"?l.channelNumber===e:l.slug!==null&&l.slug===e||String(l.channelNumber)===e);if(!t){this.#s({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}let i=t.slug?this.#A[t.slug]:void 0,a=Ue(t,i),s=this.#e.skin.id==="channel-brand"?Ne(re["channel-brand"],t.branding.accentColor):this.#e.skin;this.#ae({displayNumber:t.displayNumber,title:t.name,subtitle:i?.nowPlaying?.title||t.tagline,isLive:Y(t)});let r=!!(this.#e.activeChannel&&this.#e.activeChannel.id!==t.id);this.#g=Date.now(),this.#r=!1,this.#v=0,this.#C=0,r&&this.#i?.report({event:"zap",surfaceMode:this.#e.mode,targetType:"channel",targetId:t.slug||String(t.channelNumber)||"unknown",playerVersion:Ee}),this.#s({activeChannel:t,collapsed:this.#f&&this.#e.collapsed,peekingChannel:null,peekingManifest:null,skin:s,error:null});let n=++this.#h;await this.loadManifest(a,{fromChannel:t,preAllocatedGen:n}),n===this.#h&&this.#e.activeChannel?.id===t.id&&(this.#X(t,n),this.#ie(t,n))}#Y(e){let t=r=>r&&Q(r,this.#c)?C(r,{allowLocalDev:this.#c})??void 0:void 0,i=t(e.posterUrl),a=t(e.artworkUrl),s=e.artwork?.map(r=>{let n=t(r.src);return n?{src:n,...r.sizes?{sizes:r.sizes}:{},...r.type?{type:r.type}:{}}:null}).filter(r=>r!==null).slice(0,12);return{safePoster:i,safeArtworkUrl:a,safeArtwork:s}}#Z(e,t){return e||(this.#D=void 0),e&&this.#e.autoplayBlocked?!0:this.#D??t??(this.#e.muted||this.#e.config.autoplayPolicy==="muted-autoplay"||this.#e.mode==="hero-ambient")}#J(){return!this.#k&&!this.#f&&this.#e.config.autoplayPolicy!=="user-gesture"}async loadDirectStream(e){this.#h++,this.#o&&(clearInterval(this.#o),this.#o=null),this.#b=!1,this.#p={...e},this.#P=e.onPrevChannel,this.#E=e.onNextChannel;let t=C(e.hlsUrl,{allowLocalDev:this.#c});if(!t){this.#I({activeChannel:null,error:{code:"ERR_SSRF_BLOCKED",message:"Blocked unsafe stream URL",fatal:!0}});return}let i=e.isLive??!0,{safePoster:a,safeArtworkUrl:s,safeArtwork:r}=this.#Y(e),n={schemaVersion:1,kind:i?"live-channel":"vod-wheel",authStrategy:"public",status:i?"live":"vod",slug:e.channelId,title:e.programTitle||e.channelName,subtitle:e.channelCode||e.channelName,sources:[{url:t,type:"hls",label:i?"Live HLS":"HLS"}],posterUrl:s??a,artwork:r&&r.length>0?r:void 0,provenance:{c2paVerificationState:"none",creators:[],splitState:"dynamic",splits:[]},epg:{nowPlaying:{title:e.programTitle||e.channelName,creatorName:e.creatorName||e.channelName},upcoming:[]}};if(this.#q(e.channelId)){this.#s({manifest:n});return}let l=this.#Z(i,e.muted);this.#F(null,[]),this.#s({activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:n,isLive:i,seekable:!i,muted:l,error:null,levels:[]}),B.updateMetadata(this.instanceId),this.engine&&(this.#n.stopCasting(),await this.engine.load({url:t,type:"hls",isLive:i,autoplay:e.autoplay!==!1&&this.#J(),muted:l,workerPath:this.#L,allowLocalDev:this.#c,hlsOverrides:this.#e.config.hlsOverrides}))}updateMetadata(e){if(e.onPrevChannel!==void 0&&(this.#P=e.onPrevChannel),e.onNextChannel!==void 0&&(this.#E=e.onNextChannel),this.#p){let i={...this.#p};for(let a of["channelName","channelCode","programTitle","creatorName","posterUrl","artworkUrl","artwork","isLive"])e[a]!==void 0&&(i[a]=e[a]);this.#p=i}let t=this.#e.manifest;if(t){let{safePoster:i,safeArtworkUrl:a,safeArtwork:s}=this.#Y(e),r=e.programTitle??t.epg?.nowPlaying?.title??t.title,n=e.creatorName!==void 0?e.creatorName:t.epg?.nowPlaying?.creatorName;this.#s({...e.isLive!==void 0?{isLive:e.isLive,seekable:!e.isLive}:{},manifest:{...t,...e.programTitle!==void 0?{title:e.programTitle}:{},...e.channelCode!==void 0?{subtitle:e.channelCode}:{},...a||i?{posterUrl:a??i}:{},...s?{artwork:s}:{},epg:{nowPlaying:{...t.epg?.nowPlaying??{title:r},...e.programTitle!==void 0?{title:e.programTitle}:{},...n!==void 0?{creatorName:n}:{}},upcoming:t.epg?.upcoming??[]}}})}B.updateMetadata(this.instanceId)}async loadManifest(e,t){t?.preAllocatedGen===void 0&&this.#h++,this.#b=!1,t?.fromChannel||(this.#p=null,this.#P=void 0,this.#E=void 0),!t?.fromChannel&&this.#o&&(clearInterval(this.#o),this.#o=null);let i=Ct(e,{allowLocalDev:this.#c});if(!i){this.#I({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(this.#q(t?.fromChannel?.slug??i.slug,i.provenance.contentDid,t?.fromChannel)){this.#s({manifest:i});return}if(i.authStrategy==="omarchy-sentinel-session"){this.#I({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:i.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let a=i.sources[0],s=i.kind==="live-channel",r=!s&&i.status==="vod",n=this.#Z(s);if(this.#F(null,[]),this.#s({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:s,seekable:r,muted:n,error:null,levels:[]}),i.status==="coming_soon"||i.status==="offline"||i.status==="preparing"||!a){this.#I();return}this.engine&&(this.#n.stopCasting(),await this.engine.load({url:a.url,type:a.type,mimeType:a.mimeType,isLive:s,autoplay:this.#J(),muted:n,workerPath:this.#L,allowLocalDev:this.#c,hlsOverrides:this.#e.config.hlsOverrides}))}async peekChannel(e){if(!e){this.#s({peekingChannel:null,peekingManifest:null});return}let t=this.#e.channels.find(s=>s.slug!==null&&s.slug===e);if(!t)return;let i=Ue(t,t.slug?this.#A[t.slug]:void 0);this.#s({peekingChannel:t,peekingManifest:i});let a=await He(t,{allowLocalDev:this.#c}).catch(()=>null);a&&this.#e.peekingChannel?.slug===e&&this.#s({peekingManifest:{...i,provenance:a.provenance??i.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}})}async#X(e,t){let i=t??this.#h,a=await He(e,{allowLocalDev:this.#c}).catch(()=>null);!a||i!==this.#h||this.#e.activeChannel?.id!==e.id||!this.#e.manifest||(this.#s({manifest:{...this.#e.manifest,provenance:a.provenance??this.#e.manifest.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}}),B.updateMetadata(this.instanceId))}#ie(e,t){this.#o&&clearInterval(this.#o),this.#o=setInterval(()=>{if(t!==this.#h||this.#e.activeChannel?.id!==e.id){this.#o&&(clearInterval(this.#o),this.#o=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.#X(e,t)},15e3)}#ae(e){this.#m&&clearTimeout(this.#m),this.#s({zapBanner:e}),this.#m=setTimeout(()=>{this.#s({zapBanner:null})},2200)}async retry(){this.#b=!1,this.engine?.setUserPaused(!1),this.#s({error:null}),this.#p?await this.loadDirectStream(this.#p):this.#e.activeChannel?await this.tuneChannel(this.#e.activeChannel.slug??this.#e.activeChannel.channelNumber):this.#e.manifest&&await this.loadManifest(this.#e.manifest)}play(){if(this.#e.config.killSwitch.global||this.#e.error?.code.endsWith("_DISABLED"))return;if(this.#b=!1,this.#n.isCafConnected()){this.#e.isPlaying||this.#n.toggleCafPlayPause();return}if(!this.#t)return;this.engine?.prepareResume(),this.#t.muted||B.claimActive(this.instanceId);let e=this.#h;this.#t.play().catch(t=>{e!==this.#h||Ce(t)||t?.name==="NotAllowedError"&&(this.#t&&(this.#t.muted=!0),this.#s({autoplayBlocked:!0,muted:!0}))}),this.#M()}pause(){if(this.#b=!0,this.engine?.setUserPaused(!0),this.#n.isCafConnected()){this.#e.isPlaying&&this.#n.toggleCafPlayPause(),this.#s({isPlaying:!1}),B.updateMetadata(this.instanceId);return}this.#t?.pause(),this.#s({isPlaying:!1}),this.#M(),B.updateMetadata(this.instanceId)}togglePlay(){if(this.#n.isCafConnected()){this.#n.toggleCafPlayPause();return}this.#t?.paused?this.play():this.pause()}setMuted(e){if(this.#n.isCafConnected())return;let t=!e&&this.#e.volume===0?this.#U:this.#e.volume;this.#Q(e,t)}toggleMute(){this.setMuted(!this.#e.muted)}setVolume(e){if(this.#n.isCafConnected()||!Number.isFinite(e))return;let t=Math.max(0,Math.min(1,e));this.#Q(t===0,t)}#Q(e,t){this.#e.isLive&&(this.#D=e),t>0&&(this.#U=t),this.#t&&(this.#t.volume!==t&&(this.#t.volume=t),this.#t.muted=e),this.#s({volume:t,muted:e,autoplayBlocked:e&&this.#e.autoplayBlocked}),this.#M(),!e&&this.#e.isPlaying&&B.claimActive(this.instanceId)}seek(e){if(!this.#e.seekable)return;let t=Math.max(0,Math.min(this.#e.durationSec||e,e));if(this.#n.isCafConnected()){this.#n.seekCaf(t);return}this.#t&&(this.#t.currentTime=t,this.#s({currentTimeSec:t}),B.updatePosition(this.instanceId,!0))}seekBy(e){this.#e.seekable&&this.seek(this.#e.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.#s({currentLevel:e})}toggleAspectMode(){this.#s({aspectMode:this.#e.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){let t=this.#W(),i=t.find(a=>a.mode==="showing")??t.find(a=>a.language===this.#e.locale)??t[0];for(let a of t)a.mode=e&&a===i?"showing":"disabled";this.#H()}setShortcutsEnabled(e){this.#s({shortcutsEnabled:e})}async nextChannel(){if(!this.#e.config.features.channelSwitcher||this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e+1)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}async prevChannel(){if(!this.#e.config.features.channelSwitcher||this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e-1+this.#e.channels.length)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}syncWebMcp(e){this.#u.sync(e,{getStateSnapshot:()=>({isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,muted:this.#e.muted,captionsEnabled:this.#e.captionsEnabled,isLive:this.#e.isLive,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",channelSlug:this.#e.activeChannel?.slug??void 0,c2paVerificationState:this.#e.manifest?.provenance.c2paVerificationState??"none",creators:this.#e.manifest?.provenance.creators??[],splits:this.#e.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}#ee(){if(this.#v>0&&this.#r){let e=Math.max(0,Date.now()-this.#v);this.#v=0,e>=8e3&&this.#N("stall",{stalledMs:e,rebufferCount:this.#C})}}#N(e,t={}){let i=this.#e.manifest;if(!i)return;let a=t.includeBitrate===!1?void 0:this.#e.stats.bitrateKbps,s=typeof a=="number"&&Number.isFinite(a)&&a>0?Math.round(a):void 0;this.#i?.report({event:e,surfaceMode:this.#e.mode,targetType:i.kind==="live-channel"?"channel":"work",targetId:i.slug||i.provenance.contentDid||"unknown",playerVersion:Ee,...t.startupMs!==void 0?{startupMs:Math.round(t.startupMs)}:{},...t.rebufferCount!==void 0?{rebufferCount:t.rebufferCount}:{},...t.stalledMs!==void 0?{stalledMs:Math.round(t.stalledMs)}:{},...t.errorCategory?{errorCategory:t.errorCategory}:{},...s!==void 0?{bitrateKbps:s}:{}})}#se(){!this.#i||this.#l||(this.#l=setInterval(()=>{this.#e.isPlaying&&!this.#e.isBuffering&&this.#N("heartbeat")},3e4))}#z(){this.#l&&(clearInterval(this.#l),this.#l=null)}dispose(){++this.#h,this.#m&&clearTimeout(this.#m),this.#o&&clearInterval(this.#o),this.#z(),this.#t&&(this.#t.textTracks?.removeEventListener?.("change",this.#H),this.#t.removeEventListener("enterpictureinpicture",this.#$),this.#t.removeEventListener("leavepictureinpicture",this.#R),this.#t.removeEventListener("webkitpresentationmodechanged",this.#B)),typeof window<"u"&&(window.removeEventListener("online",this.#_),document.removeEventListener("visibilitychange",this.#V)),this.#w.release(),this.#n.dispose(),this.#u.unregisterAll(),B.unregister(this.instanceId),this.engine?.dispose(),this.engine=null,this.#a.clear()}};function wi(e){if(!e||typeof Element>"u")return!1;let t=e,i=t.tagName?.toUpperCase();return!!(i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||t.isContentEditable)}function xi(e,t,i){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return i.escape(),!0;if(wi(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),i.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let a=e.key.toLowerCase();return a===" "||a==="k"?(e.preventDefault(),i.togglePlay(),!0):a==="m"?(e.preventDefault(),i.toggleMute(),!0):a==="f"?(e.preventDefault(),i.toggleFullscreen(),!0):a==="c"?(e.preventDefault(),i.toggleCaptions(),!0):a==="i"&&i.toggleStats?(e.preventDefault(),i.toggleStats(),!0):a==="g"?(e.preventDefault(),i.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),i.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),i.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),i.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),i.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),i.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),i.prevChannel(),!0):/^[1-9]$/.test(a)?(e.preventDefault(),i.dialChannel(Number(a)),!0):!1}function Ke(e){let t=e.trim().split(":");if(t.length===2){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0");return i*60+a}if(t.length===3){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0"),s=parseFloat(t[2]??"0");return i*3600+a*60+s}return 0}function ki(e,t){let i=[],a=e.replace(/\r/g,"").split(`
`),s=0;for(;s<a.length;){let r=(a[s]??"").trim();if(r.includes("-->")){let[n,l]=r.split("-->"),c=Ke(n??""),h=Ke(l??""),o=(a[s+1]??"").trim(),[d,u]=o.split("#xywh=");if(d&&u){let p=u.split(",").map(m=>parseInt(m,10));if(p.length===4&&p.every(m=>Number.isFinite(m)&&m>=0)){let m=d;try{m=new URL(d,t).toString()}catch{}i.push({startSec:c,endSec:h,imageUrl:m,x:p[0],y:p[1],w:p[2],h:p[3]})}}s+=2;continue}s++}return i}function Si(e,t){for(let i of e)if(t>=i.startSec&&t<i.endSec)return i;return e[e.length-1]??null}function Ci(e,t,i,a=8){let s=Math.max(0,Math.min(1,e))*t,r=i/2,n=a,l=Math.max(a,t-i-a);return Math.max(n,Math.min(l,s-r))}W();var Ei="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";function Ge(e){let t=e.manifest;return e.config.features.cast&&!e.config.killSwitch.global&&!e.error&&t?.authStrategy==="public"&&(t.status==="live"||t.status==="vod")&&!!t.sources[0]&&!/[?#]/.test(t.sources[0].url)&&!e.airplayAvailable&&window.isSecureContext&&/Chrome\//.test(navigator.userAgent)&&window.top===window&&!!document.head.querySelector('meta[name="ocme-cast-sender"][content="on-request"]')}function Li(e,t){let i=window;e.disabled=!0,e.textContent=t?"Buscando dispositivos\u2026":"Looking for TVs\u2026";let a,s=()=>{i.cast?.framework||a?.remove(),e.isConnected&&(i.cast?.framework?e.textContent=t?"Sin dispositivos Cast":"No Cast devices found":(e.disabled=!1,e.textContent=t?"Reintentar Google Cast":"Retry Google Cast"))},r=setTimeout(s,8e3);i.cast?.framework||document.querySelector('script[src*="/cast_sender.js"]')||(i.__onGCastApiAvailable??=()=>{},document.documentElement.setAttribute("data-ocme-sender",""),a=document.createElement("script"),a.src=Ei,a.async=!0,a.referrerPolicy="no-referrer",a.onerror=()=>{clearTimeout(r),s()},document.head.append(a))}var T='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',f={browser:`<svg ${T}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h1"/></svg>`,more:`<svg ${T}><path stroke-width="3.5" d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`,play:`<svg ${T}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${T}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${T}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${T}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${T}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${T}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,exitFullscreen:`<svg ${T}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`,airplay:`<svg ${T}><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 15 17 21 7 21 12 15" fill="currentColor" stroke="none"/></svg>`,cast:`<svg ${T}><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a8 8 0 0 1 8 8"/><path d="M2 16a4 4 0 0 1 4 4"/><circle cx="2.5" cy="19.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,expand:`<svg ${T}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,guide:`<svg ${T}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${T}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,captions:`<svg ${T}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${T}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${T}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${T}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${T}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${T}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function Pi(e){let t=e.core.palette,i=e.core.typography,a=e.core.radii,s=e.core.glass,r={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
  --_skin-bg: ${t.background};
  --_skin-panel: ${t.panelBg};
  --_skin-hover: ${t.surfaceHover};
  --_skin-border: ${t.borderPanel};
  --_skin-border-idle: ${t.borderIdle};
  --_skin-ink: ${t.inkTitle};
  --_skin-meta: ${t.inkMeta};
  --_skin-domain: ${t.inkDomain};
  --_skin-accent: ${t.accent};
  --_skin-accent-bright: ${t.accentBright};
  --_skin-red: ${t.red};
  --_skin-green: ${t.green};
  --_skin-yellow: ${t.yellow};
  --_skin-font-sans: var(--ocme-font-sans, ${r[i.bodyFamily]??r.Inter});
  --_skin-font-display: var(--ocme-font-display, ${r[i.displayFamily]??r.Inter});
  --_skin-font-mono: var(--ocme-font-mono, ${r[i.monoFamily]??r["JetBrains Mono"]});
  --_skin-radius-panel: ${a.panelPx}px;
  --_skin-radius-capsule: ${a.capsulePx}px;
  --_skin-radius-btn: ${a.buttonPx}px;
  --_skin-glass-blur: ${s.blurPx}px;
  --_skin-glass-sat: ${s.saturatePct}%;
  --_skin-glass-alpha: ${s.panelAlpha};
  --_skin-rim-alpha: ${s.specularRimAlpha};
}`}var Ai=`
:host {
  display: block;
  position: relative;
  font-family: var(--_skin-font-sans, system-ui, -apple-system, sans-serif);
  font-size: 14px;
  line-height: 1.4;
  text-align: left;
  color: var(--_skin-ink, #f3f5f8);
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
  --_accent: var(--ocme-accent, var(--_skin-accent, #818cf8));
  --_radius: var(--ocme-radius, var(--_skin-radius-panel, 16px));
  --_ease-glass: cubic-bezier(0.22, 1, 0.36, 1);
  --_ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --_ease-modal: cubic-bezier(0.16, 1, 0.3, 1);
}
:host *, :host *::before, :host *::after {
  box-sizing: border-box;
}
:host([hidden]), [hidden] {
  display: none !important;
}
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 180px;
  aspect-ratio: 16 / 9;
  background: var(--_skin-bg, #090a10);
  border-radius: var(--_radius);
  overflow: hidden;
  container-type: inline-size;
  container-name: ocme-stage;
  outline: none;
  user-select: none;
}
:host(:fullscreen),
:host(:fullscreen) .stage,
.stage.is-fullscreen,
.stage:fullscreen {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: 100dvh;
  border-radius: 0;
  aspect-ratio: auto;
}
.stage.mode-hero-ambient {
  aspect-ratio: auto;
  min-height: 360px;
  border-radius: 0;
}
.stage.mode-hero-ambient::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 90px rgba(0, 0, 0, 0.44);
  z-index: 2;
}
.stage.mode-hero-ambient .media {
  pointer-events: none;
}
.stage.mode-hero-ambient .top-actions [data-act="fit"],
.stage.mode-hero-ambient .top-actions [data-act="guide"],
.stage.mode-hero-ambient .top-actions [data-act="provenance"],
.stage.mode-hero-ambient .scrub-wrap,
.stage.mode-hero-ambient .now-row,
.stage.mode-hero-ambient .time-readout,
.stage.mode-hero-ambient .volume-slider,
.stage.mode-hero-ambient [data-act="play"],
.stage.mode-hero-ambient [data-act="captions"],
.stage.mode-hero-ambient [data-act="palette"],
.stage.mode-hero-ambient [data-act="pip"],
.stage.mode-hero-ambient [data-act="fullscreen"],
.stage.mode-hero-ambient [data-act="airplay"],
.stage.mode-hero-ambient [data-act="cast"] {
  display: none;
}
.stage.mode-hero-ambient .poster-layer {
  transition-duration: 420ms;
}
.stage.mode-hero-ambient .scrim-bottom {
  height: 26%;
}
.stage.mode-hero-ambient .bottom-zone {
  align-items: flex-start;
  pointer-events: none;
}
.stage.mode-hero-ambient .bottom-capsule {
  width: fit-content;
  max-width: max-content;
  padding: 0;
  border: 0;
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
  pointer-events: auto;
}
.stage.mode-hero-ambient .controls-right {
  display: none;
}
.stage.mode-hero-ambient .hud [data-act="mute"] {
  min-height: 44px;
  min-width: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.84));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) 84%, transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 10px 28px rgba(0,0,0,0.48);
  color: #f8fafc;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
  transition: transform 180ms var(--_ease-glass), background 160ms ease, border-color 160ms ease;
}
.stage.mode-hero-ambient .hud [data-act="mute"]:hover {
  border-color: var(--_accent);
  transform: translate3d(0, -1px, 0);
}
.stage.mode-hero-ambient .hud [data-act="mute"]:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.stage.mode-hero-ambient.ambient-controls-badge-only .bottom-zone,
.stage.mode-hero-ambient.ambient-controls-badge-only .scrim-bottom {
  display: none;
}
.stage.mode-hero-ambient.ambient-controls-none .top-whisper,
.stage.mode-hero-ambient.ambient-controls-none .bottom-zone,
.stage.mode-hero-ambient.ambient-controls-none .scrim-top,
.stage.mode-hero-ambient.ambient-controls-none .scrim-bottom {
  display: none;
}
.stage.mode-embed {
  min-height: 180px;
}
.stage.mode-mini-dock {
  position: var(--ocme-mini-position, fixed);
  right: var(--ocme-mini-right, max(16px, env(safe-area-inset-right, 0px)));
  bottom: var(--ocme-mini-bottom, calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px)));
  width: min(var(--ocme-mini-width, 360px), calc(100vw - 32px));
  min-height: 0;
  height: auto;
  aspect-ratio: auto;
  z-index: 9990;
  border-radius: var(--_skin-radius-panel, 16px);
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.84));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) 88%, transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), 0 22px 60px rgba(0,0,0,0.65);
  transition: opacity 240ms var(--_ease-glass), transform 260ms var(--_ease-glass), visibility 0s;
}
.stage.mode-mini-dock.mini-hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(0, 16px, 0) scale(0.96);
  transition: opacity 200ms var(--_ease-glass), transform 220ms var(--_ease-glass), visibility 0s linear 220ms;
}
.mini-restore-pill {
  position: fixed;
  right: max(16px, env(safe-area-inset-right, 0px));
  bottom: calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px));
  z-index: 9991;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(14, 16, 26, 0.9);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  color: var(--_skin-ink, #f3f5f8);
  font-family: var(--_skin-font-sans, system-ui, -apple-system, sans-serif);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), 0 14px 36px rgba(0,0,0,0.55);
  transition: transform 180ms var(--_ease-glass), border-color 180ms var(--_ease-glass);
}
.mini-restore-pill:hover {
  border-color: var(--_accent);
  transform: translate3d(0, -1px, 0);
}
.mini-restore-pill:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.stage.mode-audio-card {
  aspect-ratio: auto;
  min-height: 148px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(145deg, rgba(16,18,30,0.96), rgba(9,10,16,0.98));
  border: 1px solid rgba(255,255,255,0.14);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 14px 36px rgba(0,0,0,0.45);
}
.stage.cursor-hidden {
  cursor: none;
}
.media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
  display: block;
}
.stage.aspect-cover .media {
  object-fit: cover;
}
.stage.mode-audio-card .media {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.poster-layer, .zap-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  opacity: 0;
  transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.poster-layer.visible, .zap-canvas.visible {
  opacity: 1;
}
.scrim-top, .scrim-bottom {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.scrim-top {
  top: 0;
  height: 30%;
  background: linear-gradient(
    to bottom,
    rgba(4,5,10,0.76) 0%,
    rgba(4,5,10,0.48) 30%,
    rgba(4,5,10,0.22) 60%,
    rgba(4,5,10,0.06) 84%,
    rgba(4,5,10,0) 100%
  );
}
.scrim-bottom {
  bottom: 0;
  height: 40%;
  background: linear-gradient(
    to top,
    rgba(4,5,10,0.84) 0%,
    rgba(4,5,10,0.56) 28%,
    rgba(4,5,10,0.26) 58%,
    rgba(4,5,10,0.07) 82%,
    rgba(4,5,10,0) 100%
  );
}
.hud-visible .scrim-top,
.hud-visible .scrim-bottom {
  opacity: 1;
}
.glass {
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.78));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) calc(var(--_skin-glass-alpha, 0.78) * 100%), transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.14);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,var(--_skin-rim-alpha, 0.16)),
    inset 0 0 0 0.5px rgba(255,255,255,0.05),
    0 14px 36px rgba(0,0,0,0.46),
    0 2px 8px rgba(0,0,0,0.24);
}
.hud {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(10px, 2cqi, 22px);
  padding-bottom: calc(clamp(10px, 2cqi, 22px) + env(safe-area-inset-bottom, 0px));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 240ms var(--_ease-glass), visibility 0s linear 240ms;
  z-index: 4;
}
:host(:fullscreen) .hud,
.stage.is-fullscreen .hud {
  padding-top: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-top, 0px));
  padding-right: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-right, 0px));
  padding-bottom: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-bottom, 0px));
  padding-left: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-left, 0px));
}
.hud-visible .hud {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 240ms var(--_ease-glass), visibility 0s;
}
.top-whisper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  transform: translate3d(0, -8px, 0);
  transition: transform 260ms var(--_ease-glass);
}
.hud-visible .top-whisper {
  transform: translate3d(0, 0, 0);
}
.whisper-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--_skin-radius-capsule, 999px);
  max-width: min(68cqi, 520px);
  min-height: 38px;
}
.ch-num {
  font-family: var(--_skin-font-mono);
  font-size: clamp(11px, 1.4cqi, 13px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--_accent);
  white-space: nowrap;
}
.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(244, 63, 94, 0.2);
  border: 1px solid rgba(244, 63, 94, 0.48);
  color: #fecdd3;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #fb7185;
  animation: ocme-pulse 1.6s ease-in-out infinite;
}
@keyframes ocme-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.82); }
}
.title-truncate {
  font-family: var(--_skin-font-display);
  font-size: clamp(12px, 1.6cqi, 15px);
  font-weight: 600;
  color: var(--_skin-ink, #f3f5f8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.btn {
  appearance: none;
  border: 1px solid rgba(255,255,255,0.14);
  background: rgba(20, 22, 34, 0.72);
  color: var(--_skin-ink, #f3f5f8);
  border-radius: var(--_skin-radius-btn, 12px);
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--_skin-font-sans);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
}
.btn:hover {
  background: rgba(34, 38, 56, 0.9);
  border-color: rgba(255,255,255,0.28);
}
.btn:active:not(:disabled) {
  transform: scale(0.95);
}
.btn.is-active {
  border-color: var(--_accent);
  background: rgba(129, 140, 248, 0.22);
  color: #ffffff;
}
.btn:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.btn svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.btn-accent {
  background: var(--_accent);
  color: #090b10;
  border-color: transparent;
}
.btn-accent:hover {
  filter: brightness(1.08);
  background: var(--_accent);
}
.bottom-zone {
  display: flex;
  flex-direction: column;
  gap: 8px;
  transform: translate3d(0, 10px, 0);
  transition: transform 260ms var(--_ease-glass);
}
.hud-visible .bottom-zone {
  transform: translate3d(0, 0, 0);
}
.bottom-capsule {
  border-radius: var(--_radius);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.now-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.now-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.now-title {
  font-family: var(--_skin-font-display);
  font-size: clamp(13px, 1.8cqi, 16px);
  font-weight: 600;
  color: var(--_skin-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.now-sub {
  font-size: 12px;
  font-weight: 500;
  color: var(--_skin-meta);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.scrub-wrap {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  cursor: pointer;
  touch-action: none;
}
.scrub-wrap:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
  border-radius: 8px;
}
.scrub-wrap.readonly {
  cursor: default;
  touch-action: auto;
}
.scrub-track {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.2);
  overflow: visible;
  transition: height 150ms var(--_ease-glass);
}
.scrub-wrap:not(.readonly):hover .scrub-track,
.scrub-wrap.is-scrubbing .scrub-track {
  height: 6px;
}
.scrub-fill {
  position: relative;
  height: 100%;
  width: 0%;
  background: var(--_accent);
  border-radius: 999px;
}
.scrub-fill::after {
  content: '';
  position: absolute;
  right: -6px;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 2px 6px rgba(0,0,0,0.45);
  transform: translateY(-50%) scale(0);
  transition: transform 160ms var(--_ease-spring);
}
.scrub-wrap:not(.readonly):hover .scrub-fill::after,
.scrub-wrap.is-scrubbing .scrub-fill::after {
  transform: translateY(-50%) scale(1);
}
.scrub-wrap.readonly .scrub-fill::after {
  display: none;
}
.sprite-tip {
  position: absolute;
  bottom: 46px;
  width: 160px;
  height: 90px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.28);
  background-color: #090a10;
  background-repeat: no-repeat;
  box-shadow: 0 12px 28px rgba(0,0,0,0.65);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate3d(0, 6px, 0) scale(0.96);
  transition: opacity 150ms var(--_ease-glass), transform 150ms var(--_ease-glass), visibility 0s linear 150ms;
}
.sprite-tip.visible {
  opacity: 1;
  visibility: visible;
  transform: translate3d(0, 0, 0) scale(1);
  transition: opacity 150ms var(--_ease-glass), transform 150ms var(--_ease-glass), visibility 0s;
}
.controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.controls-left, .controls-right {
  display: flex;
  align-items: center;
  gap: 6px;
}
.time-readout {
  font-family: var(--_skin-font-mono);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--_skin-ink);
  padding: 0 6px;
  white-space: nowrap;
}
.volume-slider {
  width: 76px;
  accent-color: var(--_accent);
  cursor: pointer;
}
.drawer {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top, 0px));
  right: calc(12px + env(safe-area-inset-right, 0px));
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  width: 360px;
  max-width: calc(100% - 24px);
  z-index: 10;
  border-radius: var(--_radius);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(24px, 0, 0);
  transition: opacity 240ms var(--_ease-glass), transform 280ms var(--_ease-glass), visibility 0s linear 280ms;
}
.drawer.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translate3d(0, var(--_drawer-drag-y, 0px), 0);
  transition: opacity 240ms var(--_ease-glass), transform 280ms var(--_ease-glass), visibility 0s;
}
.drawer.is-dragging {
  transition: none !important;
}
.drawer-handle {
  display: none;
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.28);
  margin: -4px auto 2px;
  flex-shrink: 0;
  touch-action: none;
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tabs {
  display: flex;
  gap: 6px;
}
.drawer-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 4px;
}
.ch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.1);
}
.ch-row.active {
  border-color: var(--_accent);
  background: rgba(129, 140, 248, 0.14);
}
.slate-title {
  font-size: 16px;
}
.slate-msg {
  margin: 0;
  color: var(--_skin-meta);
  font-size: 13px;
}
.peek-card {
  flex-direction: column;
  align-items: stretch;
}
.peek-banner {
  font-size: 11px;
  color: var(--_accent);
  font-weight: 600;
}
.peek-sub {
  font-size: 12px;
  color: var(--_skin-meta);
}
.peek-actions {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}
.ch-info {
  min-width: 0;
}
.ch-name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ch-tag {
  font-size: 12px;
  color: var(--_skin-meta);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ch-btns {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
.empty-msg {
  color: var(--_skin-meta);
}
.palette-item {
  justify-content: flex-start;
  width: 100%;
}
.trust-note {
  font-size: 11px !important;
  color: #cbd5e1 !important;
}
.trust-sr {
  font-size: 12px !important;
}
.trust-link {
  color: #93c5fd !important;
}
.trust-heading {
  font-size: 12px !important;
  font-weight: 600 !important;
  margin-top: 4px !important;
}
.trust-empty {
  font-size: 12px !important;
  color: #94a3b8 !important;
}
.trust-did-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
.trust-did-row {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  padding: 8px !important;
  border-radius: 8px !important;
  background: #111827 !important;
  border: 1px solid #334155 !important;
}
.trust-did-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}
.trust-did-label {
  font-size: 11px !important;
  font-weight: 600 !important;
  color: #cbd5e1 !important;
}
.trust-did-actions {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
}
.trust-did-btn {
  appearance: none !important;
  background: #1e293b !important;
  color: #f8fafc !important;
  border: 1px solid #475569 !important;
  border-radius: 6px !important;
  padding: 2px 8px !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}
.trust-verify-link {
  font-size: 11px !important;
  font-weight: 600 !important;
}
.trust-did-val {
  font-family: ui-monospace, monospace !important;
  font-size: 11px !important;
  color: #e2e8f0 !important;
  word-break: break-all !important;
}
/* Locked non-custom-property trust chrome (Board Security Condition) */
.trust-panel {
  background: #0d111a !important;
  color: #f8fafc !important;
  border: 1px solid #334155 !important;
  border-radius: 12px !important;
  padding: 12px !important;
  opacity: 1 !important;
  pointer-events: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
.c2pa-badge {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 5px 10px !important;
  border-radius: 999px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  width: fit-content !important;
  opacity: 1 !important;
}
.c2pa-verified_cryptographic {
  background: #064e3b !important;
  color: #a7f3d0 !important;
  border: 1px solid #10b981 !important;
}
.c2pa-registry_attested {
  background: #172554 !important;
  color: #bfdbfe !important;
  border: 1px solid #3b82f6 !important;
}
.c2pa-self_asserted_unverified {
  background: #451a03 !important;
  color: #fde68a !important;
  border: 1px solid #f59e0b !important;
}
.c2pa-failed {
  background: #450a0a !important;
  color: #fecaca !important;
  border: 1px solid #ef4444 !important;
}
.split-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 12px !important;
  font-variant-numeric: tabular-nums !important;
  color: #e2e8f0 !important;
}
.palette-modal {
  position: absolute;
  inset: 0;
  z-index: 15;
  background: rgba(4, 5, 10, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 48px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 200ms var(--_ease-modal), visibility 0s linear 220ms;
}
.palette-modal.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 200ms var(--_ease-modal), visibility 0s;
}
.palette-box {
  width: min(460px, calc(100% - 24px));
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transform: translate3d(0, -12px, 0) scale(0.97);
  transition: transform 220ms var(--_ease-modal);
}
.palette-modal.open .palette-box {
  transform: translate3d(0, 0, 0) scale(1);
}
.palette-input {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.22);
  background: rgba(9,10,16,0.92);
  color: #f3f5f8;
  font-family: var(--_skin-font-sans);
  font-size: 14px;
}
.palette-input:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.status-slate {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  text-align: center;
  background: radial-gradient(circle at center, rgba(24, 28, 48, 0.86), rgba(9, 10, 16, 0.96));
}
.status-slate.visible {
  display: flex;
}
.cast-stage {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--_accent) 22%, rgba(14,16,26,0.92)), rgba(6,8,14,0.96));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 260ms var(--_ease-glass), visibility 0s linear 260ms;
}
.cast-stage.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 260ms var(--_ease-glass), visibility 0s;
}
.cast-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 24px;
  border-radius: 18px;
  text-align: center;
  max-width: min(360px, 90%);
}
.cast-card svg {
  width: 32px;
  height: 32px;
  color: var(--_accent);
}
.cast-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(52, 211, 153, 0.45);
  color: #a7f3d0;
  font-size: 12px;
  font-weight: 600;
}
.seek-ripple {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 42%;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 200ms var(--_ease-glass);
}
.seek-ripple.left {
  left: 0;
  background: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.22), transparent 70%);
}
.seek-ripple.right {
  right: 0;
  background: radial-gradient(circle at 80% 50%, rgba(255,255,255,0.22), transparent 70%);
}
.seek-ripple.active {
  opacity: 1;
}
.seek-ripple-badge {
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(14, 16, 26, 0.86);
  border: 1px solid rgba(255,255,255,0.2);
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  transform: scale(0.9);
  transition: transform 220ms var(--_ease-spring);
}
.seek-ripple.active .seek-ripple-badge {
  transform: scale(1);
}
.media-frame {
  position: absolute;
  inset: 0;
  pointer-events: auto;
}
.stage.mode-mini-dock .media-frame {
  position: relative;
  inset: auto;
  width: 100%;
  overflow: hidden;
  border-top-left-radius: inherit;
  border-top-right-radius: inherit;
}
.stage.mode-mini-dock.is-collapsed .media-frame,
.stage.mode-mini-dock.is-collapsed .media,
.stage.mode-mini-dock.is-collapsed .poster-layer {
  display: none;
}
.stage.mode-audio-card .media-frame {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.mini-live-chip {
  display: none;
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 3;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}
.stage.mode-mini-dock .mini-live-chip {
  display: inline-flex;
}
.stage.mode-mini-dock.is-collapsed .mini-live-chip {
  display: none;
}
.mini-progress {
  display: none;
  width: 100%;
  height: 2px;
  background: rgba(255,255,255,0.14);
}
.mini-progress-fill {
  height: 100%;
  width: 0%;
  background: var(--_accent);
}
.stage.mode-mini-dock .mini-progress {
  display: block;
}
.stage.mode-mini-dock.is-collapsed .mini-progress {
  display: none;
}
.mini-bar {
  display: none;
  padding: 10px 12px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.stage.mode-mini-dock .mini-bar {
  display: flex;
}
.stage.mode-mini-dock .hud,
.stage.mode-mini-dock .scrim-top,
.stage.mode-mini-dock .scrim-bottom {
  display: none;
}
.stage.mode-mini-dock .media {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  max-height: 220px;
}
.audio-ui {
  display: none;
  flex-direction: column;
  gap: 10px;
}
.stage.mode-audio-card .audio-ui {
  display: flex;
}
.audio-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.audio-row .now-meta {
  flex: 1;
  min-width: 0;
}
.audio-art {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.14);
}
.audio-scrub {
  position: relative;
  height: 28px;
  display: flex;
  align-items: center;
  cursor: pointer;
}
.audio-scrub-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.18);
  overflow: hidden;
}
.audio-scrub-fill {
  height: 100%;
  width: 0%;
  background: var(--_accent);
}
.stage.mode-audio-card .hud,
.stage.mode-audio-card .scrim-top,
.stage.mode-audio-card .scrim-bottom {
  display: none;
}
.eq-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.eq-bar {
  width: 3px;
  height: 8px;
  border-radius: 2px;
  background: var(--_accent);
  transform: scaleY(0.45);
}
.stage.is-playing .eq-bar {
  animation: ocme-eq 0.9s ease-in-out infinite alternate;
}
.eq-bar:nth-child(2) { animation-delay: 0.2s; height: 14px; }
.eq-bar:nth-child(3) { animation-delay: 0.4s; height: 10px; }
@keyframes ocme-eq {
  from { transform: scaleY(0.4); }
  to { transform: scaleY(1); }
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* Pure @container ocme-stage responsiveness */
@container ocme-stage (max-width: 520px) {
  .hud {
    padding: 6px 8px;
  }
  .top-whisper {
    min-height: 30px;
    gap: 6px;
  }
  .whisper-pill {
    max-width: 58cqi;
    min-height: 28px;
    padding: 3px 8px;
    gap: 5px;
    font-size: 11px;
  }
  .hud .btn {
    min-width: 34px;
    min-height: 34px;
    padding: 0 7px;
  }
  .hud .btn.btn-accent,
  .hud [data-act="play"] {
    min-width: 44px;
    min-height: 44px;
  }
  .stage.mode-hero-ambient .hud [data-act="mute"] {
    min-height: 44px;
    min-width: 44px;
    padding: 0 12px;
  }
  .controls-left, .controls-right {
    gap: 2px;
  }
  .bottom-capsule {
    padding: 6px 10px;
    gap: 4px;
  }
  .now-sub {
    display: none;
  }
  .volume-slider, .btn-label, .desktop-only, [data-act="fit"] {
    display: none;
  }
}
@container ocme-stage (max-width: 639px) {
  .volume-slider, .btn-label {
    display: none;
  }
  .drawer-handle {
    display: block;
  }
  .drawer {
    top: auto;
    left: 8px;
    right: 8px;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-width: none;
    height: 72%;
    transform: translate3d(0, 28px, 0);
  }
}
@container ocme-stage (min-width: 640px) and (max-width: 767px) {
  .drawer-handle {
    display: block;
  }
  .drawer {
    top: auto;
    left: 12px;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-width: none;
    height: 68%;
    transform: translate3d(0, 28px, 0);
  }
}
@container ocme-stage (min-width: 768px) and (max-width: 1023px) {
  .drawer {
    width: clamp(280px, 44cqi, 340px);
  }
}
@container ocme-stage (min-width: 1280px) {
  .hud {
    padding: clamp(18px, 2.4cqi, 30px);
  }
  .whisper-pill {
    max-width: 600px;
  }
  .now-title {
    font-size: clamp(15px, 1.8cqi, 22px);
  }
  .btn {
    min-width: 46px;
    min-height: 46px;
  }
  .btn svg {
    width: 20px;
    height: 20px;
  }
  .drawer {
    width: 390px;
  }
}
/* Cinema uses the picture as its canvas. Only the two edges shade on interaction. */
.stage.browser-mode, .stage.is-fullscreen {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  color: inherit;
  background: #000;
  z-index: 2147483646;
}
.stage.browser-mode::backdrop { background: #000; }
.stage:focus-visible { outline: 2px solid var(--_accent); outline-offset: -3px; }
.mode-hero-ambient .options, .mode-hero-ambient [data-act="browser"] { display: none; }
:is(.mode-embed,.mode-cinema) .hud { pointer-events: none; }
:is(.mode-embed,.mode-cinema).hud-visible :is(.top-actions,.controls-row,.scrub-wrap,.now-row .btn) { pointer-events: auto; }
:is(.mode-embed,.mode-cinema) :is(.bottom-capsule,.whisper-pill,.hud .btn,.options summary),
.mini-bar .btn {
  background: transparent;
  color: white;
  border: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
:is(.mode-embed,.mode-cinema) .now-meta { display: none; }
:is(.mode-embed,.mode-cinema) .now-row { position: absolute; right: 0; bottom: 100%; }
:is(.mode-embed,.mode-cinema) .now-row .btn { background: var(--_skin-panel); }
:is(.mode-embed,.mode-cinema) .bottom-capsule { padding: 0; gap: 0; }
:is(.mode-embed,.mode-cinema) .whisper-pill { padding: 0; min-width: 0; text-shadow: 0 1px 4px #000; }
.scrim-top, .scrim-bottom { max-height: 144px; }
.scrim-top { background: linear-gradient(#000c,transparent); }
.scrim-bottom { background: linear-gradient(transparent,#000e); }
.stage .hud .btn, .mini-bar .btn {
  min-width: 44px;
  min-height: 44px;
  padding: 0 9px;
  border-radius: var(--ocme-control-radius, 8px);
  flex-shrink: 0;
}
.stage .hud .btn:is(:hover,:focus-visible), .mini-bar .btn:is(:hover,:focus-visible) { background: #ffffff26; }
.stage .hud .btn.is-active, .mini-bar .btn.is-active, .stage .hud [data-act="browser"][aria-pressed="true"] { color: var(--_accent); }
.top-actions, .top-whisper { z-index: 2; }
.options { position: relative; }
.options summary { list-style: none; }
.options summary::-webkit-details-marker { display: none; }
.options-list {
  position: absolute;
  right: 0;
  top: 100%;
  padding: 6px;
  min-width: 200px;
  max-height: min(300px, calc(56cqw - 72px));
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: var(--_radius);
  background: var(--_skin-panel, #11131b);
  box-shadow: 0 8px 24px #0006;
}
.options-list .btn { width: 100%; justify-content: flex-start; gap: 12px; }
.zap-osd {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.mode-mini-dock:not(.is-collapsed) .mini-bar :is(.now-meta,[data-act="expand-mini"]),
.mode-mini-dock.is-collapsed .mini-bar button:not([data-act="expand-mini"],[data-act="dismiss-mini"]) { display: none; }
.mini-actions { display: flex; }
.mode-mini-dock:not(.is-collapsed) .mini-bar {
  position: absolute;
  inset: 0;
  z-index: 4;
  align-items: flex-end;
  background: linear-gradient(#0009,transparent 40%,transparent 55%,#000d);
  padding: 4px;
  pointer-events: none;
  transition: opacity 180ms var(--_ease-glass);
}
.mode-mini-dock:not(.is-collapsed) .mini-actions { position: absolute; top: 2px; right: 4px; }
.mode-mini-dock:not(.is-collapsed) .mini-bar .controls-right { width: 100%; gap: 0; justify-content: flex-end; }
.mode-mini-dock:not(.is-collapsed) .mini-bar [data-act="mute"],
.mode-mini-dock:not(.is-collapsed) .mini-bar [data-act="play"]:has(+ [data-act="mute"][hidden]) { margin-right: auto; }
.mode-mini-dock.is-collapsed .mini-bar .now-meta { flex: 1; }
.mode-mini-dock.is-collapsed .mini-actions { order: 1; }
.mode-mini-dock.hud-visible .mini-bar .btn { pointer-events: auto; }
.mode-mini-dock:not(.hud-visible).is-playing:not(.is-collapsed) :is(.mini-bar,.mini-live-chip,.mini-progress) {
  opacity: 0;
  pointer-events: none;
}
.mode-mini-dock .media { display: block; }
.mode-mini-dock .mini-live-chip { pointer-events: none; }
@container ocme-stage (max-width: 520px) {
  .hud .controls-row { gap: 0; }
  .hud .controls-left, .hud .controls-right { gap: 0; }
  .hud .time-readout { display: none; }
  .hud .whisper-pill { max-width: calc(100cqw - 116px); }
  .drawer { height: calc(100% - 16px); padding: 6px; gap: 4px; }
  .drawer .ch-row { flex-wrap: wrap; padding: 6px; }
}
@container ocme-stage (max-width: 335px) {
  .hud .controls-row { flex-wrap: wrap; }
  .hud .controls-right { margin-left: auto; }
}
@container ocme-stage (max-width: 271px) {
  .mini-bar .controls-right .btn { min-width: calc((100cqi - 8px) / 6); padding-inline: 0; }
}
@media (prefers-reduced-transparency: reduce) {
  .glass,
  .stage.mode-hero-ambient .hud [data-act="mute"],
  .palette-modal,
  .stage.mode-mini-dock,
  .stage.mode-audio-card,
  .cast-stage {
    background: rgba(14, 16, 26, 0.96);
    border-color: rgba(255,255,255,0.24);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .live-dot, .eq-bar, .seek-ripple {
    animation: none !important;
  }
}
@media (forced-colors: active) {
  .glass, .btn, .drawer {
    background: Canvas;
    color: CanvasText;
    border-color: ButtonBorder;
  }
  .btn:focus-visible {
    outline: 2px solid Highlight;
  }
}
`,Mi=globalThis.HTMLElement??class{},ue=null;function Ti(){return typeof CSSStyleSheet>"u"?null:(ue||(ue=new CSSStyleSheet,ue.replaceSync(Ai)),ue)}function w(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function G(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),i=Math.floor(t/60),a=t%60;return`${i}:${String(a).padStart(2,"0")}`}function pe(e){return e==="badge-only"||e==="none"?e:"pill"}var mt=class extends Mi{static get observedAttributes(){return["mode","ambient-controls","collapsed","dismissable","dismissed","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster","ad-telemetry-url"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;pendingSkin;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;tapTimer=null;seekRippleTimer=null;lastTapAt=0;lastTapZone=null;seekBurstSec=0;pointerOverControls=!1;isScrubbing=!1;lastPointerType="mouse";drawerOpen=!1;drawerTab="guide";drawerDragStartY=null;drawerDragY=0;drawerDragStartAt=0;paletteOpen=!1;paletteQuery="";miniDismissable=!1;miniDismissed=!1;sentinelHidden=!1;ambientControlsMode="pill";adTelemetryUrlValue=null;miniDismissBtn;miniRestoreBtn;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";lastRenderedTimeKey="";lastPlayKey="";lastMuteKey="";lastZapKey="";lastSlateKey="";lastCastKey="";lastDrawerKey="";fsHandler=()=>{this.syncFullscreenState()};stageEl;mediaFrameEl;videoEl;zapCanvas;posterImg;castStageEl;seekRippleLeftEl;seekRippleRightEl;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;drawerEl;drawerHandleEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;miniProgressFill;audioUiEl;audioArtImg;audioScrubWrap;audioScrubFill;captionsBtn;fitBtn;guideBtn;provBtn;goLiveBtn;browserMode=!1;pipWindow=null;previousFocus;menu;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}connectedMoveCallback(){}disconnectedCallback(){if(!this.isConnected){if(this.pipWindow){let e=this.pipWindow;this.pipWindow=null,this.mediaFrameEl.prepend(this.videoEl),e.close()}this.browserMode&&this.setBrowserMode(!1),this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.tapTimer&&clearTimeout(this.tapTimer),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),typeof document<"u"&&(document.removeEventListener("fullscreenchange",this.fsHandler),document.removeEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl?.removeEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl?.removeEventListener("webkitendfullscreen",this.fsHandler),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}}attributeChangedCallback(e,t,i){if(e==="ambient-controls"){this.ambientControlsMode=pe(i),this.syncAmbientControlsClass();return}if(e==="ad-telemetry-url"){this.adTelemetryUrlValue=i,this.controller?.setAdTelemetryEndpoint(i);return}if(this.controller)if(e==="mode"&&i)this.controller.setMode(i),this.syncMiniDismissUi();else if(e==="collapsed")this.controller.setCollapsed(i!==null&&i!=="false"&&i!=="0");else if(e==="dismissable")this.miniDismissable=i!==null&&i!=="false"&&i!=="0",this.syncMiniDismissUi();else if(e==="dismissed"){let a=i!==null&&i!=="false"&&i!=="0";this.setMiniDismissedState(a,!1)}else e==="skin"&&i?this.controller.setSkin(i):e==="locale"&&(i==="en"||i==="es")?this.controller.setLocale(i):e==="channel"&&i?this.controller.tuneChannel(i):e==="shortcuts"?this.controller.setShortcutsEnabled(i!=="off"&&i!=="false"):e==="webmcp"&&(i==="off"||i==="readonly"||i==="transport")?this.controller.syncWebMcp(i):e==="bootstrap-url"&&i&&this.controller.loadBootstrap(i,this.getAttribute("channel")??void 0)}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e),this.hasAttribute("skin")||this.controller.setSkin(this.controller.getState().config.defaultSkinId)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){if(this.controller){e&&this.controller.setSkin(e);return}this.pendingSkin=typeof e=="object"?e:void 0,typeof e=="string"?this.setAttribute("skin",e):this.removeAttribute("skin")}set mode(e){this.getAttribute("mode")!==e&&this.setAttribute("mode",e)}get ambientControls(){return this.ambientControlsMode}set ambientControls(e){let t=pe(e);this.ambientControlsMode=t,this.getAttribute("ambient-controls")!==t&&this.setAttribute("ambient-controls",t),this.syncAmbientControlsClass()}get adTelemetryUrl(){if(this.controller)return this.controller.getAdTelemetryEndpoint();let e=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");if(!e)return null;let t=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";return C(e,{allowLocalDev:t})}set adTelemetryUrl(e){let t=typeof e=="string"&&e.trim()?e.trim():null;this.adTelemetryUrlValue=t,t?this.getAttribute("ad-telemetry-url")!==t&&this.setAttribute("ad-telemetry-url",t):this.getAttribute("ad-telemetry-url")!==null&&this.removeAttribute("ad-telemetry-url"),this.controller?.setAdTelemetryEndpoint(t)}set collapsed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e,i=t?"true":"false";this.getAttribute("collapsed")!==i?this.setAttribute("collapsed",i):this.controller?.getState().collapsed!==t&&this.controller?.setCollapsed(t)}get collapsed(){return this.controller?.getState().collapsed??this.getAttribute("collapsed")==="true"}set dismissable(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.miniDismissable=t;let i=t?"true":"false";this.getAttribute("dismissable")!==i&&this.setAttribute("dismissable",i),this.syncMiniDismissUi()}get dismissable(){return this.miniDismissable}set dismissed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.setMiniDismissedState(t,!1)}get dismissed(){return this.miniDismissed}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(i=>{let a=i.some(s=>s.isIntersecting);this.sentinelHidden=a,this.syncMiniDismissUi()}),this.sentinelObserver.observe(t))}syncAmbientControlsClass(){if(!this.stageEl)return;let e=this.ambientControlsMode;this.stageEl.classList.toggle("ambient-controls-pill",e==="pill"),this.stageEl.classList.toggle("ambient-controls-badge-only",e==="badge-only"),this.stageEl.classList.toggle("ambient-controls-none",e==="none")}syncMiniDismissUi(){let e=(this.controller?.getState().mode??(this.getAttribute("mode")||"cinema"))==="mini-dock",t=e&&!this.browserMode&&!this.controller?.getState().isFullscreen&&(this.sentinelHidden||this.miniDismissed);this.stageEl?.classList.toggle("mini-hidden",t),this.miniDismissBtn&&(this.miniDismissBtn.hidden=!this.miniDismissable),this.miniRestoreBtn&&(this.miniRestoreBtn.hidden=!(e&&this.miniDismissable&&this.miniDismissed&&!this.sentinelHidden))}setMiniDismissedState(e,t){let i=e!==this.miniDismissed;this.miniDismissed=e;let a=e?"true":"false";this.getAttribute("dismissed")!==a&&this.setAttribute("dismissed",a),e&&(this.browserMode&&this.setBrowserMode(!1),this.controller?.pause()),this.syncMiniDismissUi(),t&&i&&this.dispatchEvent(new CustomEvent(e?"ocme-dismiss":"ocme-restore",{bubbles:!0,composed:!0}))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("collapsed"),i=e==="mini-dock"?t!=="false":t==="true",a=this.getAttribute("locale")||"en",s=this.getAttribute("skin")||"ocme-liquid-glass",r=this.getAttribute("dismissable");this.miniDismissable=r!==null&&r!=="false"&&r!=="0";let n=this.getAttribute("dismissed");this.miniDismissed=n!==null&&n!=="false"&&n!=="0",this.ambientControlsMode=pe(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass();let l=this.getAttribute("worker-path")||void 0,c=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",h=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");this.controller=new yi({mode:e,startPaused:this.hasAttribute("start-paused"),startMuted:this.hasAttribute("start-muted"),disableQoE:this.hasAttribute("disable-qoe"),collapsed:i,locale:a,skinId:s,workerPath:l,allowLocalDev:c,adTelemetryEndpoint:h,onSponsorCueChange:(o,d)=>{this.dispatchEvent(new CustomEvent("ocme:sponsor-cue",{detail:{activeCue:o,cues:d},bubbles:!0,composed:!0}))}}),this.pendingSkin&&(this.controller.setSkin(this.pendingSkin),this.pendingSkin=void 0),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(o=>this.renderState(o))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl),typeof document<"u"&&(document.addEventListener("fullscreenchange",this.fsHandler),document.addEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl.addEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl.addEventListener("webkitendfullscreen",this.fsHandler);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:Ee},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=Ti();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]);let i=`
      <button type="button" class="btn" data-act="pip" aria-label="Picture-in-Picture" aria-pressed="false" hidden>${f.pip}</button>
      <button type="button" class="btn" data-act="browser" aria-label="Fill browser" aria-pressed="false">${f.browser}</button>
      <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen" aria-pressed="false">${f.fullscreen}</button>
    `;e.innerHTML=`
      <div class="stage mode-cinema hud-visible" part="stage" tabindex="0" role="region" aria-label="OCME Media Player">
        <div class="media-frame">
          <video class="media" part="media" playsinline webkit-playsinline="true" disableremoteplayback x-webkit-airplay="deny" crossorigin="anonymous"></video>
          <img class="poster-layer" alt="" aria-hidden="true" />
          <canvas class="zap-canvas" aria-hidden="true"></canvas>
          <div class="mini-live-chip glass"><span class="live-dot"></span><span data-mini="badge">LIVE</span></div>
        </div>
        <slot name="stage-overlay"></slot>
        <div class="cast-stage" aria-hidden="true"></div>
        <div class="seek-ripple left" aria-hidden="true"><span class="seek-ripple-badge">-10s</span></div>
        <div class="seek-ripple right" aria-hidden="true"><span class="seek-ripple-badge">+10s</span></div>
        <div class="scrim-top" aria-hidden="true"></div>
        <div class="scrim-bottom" aria-hidden="true"></div>
        <div class="status-slate" role="status" aria-live="polite"></div>
        <div class="zap-osd" role="status" aria-live="polite"></div>

        <div class="hud" part="hud">
          <div class="top-whisper">
            <div class="whisper-pill glass">
              <span class="ch-num">CH 01</span>
              <span class="live-badge"><span class="live-dot"></span><span>LIVE</span></span>
              <span class="title-truncate">OCME Broadcast</span>
            </div>
            <div class="top-actions">
              <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${f.guide}<span class="btn-label">Channels</span></button>
              <details class="options">
                <summary class="btn" aria-label="Player options">${f.more}</summary>
                <div class="options-list" part="menu">
                  <button type="button" class="btn" data-act="enable-cast" aria-live="polite" hidden></button>
                  <button type="button" class="btn" data-act="fit">${f.fit} Fit / Fill</button>
                  <button type="button" class="btn" data-act="provenance">${f.shield} Credits &amp; rights</button>
                  <button type="button" class="btn" data-act="palette" hidden>${f.command} Commands</button>
                </div>
              </details>
            </div>
          </div>

          <div class="bottom-zone">
            <div class="bottom-capsule glass">
              <div class="now-row">
                <div class="now-meta">
                  <div class="now-title">OCME Broadcast</div>
                  <div class="now-sub">Ready</div>
                </div>
                <button type="button" class="btn btn-accent" data-act="golive" hidden>Go Live</button>
              </div>
              <div class="scrub-wrap readonly" role="progressbar" aria-label="Program progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="scrub-track"><div class="scrub-fill"></div></div>
                <div class="sprite-tip" aria-hidden="true"></div>
              </div>
              <div class="controls-row">
                <div class="controls-left">
                  <button type="button" class="btn" data-act="play" aria-label="Play" aria-pressed="false">${f.play}</button>
                  <button type="button" class="btn" data-act="mute" aria-label="Mute">${f.volume}</button>
                  <input class="volume-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
                  <span class="time-readout">LIVE</span>
                </div>
                <div class="controls-right">
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${f.captions}</button>
                  <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${f.airplay}</button>
                  <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${f.cast}</button>
                  ${i}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mini-progress" aria-hidden="true"><div class="mini-progress-fill"></div></div>
        <div class="mini-bar" part="mini-controls">
          <div class="now-meta">
            <div class="now-title" data-mini="title">OCME Broadcast</div>
            <div class="now-sub" data-mini="sub">LIVE</div>
          </div>
          <div class="mini-actions">
            <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${f.guide}</button>
            <button type="button" class="btn" data-act="dismiss-mini" data-testid="ocme-mini-dismiss-btn" aria-label="Hide Live TV">${f.close}</button>
          </div>
          <div class="controls-right">
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${f.play}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${f.muted}</button>
            <button type="button" class="btn" data-act="airplay" hidden aria-label="AirPlay">${f.airplay}</button>
            <button type="button" class="btn" data-act="cast" hidden aria-label="Cast to TV">${f.cast}</button>
            ${i}
            <button type="button" class="btn" data-act="expand-mini" aria-label="Expand player">${f.expand}</button>
          </div>
        </div>

        <div class="audio-ui">
          <div class="audio-row">
            <img class="audio-art" data-audio="art" alt="" hidden />
            <div class="now-meta">
              <div class="now-title" data-audio="title">Creator Audio Master</div>
              <div class="now-sub" data-audio="sub">Lossless OCME Work</div>
            </div>
            <div class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></div>
          </div>
          <div class="audio-scrub" role="slider" aria-label="Audio progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            <div class="audio-scrub-track"><div class="audio-scrub-fill"></div></div>
          </div>
          <div class="controls-row">
            <div class="controls-left">
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${f.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${f.volume}</button>
              <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${f.airplay}</button>
              <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${f.cast}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${f.shield}<span class="btn-label">Credits</span></button>
            </div>
          </div>
        </div>

        <aside class="drawer glass" part="drawer" aria-label="Guide and Provenance Drawer" aria-hidden="true" inert>
          <div class="drawer-handle" aria-hidden="true"></div>
          <div class="drawer-header">
            <div class="tabs" role="tablist">
              <button type="button" class="btn" id="tab-guide" role="tab" data-tab="guide" aria-selected="true">Guide</button>
              <button type="button" class="btn" id="tab-provenance" role="tab" data-tab="provenance" aria-selected="false">Provenance</button>
            </div>
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${f.close}</button>
          </div>
          <div class="drawer-body" role="tabpanel" aria-labelledby="tab-guide"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette" aria-hidden="true" inert>
          <div class="palette-box glass">
            <div class="drawer-header">
              <strong>Command Palette</strong>
              <button type="button" class="btn" data-act="close-palette" aria-label="Close command palette">${f.close}</button>
            </div>
            <input class="palette-input" type="search" placeholder="Dial channel or run command..." aria-label="Search channels and commands" />
            <div class="drawer-body palette-list"></div>
          </div>
        </div>
      </div>
      <button type="button" class="mini-restore-pill glass" data-act="restore-mini" data-testid="ocme-mini-restore-pill" aria-label="Show Live TV" hidden><span class="live-dot"></span><span>Show Live TV</span></button>
    `,this.stageEl=e.querySelector(".stage"),this.mediaFrameEl=e.querySelector(".media-frame"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.castStageEl=e.querySelector(".cast-stage"),this.seekRippleLeftEl=e.querySelector(".seek-ripple.left"),this.seekRippleRightEl=e.querySelector(".seek-ripple.right"),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.drawerEl=e.querySelector(".drawer"),this.drawerHandleEl=e.querySelector(".drawer-handle"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.menu=e.querySelector("details.options"),this.miniBarEl=e.querySelector(".mini-bar"),this.miniProgressFill=e.querySelector(".mini-progress-fill"),this.audioUiEl=e.querySelector(".audio-ui"),this.audioArtImg=e.querySelector('[data-audio="art"]'),this.audioScrubWrap=e.querySelector(".audio-scrub"),this.audioScrubFill=e.querySelector(".audio-scrub-fill"),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.miniDismissBtn=e.querySelector('[data-act="dismiss-mini"]'),this.miniRestoreBtn=e.querySelector('[data-act="restore-mini"]'),this.bindUiEvents(e),this.ambientControlsMode=pe(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass(),this.syncMiniDismissUi()}bindUiEvents(e){this.stageEl.addEventListener("pointerenter",n=>{n.pointerType!=="touch"&&this.wakeHud()}),this.stageEl.addEventListener("focusout",()=>this.scheduleHudHide(1500)),this.menu.addEventListener("toggle",()=>this.wakeHud()),this.stageEl.addEventListener("pointermove",n=>{this.lastPointerType=n.pointerType||"mouse",n.pointerType!=="touch"&&this.wakeHud()}),this.stageEl.addEventListener("pointerleave",()=>{this.pointerOverControls=!1,this.scheduleHudHide(500)}),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerover",n=>{let l=n.target;this.pointerOverControls=!!l?.closest(".top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal"),this.pointerOverControls&&this.wakeHud()}),this.stageEl.addEventListener("pointerout",n=>{let l=n.relatedTarget;this.pointerOverControls=!!l?.closest(".top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal")}),this.stageEl.addEventListener("pointerdown",n=>{this.lastPointerType=n.pointerType||"mouse",this.menu.contains(n.target)||(this.menu.open=!1),(n.pointerType!=="touch"||n.target!==this.videoEl)&&this.wakeHud()}),this.videoEl.addEventListener("click",n=>{let l=this.controller?.getState();if(!l||l.mode==="hero-ambient")return;let c=this.lastPointerType==="touch"||typeof window<"u"&&window.matchMedia?.("(pointer: coarse)").matches;if(l.mode==="mini-dock"&&!this.browserMode&&!l.isFullscreen){this.wakeHud();return}if(c){this.handleTouchStageTap(n.clientX);return}l.manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}),e.addEventListener("click",n=>{if(n.target===this.paletteEl){this.closePalette();return}let l=n.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd], [data-copy-did]");if(!l||!this.controller)return;if(l.dataset.act==="enable-cast"){let p=this.controller.getState();n.isTrusted&&Ge(p)&&Li(l,p.locale==="es");return}l.tagName==="BUTTON"&&this.menu.contains(l)&&(this.menu.open=!1,this.menu.querySelector("summary")?.focus());let c=l.dataset.copyDid;if(c){typeof navigator<"u"&&navigator.clipboard?.writeText&&navigator.clipboard.writeText(c).then(()=>{let p=l.textContent;l.textContent="Copied",setTimeout(()=>{l.isConnected&&(l.textContent=p)},1500)}).catch(()=>{});return}let h=l.dataset.tab;if(h==="guide"||h==="provenance"){this.drawerTab=h,this.renderDrawer(this.controller.getState());return}let o=l.dataset.tune;if(o){this.triggerZapWithCrossfade(o);return}let d=l.dataset.peek;if(d!==void 0){this.controller.peekChannel(d||null);return}let u=l.dataset.cmd;if(u){this.executeCommand(u);return}switch(l.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"airplay":this.controller.promptAirPlay();break;case"cast":this.controller.promptRemotePlayback();break;case"pip":this.togglePictureInPicture();break;case"browser":this.setBrowserMode(!this.browserMode);break;case"fullscreen":this.toggleFullscreen();break;case"guide":this.openDrawer("guide",l);break;case"provenance":this.openDrawer("provenance",this.menu.querySelector("summary"));break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(l);break;case"close-palette":this.closePalette();break;case"expand-mini":this.controller.setCollapsed(!1),this.dispatchEvent(new CustomEvent("ocme-expand",{bubbles:!0,composed:!0}));break;case"dismiss-mini":this.setMiniDismissedState(!0,!0);break;case"retry":this.controller.retry();break}}),this.miniRestoreBtn.addEventListener("click",()=>{this.setMiniDismissedState(!1,!0)}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))});let t=(n,l)=>{let c=this.controller?.getState();if(!c||!c.seekable||!c.durationSec)return;let h=n.getBoundingClientRect(),o=Math.max(0,Math.min(1,(l-h.left)/Math.max(1,h.width)));this.controller?.seek(o*c.durationSec)},i=(n,l)=>{n.addEventListener("pointerdown",h=>{let o=this.controller?.getState();if(!(!o||!o.seekable||!o.durationSec)){this.isScrubbing=!0,n.classList.add("is-scrubbing");try{n.setPointerCapture(h.pointerId)}catch{}t(n,h.clientX)}}),n.addEventListener("pointermove",h=>{let o=this.controller?.getState();if(!o||!o.seekable||!o.durationSec)return;let d=n.getBoundingClientRect(),u=Math.max(0,Math.min(1,(h.clientX-d.left)/Math.max(1,d.width)));if(this.isScrubbing&&(l.style.width=`${u*100}%`,this.controller?.seek(u*o.durationSec)),n===this.scrubWrap&&this.sprites.length>0){let p=Si(this.sprites,u*o.durationSec);p&&(this.spriteTip.style.left=`${Ci(u,d.width,p.w,8)}px`,this.spriteTip.style.width=`${p.w}px`,this.spriteTip.style.height=`${p.h}px`,this.spriteTip.style.backgroundImage=`url("${p.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${p.x}px -${p.y}px`,this.spriteTip.classList.add("visible"))}});let c=()=>{this.isScrubbing&&(this.isScrubbing=!1,n.classList.remove("is-scrubbing"),this.scheduleHudHide(2600))};n.addEventListener("pointerup",c),n.addEventListener("pointercancel",c),n.addEventListener("keydown",h=>{let o=this.controller?.getState();!o||!o.seekable||(h.key==="ArrowLeft"?(h.preventDefault(),h.stopPropagation(),this.controller?.seekBy(-5),this.triggerSeekFeedback(-5)):h.key==="ArrowRight"&&(h.preventDefault(),h.stopPropagation(),this.controller?.seekBy(5),this.triggerSeekFeedback(5)))})};i(this.scrubWrap,this.scrubFill),i(this.audioScrubWrap,this.audioScrubFill),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")});let a=n=>{n.pointerType!=="touch"&&n.button!==0||this.drawerBodyEl.contains(n.target)&&this.drawerBodyEl.scrollTop>0||(this.drawerDragStartY=n.clientY,this.drawerDragY=0,this.drawerDragStartAt=Date.now(),this.drawerEl.classList.add("is-dragging"))},s=n=>{if(this.drawerDragStartY===null)return;let l=Math.max(0,n.clientY-this.drawerDragStartY);this.drawerDragY=l,this.drawerEl.style.setProperty("--_drawer-drag-y",`${l}px`)},r=()=>{if(this.drawerDragStartY===null)return;let n=this.drawerDragY,l=Math.max(1,Date.now()-this.drawerDragStartAt),c=n/l;this.drawerDragStartY=null,this.drawerDragY=0,this.drawerEl.classList.remove("is-dragging"),this.drawerEl.style.removeProperty("--_drawer-drag-y"),(n>72||c>.45)&&this.closeDrawer()};this.drawerHandleEl.addEventListener("pointerdown",a),this.drawerEl.querySelector(".drawer-header")?.addEventListener("pointerdown",a),this.drawerEl.addEventListener("pointermove",s),this.drawerEl.addEventListener("pointerup",r),this.drawerEl.addEventListener("pointercancel",r),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",n=>{if(!this.controller)return;let l=this.controller.getState();if(n.key==="Escape"&&!this.drawerOpen&&!this.paletteOpen){(this.browserMode||this.menu.open)&&(n.preventDefault(),n.stopPropagation()),this.menu.open?(this.menu.open=!1,this.menu.querySelector("summary")?.focus()):this.browserMode&&this.setBrowserMode(!1);return}n.key==="Escape"&&(this.drawerOpen||this.paletteOpen)&&n.stopPropagation(),!(n.key===" "&&n.target?.closest("button, summary"))&&xi(n,{enabled:l.shortcutsEnabled,isCinemaMode:l.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!l.captionsEnabled),toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.guideBtn.hidden||this.openDrawer("guide",this.stageEl)},togglePalette:()=>{this.paletteOpen?this.closePalette():l.config.features.commandPalette&&this.openPalette(this.stageEl)},seekBy:c=>{this.controller?.seekBy(c),l.seekable&&this.triggerSeekFeedback(c)},adjustVolume:c=>this.controller?.setVolume(l.volume+c),dialChannel:c=>{l.config.features.channelSwitcher&&this.controller?.tuneChannel(c)},prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen&&this.closeDrawer()}})&&this.wakeHud()})}handleTouchStageTap(e){let t=this.controller?.getState();if(!t)return;if(!t.seekable||!t.durationSec){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}let i=this.stageEl.getBoundingClientRect(),a=(e-i.left)/Math.max(1,i.width),s=a<.35?"left":a>.65?"right":"center",r=Date.now();if(s!=="center"&&this.lastTapZone===s&&r-this.lastTapAt<280){this.tapTimer&&(clearTimeout(this.tapTimer),this.tapTimer=null),this.lastTapAt=r;let n=s==="left"?-10:10;this.controller?.seekBy(n),this.triggerSeekFeedback(n);return}if(this.lastTapAt=r,this.lastTapZone=s,this.tapTimer&&clearTimeout(this.tapTimer),s==="center"){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}this.tapTimer=setTimeout(()=>{this.tapTimer=null,this.hudVisible?this.hideHudImmediate():this.wakeHud()},240)}triggerSeekFeedback(e){Math.sign(this.seekBurstSec)===Math.sign(e)?this.seekBurstSec+=e:this.seekBurstSec=e;let t=e<0?this.seekRippleLeftEl:this.seekRippleRightEl,i=e<0?this.seekRippleRightEl:this.seekRippleLeftEl,a=t.querySelector(".seek-ripple-badge");a&&(a.textContent=this.seekBurstSec>0?`+${this.seekBurstSec}s`:`${this.seekBurstSec}s`),i.classList.remove("active"),t.classList.add("active"),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),this.seekRippleTimer=setTimeout(()=>{this.seekBurstSec=0,this.seekRippleLeftEl.classList.remove("active"),this.seekRippleRightEl.classList.remove("active")},750)}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),this.drawerOpen&&this.closeDrawer(),this.controller?.getState().config.features.channelSwitcher&&await this.controller.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(this.controller?.getState().mode==="mini-dock"?1600:2400)}hideHudImmediate(){let e=this.controller?.getState();!e||!e.isPlaying||this.drawerOpen||this.paletteOpen||(this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(e.mode==="cinema"||e.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let i=this.shadowRoot?.activeElement,a=!!(i&&i!==this.stageEl&&i!==this.videoEl&&(i.tagName==="INPUT"||i.matches?.(":focus-visible")));!t.isPlaying||this.drawerOpen||this.paletteOpen||this.pointerOverControls&&this.lastPointerType!=="touch"||this.isScrubbing||t.error||a||this.menu.open||t.mode==="audio-card"||t.mode==="hero-ambient"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||t.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.inert=!1,this.drawerEl.classList.add("open"),this.drawerEl.setAttribute("aria-hidden","false"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.drawerEl.setAttribute("aria-hidden","true"),this.drawerEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.inert=!1,this.paletteEl.classList.add("open"),this.paletteEl.setAttribute("aria-hidden","false"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.paletteEl.setAttribute("aria-hidden","true"),this.paletteEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}canUsePip(e){return e.pipSupported&&e.config.features.pip&&!e.config.killSwitch.global&&!e.error&&!!e.manifest&&e.manifest.publicMode?.allowPip!==!1}async togglePictureInPicture(){if(this.pipWindow){this.pipWindow.close();return}let e=this.controller;if(!e)return;let t=e.getState();if(!this.canUsePip(t))return;let i=()=>this.isConnected&&this.controller===e&&e.getState().manifest===t.manifest&&this.canUsePip(e.getState()),a=window.documentPictureInPicture;if(window.top===window&&a&&!t.isInPip){let s;try{if(s=await a.requestWindow({width:420,height:240}),!i()){s.close();return}if("CSSStyleSheet"in s){let r=new s.CSSStyleSheet;r.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),s.document.adoptedStyleSheets=[r]}s.document.body.append(this.videoEl),this.pipWindow=s,s.addEventListener("pagehide",()=>{this.pipWindow===s&&(this.pipWindow=null,this.mediaFrameEl.prepend(this.videoEl),e.setPipState(!1))},{once:!0}),e.setPipState(!0);return}catch{s?.close()}}i()&&await e.togglePictureInPicture()}syncFullscreenState(){if(typeof document>"u")return;let e=document.fullscreenElement||document.webkitFullscreenElement,t=!!this.videoEl?.webkitDisplayingFullscreen,i=!!(e===this||e===this.stageEl||t);if(this.controller?.setFullscreenState(i),!i&&typeof screen<"u"&&"orientation"in screen)try{screen.orientation.unlock?.()}catch{}}setBrowserMode(e){if(e===this.browserMode||!this.stageEl||this.controller?.getState().isFullscreen)return;let t=this.stageEl;if(e){if(this.previousFocus=this.shadowRoot?.activeElement??void 0,typeof t.showPopover=="function"){t.popover="manual";try{t.showPopover()}catch{t.removeAttribute("popover")}}}else t.hasAttribute("popover")&&t.isConnected&&t.hidePopover(),t.removeAttribute("popover");this.browserMode=e,t.classList.toggle("browser-mode",e),this.controller&&this.renderState(this.controller.getState()),(e?t:this.previousFocus??t).focus({preventScroll:!0}),this.wakeHud(),this.dispatchEvent(new CustomEvent("ocme-browser-mode",{detail:{enabled:e},bubbles:!0,composed:!0}))}async toggleFullscreen(){if(this.browserMode&&this.setBrowserMode(!1),typeof document>"u")return;let e=document,t=this,i=this.videoEl;if(e.fullscreenElement||e.webkitFullscreenElement||i?.webkitDisplayingFullscreen){e.fullscreenElement&&e.exitFullscreen?await e.exitFullscreen().catch(()=>{}):e.webkitFullscreenElement&&e.webkitExitFullscreen?await Promise.resolve(e.webkitExitFullscreen()).catch(()=>{}):i?.webkitDisplayingFullscreen&&i.webkitExitFullscreen&&i.webkitExitFullscreen();return}let a=!1;if(typeof t.requestFullscreen=="function")try{await t.requestFullscreen(),a=!0}catch{}if(!a&&typeof t.webkitRequestFullscreen=="function")try{await Promise.resolve(t.webkitRequestFullscreen()),a=!0}catch{}if(!a&&typeof i?.webkitEnterFullscreen=="function")try{i.webkitEnterFullscreen(),a=!0}catch{}if(a&&typeof navigator<"u"&&navigator.maxTouchPoints>0&&(this.videoEl.videoWidth||16)>=(this.videoEl.videoHeight||9)&&typeof screen<"u")try{await screen.orientation?.lock?.("landscape")}catch{}}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(Pi(e.skin)),this.lastSkinKey=t);let i=["cinema","hero-ambient","embed","mini-dock","audio-card"],a=e.mode==="mini-dock"&&(this.browserMode||e.isFullscreen)?"cinema":e.mode;for(let g of i)this.stageEl.classList.toggle(`mode-${g}`,a===g);if(e.isPlaying!==this.stageEl.classList.contains("is-playing")&&this.wakeHud(),this.syncAmbientControlsClass(),this.stageEl.classList.toggle("aspect-cover",e.aspectMode==="cover"),this.stageEl.classList.toggle("hud-visible",this.hudVisible),this.stageEl.classList.toggle("is-playing",e.isPlaying),this.stageEl.classList.toggle("is-fullscreen",e.isFullscreen),this.stageEl.classList.toggle("is-casting",e.castState==="connected"),this.stageEl.classList.toggle("is-collapsed",e.mode==="mini-dock"&&e.collapsed),e.mode==="mini-dock"){let g=e.collapsed?"true":"false";this.getAttribute("collapsed")!==g&&this.setAttribute("collapsed",g)}this.syncMiniDismissUi(),e.isPlaying&&this.zapCanvas.classList.remove("visible");let s=this.controller.getLabels(),r=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),n=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",l=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=r,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.zapBanner?.title||n,this.chNumEl.hidden=r==="OCME",this.nowTitleEl.textContent=n,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${l} \xB7 ${e.liveLagSec}s behind edge`:l;let c=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",h=this.getAttribute("poster"),o=h&&Q(h,c)?C(h,{allowLocalDev:c}):null,d=e.manifest?.posterUrl||o;d&&!e.isPlaying?(this.posterImg.src!==d&&(this.posterImg.src=d),this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible");let u=e.castState==="connected"&&e.remoteTargetKind!=="none",p=e.remoteTargetKind==="airplay"?s.playingOnAirplay:e.remoteDeviceName?`${s.playingOnCast}: ${e.remoteDeviceName}`:s.playingOnCast,m=`${u}:${e.remoteTargetKind}:${n}:${l}:${p}`;if(m!==this.lastCastKey)if(this.lastCastKey=m,u){let g=e.remoteTargetKind==="airplay"?"airplay":"cast",M=e.remoteTargetKind==="airplay"?f.airplay:f.cast;this.castStageEl.innerHTML=`
          <div class="cast-card glass">
            ${M}
            <div class="cast-pill"><span class="live-dot"></span><span>${w(p)}</span></div>
            <strong class="slate-title">${w(n)}</strong>
            <p class="slate-msg">${w(l)}</p>
            <button type="button" class="btn btn-accent" data-act="${g}">${w(s.switchDevice)}</button>
          </div>
        `,this.castStageEl.classList.add("visible"),this.castStageEl.setAttribute("aria-hidden","false")}else this.castStageEl.classList.remove("visible"),this.castStageEl.setAttribute("aria-hidden","true");let S=`${e.isPlaying}:${e.locale}`;if(S!==this.lastPlayKey){this.lastPlayKey=S,this.playBtn.innerHTML=e.isPlaying?f.pause:f.play,this.playBtn.setAttribute("aria-label",e.isPlaying?s.pause:s.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying));let g=this.miniBarEl.querySelector('[data-act="play"]'),M=this.audioUiEl.querySelector('[data-act="play"]');g&&(g.innerHTML=e.isPlaying?f.pause:f.play,g.setAttribute("aria-label",e.isPlaying?s.pause:s.play)),M&&(M.innerHTML=e.isPlaying?f.pause:f.play,M.setAttribute("aria-label",e.isPlaying?s.pause:s.play))}let k=`${e.muted}:${e.locale}:${e.mode}`;if(k!==this.lastMuteKey){this.lastMuteKey=k;let g=e.muted?f.muted:f.volume,M=e.muted?s.unmute:s.mute;this.muteBtn.innerHTML=e.mode==="hero-ambient"?`${g}<span class="ambient-mute-label">${w(M)}</span>`:g,this.muteBtn.setAttribute("aria-label",M);let be=this.miniBarEl.querySelector('[data-act="mute"]'),fe=this.audioUiEl.querySelector('[data-act="mute"]');be&&(be.innerHTML=g,be.setAttribute("aria-label",M)),fe&&(fe.innerHTML=g,fe.setAttribute("aria-label",M))}let L=u&&e.remoteTargetKind==="chromecast";this.volSlider.hidden=L;for(let g of this.shadowRoot.querySelectorAll('[data-act="mute"]'))g.hidden=L;this.volSlider.value=String(e.muted?0:e.volume);let x=this.mediaFrameEl.querySelector('[data-mini="badge"]'),E=this.miniBarEl.querySelector('[data-mini="title"]'),b=this.miniBarEl.querySelector('[data-mini="sub"]');x&&(x.textContent=`${r} \xB7 ${e.isLive?s.live:s.vod}`),E&&(E.textContent=n),b&&(b.textContent=`${r} \xB7 ${e.isLive?s.live:G(e.currentTimeSec)}`);let y=this.audioUiEl.querySelector('[data-audio="title"]'),P=this.audioUiEl.querySelector('[data-audio="sub"]'),_=this.audioUiEl.querySelector('[data-audio="time"]');y&&(y.textContent=n),P&&(P.textContent=l),_&&(_.textContent=`${G(e.currentTimeSec)} / ${G(e.durationSec)}`),d?(this.audioArtImg.src!==d&&(this.audioArtImg.src=d),this.audioArtImg.hidden=!1):this.audioArtImg.hidden=!0;let I=e.manifest?.epg?.nowPlaying,q=!!(I?.startTimeMs&&I.endTimeMs&&I.endTimeMs>I.startTimeMs),R=e.seekable&&e.durationSec>0;this.timeReadout.hidden=!R,this.scrubWrap.hidden=!R&&!q,this.miniProgressFill.parentElement.hidden=!R&&!q;let A=0;if(e.seekable&&e.durationSec>0)A=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100)),this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("tabindex","0"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.scrubWrap.setAttribute("aria-valuetext",`${G(e.currentTimeSec)} of ${G(e.durationSec)}`),this.isScrubbing||(this.scrubFill.style.width=`${A}%`),this.audioScrubFill.style.width=`${A}%`,this.audioScrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.timeReadout.textContent=`${G(e.currentTimeSec)} / ${G(e.durationSec)}`;else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar"),this.scrubWrap.removeAttribute("tabindex");let g=e.manifest?.epg?.nowPlaying;A=100,g?.startTimeMs&&g?.endTimeMs&&g.endTimeMs>g.startTimeMs&&(A=Math.max(0,Math.min(100,(Date.now()-g.startTimeMs)/(g.endTimeMs-g.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.scrubFill.style.width=`${A}%`,this.audioScrubFill.style.width=`${A}%`,this.timeReadout.textContent=e.isLive?s.live:"0:00"}this.miniProgressFill.style.width=`${A}%`,this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18&&!e.zapBanner&&e.isPlaying),this.goLiveBtn.textContent=s.goLive;let F=e.manifest?.authStrategy==="public"&&!e.error,j=F&&e.airplayAvailable&&e.config.features.airplay,K=this.menu.querySelector('[data-act="enable-cast"]');K.hidden=e.remoteAvailable||!Ge(e),!K.hidden&&!K.textContent&&(K.textContent=e.locale==="es"?"Activar Google Cast":"Enable Google Cast");let ce=F&&!j&&e.remoteAvailable&&e.config.features.cast;this.shadowRoot?.querySelectorAll('[data-act="airplay"]').forEach(g=>{g.hidden=!j;let M=e.castState==="connected"&&e.remoteTargetKind==="airplay";g.classList.toggle("is-active",M),g.setAttribute("aria-pressed",String(M)),g.setAttribute("aria-label",s.airplay)}),this.shadowRoot?.querySelectorAll('[data-act="cast"]').forEach(g=>{g.hidden=!ce;let M=e.castState==="connected"&&e.remoteTargetKind!=="airplay";g.classList.toggle("is-active",M),g.setAttribute("aria-pressed",String(M)),g.setAttribute("aria-label",M&&e.remoteTargetKind==="chromecast"?e.locale==="es"?"Reproducir aqu\xED":"Play here":s.cast)});let N=e.locale==="es",O=this.canUsePip(e);for(let g of this.shadowRoot.querySelectorAll('[data-act="pip"]'))g.hidden=!O,g.setAttribute("aria-label",s.pip),g.setAttribute("aria-pressed",String(e.isInPip)),g.classList.toggle("is-active",e.isInPip),g.title=s.pip;for(let g of this.shadowRoot.querySelectorAll('[data-act="browser"]'))g.hidden=e.isFullscreen,g.setAttribute("aria-pressed",String(this.browserMode)),g.setAttribute("aria-label",this.browserMode?N?"Restaurar tama\xF1o":"Restore size":N?"Llenar ventana":"Fill browser");for(let g of this.shadowRoot.querySelectorAll('[data-act="fullscreen"]'))g.setAttribute("aria-label",e.isFullscreen?s.exitFullscreen:s.fullscreen),g.getAttribute("aria-pressed")!==String(e.isFullscreen)&&(g.innerHTML=e.isFullscreen?f.exitFullscreen:f.fullscreen,g.setAttribute("aria-pressed",String(e.isFullscreen)));let ee=e.config.features.channelSwitcher&&e.channels.some(g=>g.slug);this.drawerOpen&&(this.drawerTab==="guide"?!ee:!e.config.features.provenanceDrawer)&&this.closeDrawer(),this.paletteOpen&&!e.config.features.commandPalette&&this.closePalette();for(let g of this.shadowRoot.querySelectorAll('[data-act="guide"], [data-tab="guide"]')){g.hidden=!ee;let M=g.querySelector(".btn-label");M&&(M.textContent=N?"Canales":"Channels"),g.dataset.tab||g.setAttribute("aria-label",N?"Canales":"Channels")}this.shadowRoot.querySelector('[data-tab="provenance"]').hidden=!e.config.features.provenanceDrawer,this.fitBtn.lastChild.textContent=e.aspectMode==="cover"?N?" Ajustar":" Fit to frame":N?" Rellenar":" Fill frame",this.captionsBtn.classList.toggle("is-active",e.captionsEnabled),this.captionsBtn.setAttribute("aria-pressed",String(e.captionsEnabled)),this.captionsBtn.setAttribute("aria-label",s.captions),this.provBtn.hidden=!e.config.features.provenanceDrawer;let $=this.shadowRoot?.querySelector('[data-act="palette"]');$&&($.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e);let z=e.zapBanner?[e.zapBanner.displayNumber,e.zapBanner.title,e.zapBanner.subtitle].filter(Boolean).join(" \xB7 "):"";z!==this.lastZapKey&&(this.lastZapKey=z,this.zapOsdEl.textContent=z,z&&this.wakeHud());let V=e.manifest?.status,te=!!(e.error?.fatal||V==="offline"||V==="coming_soon"||V==="preparing"),Me=e.error?.fatal?e.error.message:V==="coming_soon"?s.comingSoonMessage:V==="preparing"?s.preparingMessage:s.offlineMessage,Te=te?`${r}:${n}:${Me}:${!!e.error?.fatal}`:"";Te!==this.lastSlateKey&&(this.lastSlateKey=Te,te?(this.statusSlateEl.innerHTML=`
          <span class="ch-num">${w(r)}</span>
          <strong class="slate-title">${w(n)}</strong>
          <p class="slate-msg">${w(Me)}</p>
          ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${w(s.retry)}</button>`:""}
        `,this.statusSlateEl.classList.add("visible")):this.statusSlateEl.classList.remove("visible")),this.drawerOpen&&this.renderDrawer(e);let De=`${Math.floor(e.currentTimeSec*4)}:${Math.floor(e.durationSec)}`;De!==this.lastRenderedTimeKey&&(this.lastRenderedTimeKey=De,this.dispatchEvent(new CustomEvent("ocme-timeupdate",{detail:{currentTimeSec:e.currentTimeSec,durationSec:e.durationSec},bubbles:!0,composed:!0})));let _e=`${e.isBuffering}:${e.captionsEnabled}:${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}:${e.castState}:${e.isFullscreen}:${e.isInPip}:${e.collapsed}`;_e!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=_e,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],i=JSON.stringify(t);if(i!==this.loadedCaptionsKey){this.loadedCaptionsKey=i,this.videoEl.querySelectorAll("track").forEach(s=>s.remove());for(let s of t){let r=document.createElement("track");r.kind="captions",r.src=s.src,r.srclang=s.srclang,r.label=s.label,s.default&&(r.default=!0),this.videoEl.appendChild(r)}this.captionsBtn.hidden=t.length===0}let a=e.manifest?.spriteVttUrl??"";if(a!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=a,this.sprites=[],a)){let s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",r=C(a,{allowLocalDev:s});r&&fetch(r).then(n=>n.ok?n.text():"").then(n=>{n&&(this.sprites=ki(n,r))}).catch(()=>{})}}c2paLabel(e){let t=this.controller.getLabels();return e==="verified_cryptographic"?t.c2paVerified:e==="registry_attested"?t.registryAttested:e==="self_asserted_unverified"?t.selfAsserted:e==="failed"?t.c2paFailed:""}renderDrawer(e){let t=this.controller.getLabels(),i=[this.drawerTab,e.locale,e.activeChannel?.id??"",e.peekingChannel?.id??"",e.peekingManifest?.epg?.nowPlaying?.title??"",e.channels.map(o=>`${o.id}:${o.directoryVisibility}`).join(","),e.manifest?.provenance?.c2paVerificationState??"none",e.manifest?.provenance?.contentDid??"",e.manifest?.provenance?.broadcasterDid??"",e.manifest?.provenance?.splits?.map(o=>`${o.name}:${o.shareBps}`).join(",")??""].join("|");if(i===this.lastDrawerKey)return;if(this.lastDrawerKey=i,this.drawerEl.querySelectorAll("[data-tab]").forEach(o=>{let d=o.dataset.tab===this.drawerTab;o.setAttribute("aria-selected",String(d)),o.classList.toggle("btn-accent",d)}),this.drawerBodyEl.setAttribute("aria-labelledby",`tab-${this.drawerTab}`),this.drawerTab==="guide"){let o=e.peekingChannel,d=e.peekingManifest,u=o?`<div class="ch-row active peek-card">
             <div class="peek-banner">${w(t.peekingNotice)}</div>
             <strong>${w(o.displayNumber)} \xB7 ${w(o.name)}</strong>
             <span class="peek-sub">${w(d?.epg?.nowPlaying?.title||o.tagline)}</span>
             <div class="peek-actions">
               ${Y(o)&&o.slug?`<button type="button" class="btn btn-accent" data-tune="${w(o.slug)}">${w(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${w(t.returnToPlaying)}</button>
             </div>
           </div>`:"",p=e.channels.map(m=>{let S=m.id===e.activeChannel?.id,k=Y(m);return`<div class="ch-row ${S?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${w(m.displayNumber)}${k?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${w(m.name)}</div>
              <div class="ch-tag">${w(m.tagline)}</div>
            </div>
            <div class="ch-btns">
              ${m.slug?`<button type="button" class="btn" data-peek="${w(m.slug)}">Peek</button>`:""}
              ${k&&m.slug?`<button type="button" class="btn btn-accent" data-tune="${w(m.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=u+(p||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,s=a?.c2paVerificationState??"none",r=this.c2paLabel(s),n=a?.splits&&a.splits.length>0?a.splits.map(o=>`<div class="split-row">
                <span>${w(o.name)} (${w(o.role)}${o.rightsSide?` \xB7 ${w(o.rightsSide)}`:""})</span>
                <strong>${(o.shareBps/100).toFixed(2)}% (${o.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${w(a?.splitState??"dynamic")}</div>`,l=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${w(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${w(a.showrunner.name)}</a>`:w(a.showrunner.name)}</div>`:"",c=[{label:"Content DID",did:a?.contentDid},{label:"Broadcaster DID",did:a?.broadcasterDid}].filter(o=>Ze(o.did)),h=c.length>0?`<div class="trust-did-list">${c.map(o=>`<div class="trust-did-row">
                <div class="trust-did-head">
                  <span class="trust-did-label">${w(o.label)}</span>
                  <div class="trust-did-actions">
                    <button type="button" class="trust-did-btn" data-copy-did="${w(o.did)}" aria-label="Copy ${w(o.label)}">Copy DID</button>
                    <a class="trust-link trust-verify-link" href="https://ocmeco.org/verify?did=${encodeURIComponent(o.did)}" target="_blank" rel="noopener noreferrer nofollow">Verify</a>
                  </div>
                </div>
                <code class="trust-did-val">${w(o.did)}</code>
              </div>`).join("")}</div>`:"";this.drawerBodyEl.innerHTML=`
      <div class="trust-panel">
        ${r?`<span class="c2pa-badge c2pa-${w(s)}">${w(r)}</span>`:""}
        ${s==="registry_attested"?'<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>':""}
        ${l}
        ${h}
        <div class="trust-heading">${w(t.splitSheet)}</div>
        ${n}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),i=[...(e.config.features.channelSwitcher?e.channels:[]).filter(a=>!!a.slug).map(a=>({label:`${a.displayNumber} \xB7 ${a.name}`,cmd:`tune:${a.slug}`})),{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(a=>(a.cmd!=="provenance"||e.config.features.provenanceDrawer)&&(!t||a.label.toLowerCase().includes(t)));this.paletteListEl.innerHTML=i.map(a=>`<button type="button" class="btn palette-item" data-cmd="${w(a.cmd)}">${w(a.label)}</button>`).join("")}};function Ae(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,mt)}Ae();export{mt as OcmePlayerElement,Ae as defineOcmePlayer};
