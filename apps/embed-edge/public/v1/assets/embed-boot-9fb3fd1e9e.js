var Bt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],Rt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Ge=/[\u0000-\u001f\u007f\s]/;var Nt="^[a-z0-9-]{1,80}$",Ft=new RegExp(Nt);function Ut(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>Rt.test(i))||/^\d+$/.test(e))}function Ke(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Ge.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Ut(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||Bt.some(s=>t===s||t.endsWith(`.${s}`)))}function Ht(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||Ge.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!Ke(n)||!Ke(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Te(e,t=!1){return Ht(e,{requireOriginOnly:!0,allowLocalDev:t})}function Ye(e){return typeof e=="string"&&Ft.test(e)}var Ze={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};var Vt="^[a-z0-9-]{1,80}$",zt=new RegExp(Vt);function Je(e){return typeof e=="string"&&zt.test(e)}var G="ocme-player",Y=1,qt=16*1024,Wt=/^[a-zA-Z0-9_-]{8,64}$/,jt=new Set(["ocme:hello","play","pause","seek","setMuted","setVolume","setCaptions","getState","tuneChannelBySlug"]);function Xe(e){if(!e||typeof e!="object"||Array.isArray(e))return null;try{if(JSON.stringify(e).length>qt)return null}catch{return null}let t=e;if(t.ns!==G||t.v!==Y||typeof t.instanceId!="string"||!Wt.test(t.instanceId)||t.id!==void 0&&(typeof t.id!="string"||t.id.length>64)||typeof t.type!="string"||!jt.has(t.type))return null;let i=t.payload&&typeof t.payload=="object"?t.payload:{};switch(t.type){case"ocme:hello":return{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"ocme:hello",payload:{allowChannelSwitch:!!i.allowChannelSwitch}};case"play":case"pause":case"getState":return{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:t.type,payload:{}};case"seek":return typeof i.timeSec!="number"||!Number.isFinite(i.timeSec)||i.timeSec<0?null:{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"seek",payload:{timeSec:i.timeSec}};case"setMuted":return typeof i.muted!="boolean"?null:{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setMuted",payload:{muted:i.muted}};case"setVolume":return typeof i.volume!="number"||!Number.isFinite(i.volume)?null:{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setVolume",payload:{volume:Math.max(0,Math.min(1,i.volume))}};case"setCaptions":return typeof i.enabled!="boolean"?null:{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setCaptions",payload:{enabled:i.enabled,...typeof i.srclang=="string"&&/^[a-zA-Z-]{2,16}$/.test(i.srclang)?{srclang:i.srclang}:{}}};case"tuneChannelBySlug":return Je(i.slug)?{ns:G,v:Y,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"tuneChannelBySlug",payload:{slug:i.slug}}:null;default:return null}}var Kt=Object.defineProperty,Fe=(e,t)=>()=>(e&&(t=e(e=0)),t),gt=(e,t)=>{for(var i in t)Kt(e,i,{get:t[i],enumerable:!0})};function Gt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>xt.test(i))||/^\d+$/.test(e))}function Qe(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Ue.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Gt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||kt.some(s=>t===s||t.endsWith(`.${s}`)))}function C(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||Ue.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!Qe(n)||!Qe(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Oe(e,t=!1){return C(e,{requireOriginOnly:!0,allowLocalDev:t})}function oe(e,t=!1){let i=C(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function ft(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:St.test(e)}function bt(e){return typeof e=="string"&&Ct.test(e)}function Yt(e){if(typeof e!="string")return null;let t=e.trim();if(Et.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function v(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function _(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Zt(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function re(e,t,i,a){return Math.round(Zt(e,t,i,a))}function ue(e,t,i){return typeof e=="string"&&t.includes(e)?e:i}function fe(e){return typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=999999}function Jt(e){return fe(e)?`CH ${String(e).padStart(2,"0")}`:""}function te(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function Xt(e){return[...e].sort((t,i)=>{if(t.sortOrder!==i.sortOrder)return t.sortOrder-i.sortOrder;let a=fe(t.channelNumber)?t.channelNumber:Number.MAX_SAFE_INTEGER,s=fe(i.channelNumber)?i.channelNumber:Number.MAX_SAFE_INTEGER;return a!==s?a-s:Number(i.isFeatured)-Number(t.isFeatured)||(t.featuredRank??1/0)-(i.featuredRank??1/0)||(t.createdAtMs??1/0)-(i.createdAtMs??1/0)||t.name.localeCompare(i.name)||t.id.localeCompare(i.id)})}function Qt(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:e==null?"public":"hidden"}function ei(e,t={}){let i=_(e);if(!i)return null;let a=t.allowLocalDev===!0,s=I=>C(I,{allowLocalDev:a}),r=I=>Oe(I,a),n=Qt(i.directoryVisibility),o=n==="coming_soon",c=v(i.id,128),u=v(i.name,160),l=typeof i.slug=="string"?i.slug.trim().toLowerCase():"";if(l&&!bt(l))return null;let d=l||(o?null:"");if(!c||!u||!d&&!o)return null;let h=r(i.publicOrigin)??r(i.url);if(!h&&!o)return null;let p=_(i.branding)??{},m=_(p.streamOverrides)??{},S=s(i.hlsMasterUrl)??s(m.hlsMasterUrl)??s(i.hlsUrl)??s(m.hlsUrl)??(h?`${h}/api/hls/channel/master.m3u8`:""),x=s(i.hlsUrl)??s(m.hlsUrl)??S,L=s(i.nowPlayingUrl)??s(m.nowPlayingUrl)??(h?`${h}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`:""),k=s(i.tvGuideUrl)??s(m.tvGuideUrl)??(h?`${h}/tv-guide`:""),E=fe(i.channelNumber)?i.channelNumber:0,f=typeof i.sortOrder=="number"&&Number.isSafeInteger(i.sortOrder)&&i.sortOrder>=0?i.sortOrder:100,y=Array.isArray(p.originAliases)?p.originAliases.map(r).filter(I=>!!I).slice(0,10):void 0,A=Array.isArray(p.socialLinks)?p.socialLinks.map(I=>{let j=_(I);if(!j)return null;let K=v(j.platform,32),de=s(j.url);return K&&de?{platform:K,url:de}:null}).filter(I=>!!I).slice(0,12):void 0,$=oe(p.logoUrl,a)?s(p.logoUrl):null,B=oe(p.posterUrl,a)?s(p.posterUrl):null,W=Yt(p.accentColor),N=typeof i.isFeatured=="boolean"?i.isFeatured:p.isFeatured===!0,P=i.featuredRank===void 0?p.featuredRank:i.featuredRank,H=typeof P=="number"&&Number.isInteger(P)&&P>=1&&P<=3?P:null,X={displayName:v(p.displayName,160)||u,shortName:v(p.shortName,40)||v(i.shortName,40)||u,tagline:v(p.tagline,200)||v(i.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:N,featuredRank:H,featuredBadge:v(i.featuredBadge??p.featuredBadge,40)||null,logoUrl:$,posterUrl:B,accentColor:W,originAliases:y,socialLinks:A,placeholder:!!p.placeholder},Q=i.category===null?null:v(i.category,64)||void 0,ke=Array.isArray(i.tags)?i.tags.map(I=>v(I,40)).filter(I=>!!I).slice(0,24):void 0,V=i.language===null?null:v(i.language,16)||void 0,F=_(i.liveState),ce=F?{...typeof F.isLive=="boolean"?{isLive:F.isLive}:{},...v(F.channelMode,32)?{channelMode:v(F.channelMode,32)}:{},...F.lastHeartbeatAt===null?{lastHeartbeatAt:null}:v(F.lastHeartbeatAt,64)?{lastHeartbeatAt:v(F.lastHeartbeatAt,64)}:{}}:void 0;return{id:c,name:u,shortName:X.shortName,slug:d,tagline:X.tagline,description:v(i.description,500)||void 0,channelNumber:E,displayNumber:v(i.displayNumber,24)||(E>0?Jt(E):"CH --"),sortOrder:f,directoryVisibility:n,status:v(i.status,32)||void 0,...Q!==void 0?{category:Q}:{},...ke?{tags:ke}:{},...V!==void 0?{language:V}:{},...ce?{liveState:ce}:{},url:s(i.url)??h??"",publicOrigin:h,broadcasterDid:v(i.broadcasterDid,512),hlsUrl:x,hlsMasterUrl:S,nowPlayingUrl:L,tvGuideUrl:k,isFeatured:N,featuredRank:H,featuredBadge:X.featuredBadge??null,branding:X,version:typeof i.version=="number"&&Number.isInteger(i.version)?i.version:1,updatedAt:v(i.updatedAt,64)||void 0}}function et(e,t=64,i=256){if(!Array.isArray(e))return[];let a=[];for(let s of e){let r=v(s,i);if(r&&a.push(r),a.length>=t)break}return a}function vt(e,t={}){let i=_(e);if(!i)return structuredClone(be);let a=t.allowLocalDev===!0,s=be,r=s.features,n=s.hlsOverrides,o=i.autoplayPolicy==="user-gesture"||i.autoplayPolicy==="muted-autoplay"?i.autoplayPolicy:s.autoplayPolicy,c=typeof i.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(i.defaultSkinId.trim())?i.defaultSkinId.trim():s.defaultSkinId,u=Array.isArray(i.allowedEmbedOrigins)?i.allowedEmbedOrigins.map(f=>Oe(f,a)).filter(f=>!!f).slice(0,128):[],l=_(i.killSwitch)??{},d=Array.isArray(l.blockedEmbedOrigins)?l.blockedEmbedOrigins.map(f=>Oe(f,a)).filter(f=>!!f).slice(0,128):[],h=_(i.features)??{},p=h.webmcp==="readonly"||h.webmcp==="transport"?h.webmcp:"off",m=_(i.hlsOverrides)??{},S=(f,y)=>typeof f=="boolean"?f:y,x={liveSyncDurationCount:re(m.liveSyncDurationCount,2,8,n.liveSyncDurationCount),liveMaxLatencyDurationCount:re(m.liveMaxLatencyDurationCount,4,16,n.liveMaxLatencyDurationCount),maxBufferLength:re(m.maxBufferLength,10,60,n.maxBufferLength),maxMaxBufferLength:re(m.maxMaxBufferLength,20,120,n.maxMaxBufferLength),backBufferLength:re(m.backBufferLength,0,90,n.backBufferLength),capLevelToPlayerSize:S(m.capLevelToPlayerSize,n.capLevelToPlayerSize),abrEwmaDefaultEstimate:re(m.abrEwmaDefaultEstimate,25e4,15e6,n.abrEwmaDefaultEstimate)},L=i.telemetryEndpoint==null?null:C(i.telemetryEndpoint,{allowLocalDev:a}),k=typeof i.castReceiverAppId=="string"?i.castReceiverAppId.trim().toUpperCase():"",E=/^[A-F0-9]{8}$/.test(k)?k:void 0;return{schemaVersion:1,autoplayPolicy:o,defaultSkinId:c,...E?{castReceiverAppId:E}:{},allowedEmbedOrigins:u,killSwitch:{global:!!l.global,reason:v(l.reason,200)||void 0,disabledChannels:et(l.disabledChannels,1e3,80),disabledWorks:et(l.disabledWorks,256,512),blockedEmbedOrigins:d},features:{channelSwitcher:S(h.channelSwitcher,r.channelSwitcher),pip:S(h.pip,r.pip),airplay:S(h.airplay,r.airplay),cast:S(h.cast,r.cast),provenanceDrawer:S(h.provenanceDrawer,r.provenanceDrawer),statsHud:S(h.statsHud,r.statsHud),commandPalette:S(h.commandPalette,r.commandPalette),webmcp:p},hlsOverrides:x,telemetryEndpoint:L}}function yt(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function ti(e,t="registry"){if(typeof e!="string")return"none";let i=e.trim().toLowerCase();return i==="failed"||i==="invalid"?"failed":i==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":i==="registry_attested"||i==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":i==="self_asserted"||i==="self_asserted_unverified"||i==="detected"?"self_asserted_unverified":"none"}function wt(e,t={}){let i=t.shareScale===100?100:1e4,a=t.allowLocalDev===!0,s=[];for(let o of e){let c=_(o);if(!c)continue;let u=v(c.name??c.creatorName,120);if(!u)continue;let l=v(c.role,48)||"contributor",d=c.rightsSide==="master"||c.rightsSide==="composition"||c.rightsSide==="performance"||c.rightsSide==="unclassified"?c.rightsSide:void 0,h=0;if(typeof c.shareBps=="number"&&Number.isFinite(c.shareBps)?h=Math.round(c.shareBps):typeof c.shares=="number"&&Number.isFinite(c.shares)?h=Math.round(i===100?c.shares*100:c.shares):typeof c.sharePercent=="number"&&Number.isFinite(c.sharePercent)&&(h=Math.round(c.sharePercent*100)),h<0||h>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let p=C(c.cubiUrl??c.creatorCubiUrl,{allowLocalDev:a})??void 0;s.push({name:u,role:l,...d?{rightsSide:d}:{},shareBps:h,...p?{cubiUrl:p}:{}})}let r=t.splitState??(s.length>0?"complete":"unallocated");if(r!=="complete")return{splitState:r,splits:s,valid:!0};if(s.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let n=new Map;for(let o of s){let c=o.rightsSide??"default";n.set(c,(n.get(c)??0)+o.shareBps)}for(let[o,c]of n)if(c!==1e4)return{splitState:"unallocated",splits:s,valid:!1,reason:`split_pool_${o}_sum_${c}_expected_10000`};return{splitState:"complete",splits:s,valid:!0}}function ii(e,t={}){let i=_(e);if(!i)return null;let a=t.allowLocalDev===!0,s=f=>C(f,{allowLocalDev:a})??void 0,r=ue(i.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),n=ue(i.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),o=ue(i.status,["live","vod","offline","coming_soon","preparing"],r==="live-channel"?"live":"vod"),c=v(i.title,200);if(!c||i.slug!=null&&!bt(i.slug)||i.channelNumber!=null&&i.channelNumber!==0&&!fe(i.channelNumber))return null;let u=Array.isArray(i.sources)?i.sources:[],l=[];for(let f of u){let y=_(f);if(!y)continue;let A=C(y.url,{allowLocalDev:a});if(!A)continue;let $=ue(y.type,["hls","mp4","m4a","opus"],A.includes(".m3u8")?"hls":"mp4");l.push({url:A,type:$,mimeType:yt(typeof y.mimeType=="string"?y.mimeType:void 0),label:v(y.label,48)||void 0})}let d=_(i.provenance)??{},h=Array.isArray(d.splits)?wt(d.splits,{splitState:d.splitState==="complete"||d.splitState==="unallocated"||d.splitState==="dynamic"?d.splitState:void 0,allowLocalDev:a}):{splitState:r==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},p=ue(d.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),m=f=>ft(f)?f:void 0,S=Array.isArray(d.creators)?d.creators.map(f=>{let y=_(f);if(!y)return null;let A=v(y.name,120);return A?{name:A,did:m(y.did),url:s(y.url),role:v(y.role,48)||void 0,itemCount:typeof y.itemCount=="number"?y.itemCount:void 0}:null}).filter(f=>!!f):[],x=_(d.showrunner),L={c2paVerificationState:p,c2paSignerCn:v(d.c2paSignerCn,120)||void 0,c2paClaimGenerator:v(d.c2paClaimGenerator,120)||void 0,contentDid:m(d.contentDid),playlistDid:m(d.playlistDid),broadcasterDid:m(d.broadcasterDid),showrunner:x&&v(x.name,120)?{name:v(x.name,120),did:m(x.did),url:s(x.url),didVerified:!!x.didVerified}:void 0,creators:S,splitState:h.splitState,splits:h.splits},k=_(i.publicMode),E=_(i.epg);return{schemaVersion:1,kind:r,authStrategy:n,status:o,channelNumber:i.channelNumber||void 0,slug:i.slug??void 0,title:c,subtitle:v(i.subtitle,200)||void 0,sources:l,posterUrl:oe(i.posterUrl,a)?s(i.posterUrl):void 0,artwork:Array.isArray(i.artwork)?i.artwork.map(f=>{let y=_(f);if(!y)return null;let A=oe(y.src,a)?s(y.src):void 0;if(!A)return null;let $=v(y.sizes,32)||void 0,B=v(y.type,48)||void 0;return{src:A,...$?{sizes:$}:{},...B?{type:B}:{}}}).filter(f=>f!==null).slice(0,12):void 0,prerollUrl:s(i.prerollUrl),spriteVttUrl:s(i.spriteVttUrl),captions:Array.isArray(i.captions)?i.captions.map(f=>{let y=_(f);if(!y)return null;let A=s(y.src),$=v(y.srclang,16),B=v(y.label,64);return A&&$&&B?{src:A,srclang:$,label:B,default:!!y.default}:null}).filter(f=>f!==null):void 0,peaksUrl:s(i.peaksUrl),telemetryTrackUrl:s(i.telemetryTrackUrl),telemetryFormat:i.telemetryFormat==="ocme-telemetry/v1"||i.telemetryFormat==="ocme-telemetry-v1"||i.telemetryFormat==="gpx"||i.telemetryFormat==="gpmf"?i.telemetryFormat:void 0,publicMode:k?{allowPip:typeof k.allowPip=="boolean"?k.allowPip:!0,disableDownload:!!k.disableDownload,disableStageClickToPlay:!!k.disableStageClickToPlay}:void 0,provenance:L,epg:E?{nowPlaying:E.nowPlaying,upcoming:Array.isArray(E.upcoming)?E.upcoming:[]}:void 0}}var kt,xt,Ue,St,tt,Ct,Et,be,Z=Fe(()=>{"use strict";kt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],xt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Ue=/[\u0000-\u001f\u007f\s]/,St=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,512}$/,tt="^[a-z0-9-]{1,80}$",Ct=new RegExp(tt),Et=/^#[0-9a-fA-F]{6}$/,be={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null}}),Lt={};gt(Lt,{createHls:()=>ai});function ai(e,t){let i=t.allowLocalDev===!0,a=e.DefaultConfig.loader;class s extends a{load(c,u,l){if(!C(c.url,{allowLocalDev:i})){l.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},c,null,this.stats);return}let d={...l,onSuccess:(h,p,m,S)=>{let x=h.url||m.url;if(x&&!C(x,{allowLocalDev:i})){l.onError({code:403,text:"Blocked unsafe redirected HLS URL"},m,S,p);return}l.onSuccess(h,p,m,S)}};super.load(c,u,d)}}let r=!!(t.workerPath&&(t.workerPath.startsWith("/")||C(t.workerPath,{allowLocalDev:i}))),n=t.hlsOverrides??{};return new e({autoStartLoad:!1,enableWorker:r,...r&&t.workerPath?{workerPath:t.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:t.isLive,liveSyncDurationCount:n.liveSyncDurationCount??3,liveMaxLatencyDurationCount:n.liveMaxLatencyDurationCount??10,maxBufferLength:n.maxBufferLength??30,maxMaxBufferLength:n.maxMaxBufferLength??60,backBufferLength:n.backBufferLength??30,capLevelToPlayerSize:n.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:n.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:s})}var si=Fe(()=>{"use strict";Z()}),At={};gt(At,{bindCast:()=>ni,whenCastReady:()=>ri});function ri(e){let t=window;if(t.cast?.framework)return e(),()=>{};if(!Le){Le=!0;let i=t.__onGCastApiAvailable,a=s=>{try{i?.(s)}catch{}s&&(ge.forEach(r=>{try{r()}catch{}}),ge.clear(),Le=!1,t.__onGCastApiAvailable===a&&(t.__onGCastApiAvailable=i))};t.__onGCastApiAvailable=a}return ge.add(e),()=>{ge.delete(e)}}function ni(e,t,i,a){let s=window,r=s.cast?.framework,n=s.chrome?.cast;if(!r||!n?.media)return;let o=n.media,c=r.CastContext.getInstance(),u=()=>c.setOptions({receiverApplicationId:e()||o.DEFAULT_MEDIA_RECEIVER_APP_ID||"CC1AD845",autoJoinPolicy:n.AutoJoinPolicy?.ORIGIN_SCOPED||"origin_scoped"});z||u();let l=new r.RemotePlayer,d=new r.RemotePlayerController(l),h=()=>z===l,p=0,m=()=>{let f=c.getCastState();f!=="CONNECTED"&&h()&&(z=null,i.onCafRemoteControl?.({connected:!1})),a(f!=="NO_DEVICES_AVAILABLE",h(),c.getCurrentSession()?.getCastDevice?.()?.friendlyName)},S=()=>{h()&&l.isConnected&&i.onCafRemoteControl?.({connected:!0,isPaused:l.isPaused,currentTimeSec:l.currentTime})},x=r.CastContextEventType?.CAST_STATE_CHANGED||"caststatechanged",L=r.RemotePlayerEventType,k=L?[L.IS_PAUSED_CHANGED,L.CURRENT_TIME_CHANGED,L.IS_CONNECTED_CHANGED]:[];c.addEventListener(x,m);for(let f of k)d.addEventListener(f,S);m();function E(){if(p++,!!h()){z=null,i.onCafRemoteControl?.({connected:!1});try{c.getCurrentSession()?.endSession(!0)}catch{}m()}}return{connected:h,stop:E,async load(f){if(z&&!h())return!1;let y=C(f.url,{allowLocalDev:t});if(!y||/[?#]/.test(y))return!1;let A=++p;u(),await c.requestSession();let $=c.getCurrentSession();if(!$||A!==p||z)return!1;let B=f.type==="hls"?"application/x-mpegurl":f.type==="mp4"?"video/mp4":f.type==="m4a"?"audio/mp4":"audio/ogg",W=new o.MediaInfo(y,B);W.streamType=f.isLive?o.StreamType?.LIVE||"LIVE":o.StreamType?.BUFFERED||"BUFFERED";let N=new o.GenericMediaMetadata;N.title=f.title,N.subtitle=f.subtitle||"OCME Broadcast Network";let P=f.artworkUrl&&!/[?#]/.test(f.artworkUrl)?C(f.artworkUrl,{allowLocalDev:t}):null;P&&n.Image&&(N.images=[new n.Image(P)]),W.metadata=N;let H=new o.LoadRequest(W);return H.autoplay=!0,f.isLive||(H.currentTime=Math.max(0,f.currentTimeSec)),await $.loadMedia(H),A!==p||c.getCurrentSession()!==$?(z||$.endSession(!0),!1):(z=l,m(),S(),h())},toggle:()=>d.playOrPause(),seek(f){l.currentTime=f,d.seek()},dispose(){E(),c.removeEventListener(x,m);for(let f of k)d.removeEventListener(f,S)}}}var ge,Le,z,li=Fe(()=>{"use strict";Z(),ge=new Set,Le=!1,z=null});Z();var oi=/^#[0-9a-fA-F]{6}$/;function Be(e){if(typeof e!="string")return null;let t=e.trim();if(oi.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function Pt(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function ci(e,t,i){let a=s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0");return`#${a(e)}${a(t)}${a(i)}`}function _e(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function it(e){let[t,i,a]=Pt(e);return .2126*_e(t)+.7152*_e(i)+.0722*_e(a)}function at(e,t){let i=it(e),a=it(t),s=Math.max(i,a),r=Math.min(i,a);return(s+.05)/(r+.05)}function Mt(e,t="#090a10",i=4.5){let a=Be(e)??"#818cf8",s=Be(t)??"#090a10";if(at(a,s)>=i)return a;let[r,n,o]=Pt(a),c=[244,246,251];for(let u=1;u<=40;u++){let l=u/40,d=ci(r+(c[0]-r)*l,n+(c[1]-n)*l,o+(c[2]-o)*l);if(at(d,s)>=i)return d}return"#818cf8"}function $e(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function ne(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Re(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function he(e,t,i,a){return Math.round(Re(e,t,i,a))}var di=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],ui=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Dt=/[\u0000-\u001f\u007f\s]/,hi="^[a-z0-9-]{1,80}$",wa=new RegExp(hi),pi=/^[a-zA-Z0-9._/-]+$/;function mi(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>ui.test(i))||/^\d+$/.test(e))}function st(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Dt.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||mi(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||di.some(s=>t===s||t.endsWith(`.${s}`)))}function Tt(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||Dt.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!st(n)||!st(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function gi(e,t=!1){let i=Tt(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function fi(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!pi.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var bi=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),vi={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},Ae={light:!1,...vi};function Ie(e,t){return typeof e=="string"&&bi.has(e.trim())?e.trim():t}function xe(e,t){return Be(e)??t}function yi(e){let t=!!e.light,i=xe(e.background,Ae.background),a=xe(e.panelBg,Ae.panelBg),s=(n,o=4.5)=>t?n:Mt(n,a,o),r={light:t};for(let[n,o]of Object.entries(Ae))n!=="light"&&(r[n]=xe(e[n],n==="chassis"?i:o));return r.panelBg=a,r.accent=s(r.accent,4.5),r.secondary=s(r.secondary,3.5),r.muted=s(r.muted,4.5),r.inkMeta=s(r.inkMeta,4.5),r.inkDomain=s(r.inkDomain,4.5),r.accentBright=xe(e.accentBright,r.accent),r}function _t(e,t={}){let i=ne(e);if(!i||i.schemaVersion!==2&&i.version!==2)return null;let a=typeof i.id=="string"&&/^[a-z0-9-]{2,48}$/.test(i.id.trim())?i.id.trim():"",s=$e(i.name,80);if(!a||!s)return null;let r=t.enforceSourceKind??(i.sourceKind==="local-package"||i.sourceKind==="remote-https"?i.sourceKind:"remote-https"),n=ne(i.core)??{},o=ne(n.palette)??{},c=ne(n.typography)??{},u=ne(n.radii)??{},l=ne(n.glass)??{},d;typeof n.logoUrl=="string"&&n.logoUrl.trim()&&(r==="local-package"?fi(n.logoUrl)&&(d=n.logoUrl.trim()):gi(n.logoUrl,t.allowLocalDev===!0)&&(d=Tt(n.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let h;return r==="local-package"&&i.extensions&&typeof i.extensions=="object"&&i.extensions.omarchyDesktop&&(h={omarchyDesktop:i.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:r,id:a,name:s,subtitle:$e(i.subtitle,140)||void 0,author:$e(i.author,80)||void 0,core:{palette:yi(o),typography:{displayFamily:Ie(c.displayFamily,"Inter"),bodyFamily:Ie(c.bodyFamily,"Inter"),monoFamily:Ie(c.monoFamily,"JetBrains Mono")},radii:{panelPx:he(u.panelPx,0,28,16),capsulePx:he(u.capsulePx,0,999,999),buttonPx:he(u.buttonPx,0,24,12)},glass:{blurPx:he(l.blurPx,0,32,18),saturatePct:he(l.saturatePct,100,220,160),panelAlpha:Re(l.panelAlpha,.55,.98,.78),specularRimAlpha:Re(l.specularRimAlpha,0,.45,.22)},...d?{logoUrl:d}:{}},...h?{extensions:h}:{}}}function pe(e,t,i,a,s={}){return _t({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:i,core:{palette:{...Ae,...a},typography:{displayFamily:s.displayFamily??"Inter",bodyFamily:s.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:s.panelPx??16,capsulePx:s.capsulePx??999,buttonPx:s.buttonPx??12},glass:{blurPx:s.blurPx??18,saturatePct:s.saturatePct??160,panelAlpha:s.panelAlpha??.78,specularRimAlpha:s.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var me={"ocme-liquid-glass":pe("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":pe("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":pe("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:pe("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":pe("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function rt(e,t){if(!t)return e;let i=Mt(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:i,accentBright:i,inkDomain:i}}}}Z();Z();Z();Z();var wi=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),ki=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),xi=new Set(["network","media","auth","manifest","ssrf","unknown"]),Si=/^[a-zA-Z0-9._:-]{1,128}$/,Ci=/^[a-zA-Z0-9._-]{1,32}$/;function Se(e,t,i){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(i,Math.round(e)))}function Ei(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,i=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","bitrateKbps","errorCategory"]);for(let a of Object.keys(t))if(!i.has(a))return null;return t.schemaVersion!==1||!wi.has(t.event)||!ki.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!Si.test(t.targetId)||typeof t.playerVersion!="string"||!Ci.test(t.playerVersion)||t.errorCategory!==void 0&&!xi.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:Se(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:Se(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:Se(t.stalledMs,0,6e5)}:{},...t.bitrateKbps!==void 0?{bitrateKbps:Se(t.bitrateKbps,0,1e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function Li(e,t={}){let i=C(e,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a={Accept:"application/json"};t.etag&&(a["If-None-Match"]=t.etag);let s=await fetch(i,{headers:a,signal:t.signal});if(s.status===304)return null;if(!s.ok)throw new Error(`Bootstrap HTTP ${s.status}`);let r=await s.json(),n=Array.isArray(r.channels)?r.channels:[],o=Xt(n.map(l=>ei(l,{allowLocalDev:t.allowLocalDev})).filter(l=>!!l)),c=r.config?vt(r.config,{allowLocalDev:t.allowLocalDev}):structuredClone(be),u={};if(r.tvGuideBySlug&&typeof r.tvGuideBySlug=="object")for(let[l,d]of Object.entries(r.tvGuideBySlug)){if(!d||typeof d!="object")continue;let h=d;u[l]={nowPlaying:h.nowPlaying,upcoming:Array.isArray(h.upcoming)?h.upcoming:[]}}return{channels:o,config:c,tvGuideBySlug:u,etag:s.headers.get("ETag")??void 0}}function nt(e,t){let i=te(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":i?"live":"offline",channelNumber:e.channelNumber,slug:e.slug??void 0,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:i&&e.hlsMasterUrl?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",contentDid:t?.nowPlaying?.contentDid||void 0,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function lt(e,t={}){let i=C(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a=await fetch(i,{headers:{Accept:"application/json"},signal:t.signal});if(!a.ok)return null;let s=await a.json(),r=s.currentSlot&&typeof s.currentSlot=="object"?s.currentSlot:null,n=s.nextSlot&&typeof s.nextSlot=="object"?s.nextSlot:null,o=s.currentItem&&typeof s.currentItem=="object"?s.currentItem:null,c=s.attribution&&typeof s.attribution=="object"?s.attribution:null,u=(Array.isArray(s.currentProgram)?s.currentProgram:Array.isArray(c?.programItems)?c.programItems:[])[0],l=typeof u?.contentDid=="string"&&u.contentDid||typeof o?.contentDid=="string"&&o.contentDid||typeof o?.mediaDid=="string"&&o.mediaDid||void 0,d={title:typeof u?.title=="string"&&u.title||typeof o?.title=="string"&&o.title||typeof r?.broadcastTitle=="string"&&r.broadcastTitle||e.name,creatorName:typeof u?.creatorName=="string"&&u.creatorName||typeof o?.creatorName=="string"&&o.creatorName||void 0,showName:typeof r?.broadcastTitle=="string"?r.broadcastTitle:void 0,startedAt:typeof r?.startTime=="string"?r.startTime:void 0,endsAt:typeof r?.endTime=="string"?r.endTime:void 0,startTimeMs:typeof r?.startTimeMs=="number"?r.startTimeMs:void 0,endTimeMs:typeof r?.endTimeMs=="number"?r.endTimeMs:void 0,durationSeconds:typeof r?.durationSeconds=="number"?r.durationSeconds:void 0,contentDid:l},h=n?[{title:typeof n.broadcastTitle=="string"&&n.broadcastTitle||"Up Next",startedAt:typeof n.startTime=="string"?n.startTime:void 0}]:[],p;if(c){let m=c.showrunner&&typeof c.showrunner=="object"?c.showrunner:null,S=Array.isArray(c.creators)?c.creators:[],x=Array.isArray(u?.splitContributors)?u.splitContributors:[],L=wt(x,{splitState:x.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});p={c2paVerificationState:ti(u?.c2paStatus,"registry"),contentDid:l,playlistDid:typeof c.playlistDid=="string"?c.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:m&&typeof m.name=="string"?{name:m.name,did:typeof m.showrunnerDid=="string"?m.showrunnerDid:void 0,url:C(m.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!m.showrunnerDid}:void 0,creators:S.map(k=>typeof k.name=="string"?{name:k.name,did:typeof k.creatorDid=="string"?k.creatorDid:void 0,url:C(k.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof k.role=="string"?k.role:void 0,itemCount:typeof k.itemCount=="number"?k.itemCount:void 0}:null).filter(k=>!!k),splitState:L.splitState,splits:L.splits}}else l&&(p={c2paVerificationState:"none",contentDid:l,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]});return{nowPlaying:d,upcoming:h,provenance:p,channelMode:typeof s.channelMode=="string"?s.channelMode:void 0,isGoLive:!!s.goLive}}function Ai(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var Pi={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",airplay:"AirPlay",cast:"Cast to TV",playingOnAirplay:"Playing via AirPlay",playingOnCast:"Playing on TV",switchDevice:"Switch Device",expandMini:"Expand player",dismissMini:"Dismiss mini player",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",airplay:"AirPlay",cast:"Transmitir a TV",playingOnAirplay:"Reproduciendo por AirPlay",playingOnCast:"Reproduciendo en TV",switchDevice:"Cambiar dispositivo",expandMini:"Expandir reproductor",dismissMini:"Cerrar minirreproductor",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}},Mi=new TextEncoder;function $t(e,t,i){if(!e||typeof fetch!="function"||Mi.encode(t).byteLength>i)return!1;try{fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:t,keepalive:!0}).catch(()=>{})}catch{}return!0}var Di=class{#t;#a;#i=new Map;constructor(e,t=!1){this.#a=t,this.#t=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.#t=e?C(e,{allowLocalDev:this.#a}):null}report(e){if(!this.#t||typeof fetch!="function")return;let t=Date.now(),i=`${e.event}:${e.targetId}`,a=this.#i.get(i)??0;if(e.event==="stall"&&t-a<6e4||e.event==="heartbeat"&&t-a<3e4)return;this.#i.set(i,t);let s=Ei({schemaVersion:1,...e});s&&$t(this.#t,JSON.stringify(s),4096)}},Ti="org.ocme.sponsor.cue.v1",_i=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/,$i=[["impression_start",0],["quartile_25",.25],["quartile_50",.5],["quartile_75",.75],["complete",.95]],q=(e,t=160)=>{if(typeof e!="string"||_i.test(e))return"";let i=e.trim();return i.length<=t?i:""},ot=(e,t)=>e!==void 0?Date.parse(q(e,64)):t instanceof Date?t.getTime():NaN,ct=e=>{let t=new Uint8Array(e);if(typeof globalThis.crypto?.getRandomValues=="function")globalThis.crypto.getRandomValues(t);else for(let i=0;i<e;i++)t[i]=Math.random()*256|0;return Array.from(t,i=>(i+256).toString(16).slice(1)).join("")};function Ii(e){if(!e||typeof e!="object")return[];let t=[],i=new Set,a=e instanceof Map?e.values():Object.values(e);for(let s of a){if(t.length>=64)break;if(!s||typeof s!="object")continue;let r=s,n=r.attr&&typeof r.attr=="object"?r.attr:r;if((n.CLASS??r.class)!==Ti)continue;let o=q(n.ID??r.id),c=q(n["X-OCME-PLACEMENT-ID"]),u=q(n["X-OCME-COMMERCIAL-CLASS"]),l=q(n["X-OCME-SLOT-CODE"]),d=q(n["X-OCME-CHANNEL-ID"]);if(!o||!c||!u||!l||!d||i.has(o))continue;let h=n["X-OCME-AD-ORDER-ID"],p=h===void 0?void 0:q(h);if(h!==void 0&&!p)continue;let m=n["X-OCME-AD-CREATIVE-ID"],S=m===void 0?void 0:q(m);if(m!==void 0&&!S)continue;let x=ot(n["START-DATE"],r.startDate);if(!Number.isFinite(x))continue;let L=n["PLANNED-DURATION"]??n.DURATION??r.plannedDuration??r.duration,k=NaN;if(L!=null&&(typeof L!="number"&&(typeof L!="string"||!q(L,32))||(k=Number(L),!Number.isFinite(k)||k<=0||k>86400)))continue;let E=n["END-DATE"]!==void 0||r.endDate instanceof Date?ot(n["END-DATE"],r.endDate):x+Math.round(k*1e3);!Number.isFinite(E)||E<=x||E-x>864e5||(i.add(o),t.push({id:o,startDateMs:x,endDateMs:E,plannedDurationSec:Number.isFinite(k)?k:(E-x)/1e3,placementId:c,commercialClass:u,slotCode:l,channelId:d,...p?{adOrderId:p}:{},...S?{adCreativeId:S}:{}}))}return t.sort((s,r)=>s.startDateMs-r.startDateMs||(s.id<r.id?-1:1))}function Oi(e,t){return typeof t=="number"&&Number.isFinite(t)?e.find(i=>t>=i.startDateMs&&t<i.endDateMs)??null:null}var Bi=class{endpoint;viewerSessionHash=`ocme_vsh_${ct(16)}`;#t;#a=new Set;constructor(e=null,t=!1){this.#t=t,this.endpoint=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?C(e,{allowLocalDev:this.#t}):null}trackPlayback(e,t){if(!this.endpoint||!e||!Number.isFinite(t))return;let i=e.endDateMs-e.startDateMs,a=t-e.startDateMs;if(!Number.isFinite(i)||i<=0||a<0||a>i)return;let s=a/i;for(let[r,n]of $i){if(s<n)break;let o=`${e.id}:${r}`;if(this.#a.has(o))continue;let c=JSON.stringify({contractVersion:"sponsor-commerce/v1",schemaVersion:"ocme_ad_telemetry/v1",eventId:`ocme_ad_${ct(12)}`,eventType:r,placementId:e.placementId,adOrderId:e.adOrderId??e.placementId,adCreativeId:e.adCreativeId??e.id,targetChannelId:e.channelId,viewerSessionHash:this.viewerSessionHash,playheadMs:Math.round(a),deliveryMode:"sgai_daterange",writesToPlayRecords:!1,occurredAt:new Date().toISOString()});$t(this.endpoint,c,2048)&&(this.#a.size>=512&&this.#a.delete(this.#a.values().next().value),this.#a.add(o))}}};function Ne(e){return!!(e&&typeof e=="object"&&e.name==="AbortError")}var Ri=()=>Promise.all([import("/v1/assets/hls-1cdeb2c8f7.js"),Promise.resolve().then(()=>(si(),Lt))]),dt=null;function Ni(){return dt??=Ri().catch(e=>{throw dt=null,e})}function Fi(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=typeof window<"u"&&!!window.MSStream,i=(/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)&&!t,a=/^((?!chrome|android).)*safari/i.test(e);return!i&&!a?!1:document.createElement("video").canPlayType("application/vnd.apple.mpegurl")!==""}var Ui=class{#t;#a;#i=null;#v=null;currentOptions=null;#S=0;#h=null;#y=null;#n=0;#w=0;#o=0;#b=!1;#C=0;#l=0;#p=!1;#c=0;#m=!1;#r=!1;#k=0;#u=!1;#P=!1;#d=!1;#f=()=>{this.#d||(this.#r=!1,this.#k=0,this.#n=0,this.#w=0,this.#a.onBuffering(!1),this.#a.onPlaying(),this.#C=this.#t.currentTime,this.#l=Date.now())};#L=()=>{this.#d||this.#u||this.#P||!this.currentOptions||(this.#t.ended||(this.#r=!0,this.#k=Date.now()),this.#a.onPaused?.())};#x=()=>{this.#d||(this.#a.onBuffering(!0),!this.#r&&this.#b&&this.#_().ahead<.15&&this.#M(!0))};#$=()=>{this.#d||(this.#a.onTimeUpdate(this.#t.currentTime||0,Number.isFinite(this.#t.duration)?this.#t.duration:0),this.#t.currentTime!==this.#C&&(this.#C=this.#t.currentTime,this.#l=Date.now()),this.#O(),!this.#r&&this.#b&&this.#_().ahead<.15&&this.#M(!0))};#g=()=>{if(this.#d||this.#P)return;let e=this.#t.error?.code;this.#a.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)};constructor(e,t){this.#t=e,this.#a=t,this.#T(!0)}#T(e){let t=e?"addEventListener":"removeEventListener";for(let[i,a]of[["playing",this.#f],["pause",this.#L],["waiting",this.#x],["timeupdate",this.#$],["error",this.#g]])this.#t[t](i,a)}isUserPaused(){return this.#r}setUserPaused(e){this.#r=e,this.#k=e?Date.now():0}prepareResume(){let e=this.#r||this.#k>0;if(this.#r=!1,this.#k=0,this.#i){let t=!!this.currentOptions?.isLive;if((!this.#m||e&&t)&&(this.#m=!0,this.#i.startLoad(t?-1:0)),e&&t){let i=this.#i.liveSyncPosition;typeof i=="number"&&Number.isFinite(i)&&i>(this.#t.currentTime||0)+1.5&&(this.#t.currentTime=i)}return}if(e&&this.currentOptions?.isLive&&this.currentOptions.type==="hls"){let t=this.resolveSafeReloadUrl();t&&this.#A(t)}}#A(e){this.#u=!0;try{this.#t.src=e,this.#t.load()}finally{this.#u=!1}}async load(e){if(this.teardownPlayback(),this.#a.prepareOutput&&!this.#a.prepareOutput())return;let t=this.#c;this.#r=!1,this.#k=0,this.#n=0,this.#w=0,this.#o=0,this.#b=!1;let i=C(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!i){this.#a.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.currentOptions={...e,url:i},this.#t.muted=e.muted,this.#t.setAttribute("playsinline",""),this.#t.setAttribute("webkit-playsinline","true"),e.type!=="hls"){let a=yt(e.mimeType);a&&this.#t.setAttribute("data-ocme-mime",a),this.#A(i),e.autoplay&&await this.#E(t);return}if(Fi()){this.#A(i),e.autoplay&&await this.#E(t);return}try{let[a,{createHls:s}]=await Ni();if(this.#d||t!==this.#c)return;let r=a.default;if(this.#v=r,!r.isSupported()){this.#A(i),e.autoplay&&await this.#E(t);return}let n=s(r,e);this.#i=n,n.attachMedia(this.#t),n.loadSource(i);let o=()=>this.#d||t!==this.#c||this.#i!==n,c=u=>u.map((l,d)=>({index:d,height:l.height||1080,bitrate:l.bitrate||0}));n.on(r.Events.MANIFEST_PARSED,(u,l)=>{o()||(this.#a.onLevels(c(l.levels),n.currentLevel),this.#r||(this.#m=!0,n.startLoad(e.isLive?-1:0),e.autoplay&&this.#E(t)))}),n.on(r.Events.LEVEL_SWITCHED,(u,l)=>{o()||(this.#a.onLevels(c(n.levels),l.level),this.#O())}),r.Events?.LEVEL_UPDATED&&n.on(r.Events.LEVEL_UPDATED,(u,l)=>{o()||this.#a.onSponsorDateRanges?.(Ii(l?.details?.dateRanges))}),n.on(r.Events.FRAG_LOADED,()=>{o()||!this.#t.paused&&!this.#r&&(this.#n=0,this.#w=0)}),n.on(r.Events.ERROR,(u,l)=>{if(!o()){if(l.response?.code===403){this.#I("Segment signature expired (403); refreshing manifest");return}if(l.details==="bufferAppendError"||l.details==="bufferAddCodecError"||l.details==="fragParsingError"){this.#b=!0;let{ahead:d}=this.#_();if(d>.35)return;this.#M(!0);return}if(l.details==="bufferStalledError"&&this.#b){this.#M(!0);return}if(l.fatal){if(l.type===r.ErrorTypes.MEDIA_ERROR){this.#M();return}if(l.type===r.ErrorTypes.NETWORK_ERROR){this.#I(`Network error (${l.details})`);return}this.#a.onError("ERR_HLS_FATAL",`Fatal HLS error: ${l.details}`,!0)}}}),this.#F()}catch(a){if(this.#d||t!==this.#c)return;this.#a.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async#E(e=this.#c){if(!(this.#d||this.#r||e!==this.#c))try{await this.#t.play()}catch(t){if(this.#d||e!==this.#c||Ne(t))return;if(t?.name==="NotAllowedError"&&!this.#t.muted){this.#t.muted=!0,this.#a.onAutoplayBlocked();try{if(this.#d||this.#r||e!==this.#c)return;await this.#t.play()}catch(i){if(Ne(i))return}}}}#_(){let e=this.#t.currentTime||0;try{let t=this.#t.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let a=0;a<t.length;a++)if(e>=t.start(a)-.1&&e<=t.end(a)+.1){let s=t.end(a);return{ahead:Math.max(0,s-e),bufferedEnd:s}}let i=t.end(t.length-1);return{ahead:Math.max(0,i-e),bufferedEnd:i}}catch{return{ahead:0,bufferedEnd:e}}}#M(e=!1){if(!this.#i||!this.currentOptions||this.#d||this.#r)return;let t=Date.now();if(!(!(e&&this.#_().ahead<.25)&&t-this.#o<2500)){if(this.#o=t,this.#S++,this.#w++,this.#a.onRecovering("Recovering stream codec boundary"),e&&this.#v){this.#b=!1;let{bufferedEnd:i}=this.#_(),a=Math.max(this.#t.currentTime||0,i)+.15,s=this.#i,r=this.#c;s.once(this.#v.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.#i!==s||this.#d||r!==this.#c||this.#r||(this.#t.currentTime=a,this.#m=!0,s.startLoad(a),this.#E(r))})}),s.recoverMediaError();return}this.#w===1?this.#i.recoverMediaError():this.#w===2?(this.#i.swapAudioCodec(),this.#i.recoverMediaError()):this.#w<=4?this.#I("Resetting pipeline after codec transition"):this.#a.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}setAirPlaying(e){if(this.#p=e,e&&!this.#r){let t=this.#c;this.#i&&!this.#t.paused&&(this.#m=!0,this.#i.startLoad(this.currentOptions?.isLive?-1:0)),this.#t.paused||setTimeout(()=>{!this.#d&&!this.#t.paused&&!this.#r&&t===this.#c&&this.#E(t)},300)}}resolveSafeReloadUrl(){if(!this.currentOptions)return null;let e=this.currentOptions.allowLocalDev===!0,t=C(this.currentOptions.url,{allowLocalDev:e});if(!t)return null;if(!this.#i&&this.currentOptions.isLive)try{let i=new URL(t);return i.searchParams.set("_live",String(Date.now())),C(i.toString(),{allowLocalDev:e})}catch{return null}return t}#I(e){if(this.#d||!this.currentOptions||this.#r||this.#h)return;if(this.#n>=6){this.#a.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=this.#p?2e3:1e3,i=Math.max(t,Math.min(16e3,1e3*Math.pow(2,this.#n)));this.#n++,this.#S++,this.#a.onRecovering(e);let a=this.#c;this.#h=setTimeout(()=>{if(this.#h=null,this.#d||!this.currentOptions||a!==this.#c||this.#r)return;let s=this.resolveSafeReloadUrl();s&&(this.#i?(this.#i.loadSource(s),this.#m=!0,this.#i.startLoad(this.currentOptions.isLive?-1:0)):(this.#A(s),this.#r||this.#E(a)))},i)}#F(){this.#i&&(this.#y&&clearInterval(this.#y),this.#l=Date.now(),this.#y=setInterval(()=>{!this.currentOptions?.isLive||this.#t.paused||this.#r||Date.now()-this.#l>8e3&&this.#i&&(this.#l=Date.now(),this.#m=!0,this.#i.startLoad(-1))},2e3))}jumpToLiveEdge(){this.#i&&typeof this.#i.liveSyncPosition=="number"&&(this.#t.currentTime=this.#i.liveSyncPosition,this.#m=!0,this.#i.startLoad(-1))}setQualityLevel(e){this.#i&&(this.#i.currentLevel=e)}handleOnline(){if(this.#d||!this.currentOptions||(this.#n=0,this.#r))return;let e=this.#c,t=this.resolveSafeReloadUrl();t&&(this.#i?(this.#i.loadSource(t),this.#m=!0,this.#i.startLoad(this.currentOptions.isLive?-1:0),this.#t.paused&&!this.#r&&this.#E(e)):(this.#A(t),this.#r||this.#E(e)))}handleVisibilityChange(e){!this.#i||!this.currentOptions?.isLive||this.#r||e&&!this.#t.paused&&(this.#m=!0,this.#i.startLoad(-1))}#O(){let e=0;try{let r=this.#t.buffered;for(let n=0;n<r.length;n++)if(this.#t.currentTime>=r.start(n)&&this.#t.currentTime<=r.end(n)){e=Math.max(0,Math.round((r.end(n)-this.#t.currentTime)*10)/10);break}}catch{}let t=null;if(this.#i?.playingDate instanceof Date)t=this.#i.playingDate.getTime();else if(typeof this.#t.getStartDate=="function"){let r=this.#t.getStartDate();r instanceof Date&&!Number.isNaN(r.getTime())&&(t=r.getTime()+this.#t.currentTime*1e3)}let i=this.#i&&this.#i.currentLevel>=0?this.#i.levels[this.#i.currentLevel]:void 0,a=this.#t,s=a.videoWidth&&a.videoHeight?`${a.videoWidth}x${a.videoHeight}`:i?`${i.width}x${i.height}`:void 0;this.#a.onStatsUpdate({codec:i?`${i.videoCodec||"avc1"} / ${i.audioCodec||"mp4a"}`:void 0,resolution:s,bitrateKbps:i?Math.round(i.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.#S})}teardownPlayback(){this.#c++,this.#m=!1,this.currentOptions=null,this.#b=!1,this.#P=!0,this.#u=!0;try{this.#h&&(clearTimeout(this.#h),this.#h=null),this.#y&&(clearInterval(this.#y),this.#y=null),this.#i&&(this.#i.destroy(),this.#i=null),this.#t.removeAttribute("src"),this.#t.load()}finally{this.#P=!1,this.#u=!1}}dispose(){this.#d=!0,this.#T(!1),this.teardownPlayback()}},Hi=["96x96","128x128","192x192","256x256","384x384","512x512"];function Vi(e){let t=e.split(/[?#]/)[0]?.toLowerCase()??"";if(t.endsWith(".webp"))return"image/webp";if(t.endsWith(".png"))return"image/png";if(t.endsWith(".jpg")||t.endsWith(".jpeg"))return"image/jpeg";if(t.endsWith(".avif"))return"image/avif"}function zi(e,t){if(t&&t.length>0)return t.slice(0,12);if(!e)return[];let i=Vi(e);return Hi.map(a=>({src:e,sizes:a,...i?{type:i}:{}}))}var qi=class{#t=null;#a=new Map;#i=0;register(e){this.#a.set(e.id,e)}unregister(e){this.#a.delete(e),this.#t?.id===e&&(this.#t=null,this.#h())}claimActive(e){let t=this.#a.get(e);t&&(this.#t&&this.#t.id!==e&&this.#t.pauseFromCoordinator(),this.#t=t,this.#S(t,!0))}updateMetadata(e){this.#t?.id===e&&this.#S(this.#t,!0)}updatePosition(e,t=!1){if(this.#t?.id!==e)return;let i=Date.now();!t&&i-this.#i<2e3||(this.#i=i,this.#v(this.#t.getMediaSessionPayload()))}#v(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let i=t.mediaSession;try{if(i.playbackState=e.isPlaying?"playing":"paused",!i.setPositionState)return;if(e.isLive){i.setPositionState();return}let a=e.durationSec??0,s=e.currentTimeSec??0;Number.isFinite(a)&&a>0&&Number.isFinite(s)&&s>=0&&i.setPositionState({duration:a,playbackRate:e.playbackRate&&e.playbackRate>0?e.playbackRate:1,position:Math.min(s,a)})}catch{}}#S(e,t){let i=typeof navigator<"u"?navigator:void 0;if(!i||!("mediaSession"in i))return;let a=i.mediaSession,s=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:s.title,artist:s.artist,album:s.album??"OCME Broadcast Network",artwork:zi(s.artworkUrl,s.artwork)}));try{a.setActionHandler("play",s.onPlay),a.setActionHandler("pause",s.onPause),a.setActionHandler("stop",s.onStop??s.onPause),a.setActionHandler("previoustrack",s.onPrev??null),a.setActionHandler("nexttrack",s.onNext??null),a.setActionHandler("seekto",!s.isLive&&s.onSeekTo?r=>{typeof r.seekTime=="number"&&Number.isFinite(r.seekTime)&&s.onSeekTo(r.seekTime)}:null),a.setActionHandler("seekbackward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(-(r.seekOffset&&r.seekOffset>0?r.seekOffset:10)):null),a.setActionHandler("seekforward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(r.seekOffset&&r.seekOffset>0?r.seekOffset:10):null)}catch{}t&&(this.#i=Date.now(),this.#v(s))}#h(){let e=typeof navigator<"u"?navigator:void 0;if(!e||!("mediaSession"in e))return;let t=e.mediaSession;try{t.metadata=null,t.playbackState="none";for(let i of["play","pause","stop","previoustrack","nexttrack","seekto","seekbackward","seekforward"])try{t.setActionHandler(i,null)}catch{}}catch{}}},Wi=class{#t=null;#a=!1;async sync(e){if(!e){await this.release();return}if(this.#t||this.#a)return;let t=typeof navigator<"u"?navigator:void 0;if(t?.wakeLock&&!(typeof document<"u"&&document.visibilityState!=="visible")){this.#a=!0;try{this.#t=await t.wakeLock.request("screen")}catch{}finally{this.#a=!1}}}async release(){let e=this.#t;if(this.#t=null,e)try{await e.release()}catch{}}},O=new qi,ji=class{#t=null;#a;#i;#v;#S;#h=null;#y=0;#n=!1;#w=!1;#o=!1;#b=!1;#C=!1;#l=!1;#p;#c;#m=()=>{Promise.resolve().then(()=>(li(),At)).then(({bindCast:e,whenCastReady:t})=>{this.#l||this.#p||!this.#o||(this.#c?.(),this.#c=t(()=>{this.#l||this.#p||(this.#p=e(()=>this.#S,this.#i,this.#a,(i,a,s)=>{this.#C=i,a?this.#x({castState:"connected",remoteTargetKind:"chromecast",remoteDeviceName:s||"Chromecast"}):this.#r.remoteTargetKind==="chromecast"&&this.#f(),this.#L()}))}))}).catch(()=>{})};#r={airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none"};#k=e=>{let t=e.availability==="available";this.#x({airplayAvailable:t})};#u=()=>{let e=!!this.#t?.webkitCurrentPlaybackTargetIsWireless;if(e&&!this.#w){this.#a.onBlockedRemote?.();return}this.#a.onAirPlayWirelessChange(e),this.#x({castState:e?"connected":this.#r.airplayAvailable||this.#r.remoteAvailable?"available":"unavailable",remoteTargetKind:e?"airplay":"none",remoteDeviceName:e?"AirPlay":void 0})};#P=()=>{if(!this.#o)return this.#a.onBlockedRemote?.();this.#x({castState:"connecting",remoteTargetKind:"remote-playback"})};#d=()=>{if(!this.#o)return this.#a.onBlockedRemote?.();this.#x({castState:"connected",remoteTargetKind:"remote-playback",remoteDeviceName:"TV"})};#f=()=>{this.#x({castState:this.#r.remoteAvailable?"available":"unavailable",remoteTargetKind:"none",remoteDeviceName:void 0})};constructor(e,t={}){this.#a=e,this.#v=!!t.nativeOnly,this.#i=!!t.allowLocalDev,this.#S=t.castReceiverAppId}setReceiverAppId(e){this.#S=e}getSnapshot(){return this.#r}bindMedia(e){if(this.#$(),this.#l)return;let t=e;this.#t=t,this.#n=typeof window<"u"&&("WebKitPlaybackTargetAvailabilityEvent"in window||typeof t.webkitShowPlaybackTargetPicker=="function"),this.setPermissions(!1,!1),this.#n&&(t.addEventListener("webkitplaybacktargetavailabilitychanged",this.#k),t.addEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#u),typeof t.webkitShowPlaybackTargetPicker=="function"&&this.#x({airplayAvailable:!0})),!this.#n&&t.remote&&(t.remote.addEventListener("connecting",this.#P),t.remote.addEventListener("connect",this.#d),t.remote.addEventListener("disconnect",this.#f))}setPermissions(e,t){let i=this.#t,a=this.#o!==t;if(this.#w=e,this.#o=t,!i)return!0;a&&(this.#c?.(),t&&!this.#v&&!this.#n&&typeof window<"u"&&this.#m());let s=this.#n?e:t;if(s?i.removeAttribute("disableremoteplayback"):i.setAttribute("disableremoteplayback",""),"disableRemotePlayback"in i&&(i.disableRemotePlayback=!s),i.setAttribute("x-webkit-airplay",e?"allow":"deny"),a&&!this.#n&&i.remote){let r=++this.#y;if(!t)this.#h!==null&&i.remote.cancelWatchAvailability(this.#h).catch(()=>{}),this.#h=null,this.#b=!1,this.#L();else try{i.remote.watchAvailability(n=>{this.#l||i!==this.#t||r!==this.#y||(this.#b=!!n,this.#L())}).then(n=>{if(this.#l||i!==this.#t||r!==this.#y){i.remote?.cancelWatchAvailability(n).catch(()=>{});return}this.#h=n}).catch(()=>{})}catch{}}return(e||!i.webkitCurrentPlaybackTargetIsWireless)&&(s||i.remote?.state!=="connected"&&i.remote?.state!=="connecting")}#L(){let e=this.#b||this.#C,t=this.#r.castState==="connected"||this.#r.castState==="connecting";this.#x({remoteAvailable:e,castState:t?this.#r.castState:e?"available":"unavailable"})}promptAirPlay(){if(this.#w)try{this.#t?.webkitShowPlaybackTargetPicker?.()}catch{}}async promptRemotePlayback(e){if(this.#o){if(e&&this.#p&&this.#C){try{await this.#p.load(e)&&this.#t?.pause()}catch{}return}if(this.#t?.remote&&!this.#n)try{await this.#t.remote.prompt()}catch{}}}stopCasting(){this.#p?.stop()}isCafConnected(){return this.#p?.connected()??!1}toggleCafPlayPause(){this.isCafConnected()&&this.#p?.toggle()}seekCaf(e){this.isCafConnected()&&this.#p?.seek(e)}#x(e){let t={...this.#r,...e};t.airplayAvailable===this.#r.airplayAvailable&&t.remoteAvailable===this.#r.remoteAvailable&&t.castState===this.#r.castState&&t.remoteTargetKind===this.#r.remoteTargetKind&&t.remoteDeviceName===this.#r.remoteDeviceName||(this.#r=t,this.#a.onStateChange(t))}#$(){let e=this.#t;e&&(this.#y++,e.removeEventListener("webkitplaybacktargetavailabilitychanged",this.#k),e.removeEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#u),e.remote&&(e.remote.removeEventListener("connecting",this.#P),e.remote.removeEventListener("connect",this.#d),e.remote.removeEventListener("disconnect",this.#f),this.#h!==null&&e.remote.cancelWatchAvailability(this.#h).catch(()=>{})),this.#h=null,this.#t=null)}dispose(){this.#l=!0,this.#c?.(),this.#p?.dispose(),this.#$()}},Ki=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function le(e,t=160){return typeof e!="string"?"":e.replace(Ki,"").trim().slice(0,t)}var Gi=class{#t=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let i=navigator.modelContext;if(!i||typeof i.registerTool!="function")return;let a=s=>{i.registerTool(s),this.#t.push(s.name)};a({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{isPlaying:s.isPlaying,currentTimeSec:s.currentTimeSec,durationSec:s.durationSec,muted:s.muted,captionsEnabled:s.captionsEnabled,isLive:s.isLive}}}),a({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:le(s.title,160),channelSlug:le(s.channelSlug,64),c2paVerificationState:s.c2paVerificationState}}}),a({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:s.creators.slice(0,16).map(r=>({name:le(r.name,80),role:le(r.role,40)})),splits:s.splits.slice(0,24).map(r=>({name:le(r.name,80),role:le(r.role,40),shareBps:r.shareBps}))}}}),e==="transport"&&a({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:s,value:r})=>(s==="play"?t.play():s==="pause"?t.pause():s==="seek"&&typeof r=="number"?t.seek(r):s==="setMuted"&&typeof r=="boolean"?t.setMuted(r):s==="setCaptions"&&typeof r=="boolean"&&t.setCaptions(r),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.#t=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.#t)try{e.unregisterTool(t)}catch{}this.#t=[]}},Yi=/^z?[1-9A-HJ-NP-Za-km-z]{44,48}$/,ut=/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;function ht(e){if(!e||/[\u0000-\u0020\u007f\s]/.test(e))return null;let t=e.split(":");if(t.length<5||t[0]!=="did"||t[1]!=="webvh")return null;let i,a,s;if(t.length>=6&&Yi.test(t[2]??"")&&(t[3]?.includes(".")??!1)&&ut.test((t[3]??"").toLowerCase()))i=t[3].toLowerCase(),a=(t[4]??"").toLowerCase(),s=t.slice(5);else if((t[2]?.includes(".")??!1)&&ut.test((t[2]??"").toLowerCase()))i=t[2].toLowerCase(),a=(t[3]??"").toLowerCase(),s=t.slice(4);else return null;if(a==="split-sheet"&&(a="splitsheet"),!a||s.length===0||s.some(n=>n.length===0))return null;let r=a==="showrunner"&&s.length===3&&s[1].toLowerCase()==="site";return s.length!==1&&!r?null:(r&&(s=[s[0],"site",s[2]]),{envBucket:i==="prod.ocmeregistry.com"||i==="did.ocmeregistry.com"?"prod":i==="dev.ocmeregistry.com"?"dev":i==="local-did.ocmeregistry.com"?"local":`host:${i}`,kind:a,canonicalId:s.join(":")})}function Zi(e,t){let i=e.trim();if(!i||!t||t.length===0)return!1;let a=ht(i);for(let s of t){let r=typeof s=="string"?s.trim():"";if(r){if(r===i)return!0;if(a){let n=ht(r);if(n&&n.kind===a.kind&&n.envBucket===a.envBucket&&n.canonicalId===a.canonicalId)return!0}}}return!1}var ve="0.4.2",Ji=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;#t=null;engine=null;#a=new Set;#i;#v;#S;#h=new Gi;#y=new Wi;#n;#w;#o;#b;#C=null;#l=null;#p=null;#c=0;#m=!1;#r=0;#k=0;#u=0;#P=0;#d=!1;#f=!1;#L=!1;#x;#$=1;#g=null;#T;#A;#E={};#_=()=>this.engine?.handleOnline();#M=()=>this.setPipState(!0);#I=()=>this.setPipState(!1);#F(e){return e.webkitPresentationMode==="picture-in-picture"||typeof document<"u"&&document.pictureInPictureElement===e}#O=()=>{this.#t&&this.setPipState(this.#F(this.#t))};#z=()=>{if(typeof document<"u"){let e=document.visibilityState==="visible";this.engine?.handleVisibilityChange(e),!e&&this.#e.mode==="hero-ambient"&&this.#e.muted&&this.#e.isPlaying&&this.#t?.pause(),this.#D()}};#e;constructor(e={}){this.#o=!!e.allowLocalDev,this.#b=e.workerPath,this.#i=new Di(null,this.#o),this.#v=new Bi(e.adTelemetryEndpoint??null,this.#o),this.#S=e.onSponsorCueChange;let t=me[e.skinId??"ocme-liquid-glass"]??me["ocme-liquid-glass"];this.#n=new ji({onStateChange:a=>{this.#s({airplayAvailable:a.airplayAvailable,remoteAvailable:a.remoteAvailable,castState:a.castState,remoteTargetKind:a.remoteTargetKind,remoteDeviceName:a.remoteDeviceName})},onAirPlayWirelessChange:a=>{this.engine?.setAirPlaying(a)},onBlockedRemote:()=>this.#W(),onCafRemoteControl:a=>{a.connected?(this.#s({...typeof a.isPaused=="boolean"?{isPlaying:!a.isPaused}:{},...typeof a.currentTimeSec=="number"?{currentTimeSec:a.currentTimeSec}:{}}),O.updatePosition(this.instanceId,!0)):this.#s({isPlaying:!1})}},{allowLocalDev:this.#o,nativeOnly:e.nativeOnly});let i=e.mode??"cinema";this.#e={ready:!1,mode:i,collapsed:i==="mini-dock"?e.collapsed??!0:!1,locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:i==="hero-ambient"||i==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:i==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none",isFullscreen:!1,pipSupported:!1,isInPip:!1,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(be),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null,activeSponsorCue:null,sponsorCues:[]}}getState(){return this.#e}get activeSponsorCue(){return this.#e.activeSponsorCue}getAdTelemetryEndpoint(){return this.#v.endpoint}setAdTelemetryEndpoint(e){this.#v.setEndpoint(e)}isUserPaused(){return this.engine?this.engine.isUserPaused():this.#f}getLabels(){return Pi[this.#e.locale]}subscribe(e){return this.#a.add(e),e(this.#e),()=>this.#a.delete(e)}#s(e){this.#e={...this.#e,...e};for(let t of this.#a)t(this.#e)}#Q(e){if(typeof document>"u"||typeof window>"u"||!(typeof HTMLVideoElement<"u"?e instanceof HTMLVideoElement:e.tagName?.toUpperCase()==="VIDEO"))return!1;let t=e;if(t.disablePictureInPicture)return!1;let i=!!(window.top===window&&window.documentPictureInPicture?.requestWindow),a=!!(document.pictureInPictureEnabled&&typeof t.requestPictureInPicture=="function"),s=!!(typeof t.webkitSupportsPresentationMode=="function"&&t.webkitSupportsPresentationMode("picture-in-picture"));return i||a||s}#U=()=>{let e=this.#q().some(t=>t.mode==="showing");e!==this.#e.captionsEnabled&&this.#s({captionsEnabled:e})};#q(){return Array.from(this.#t?.textTracks??[]).filter(e=>e.kind==="captions"||e.kind==="subtitles")}attachMedia(e){this.#t&&this.#t!==e&&(this.#t.textTracks?.removeEventListener?.("change",this.#U),this.#t.removeEventListener("enterpictureinpicture",this.#M),this.#t.removeEventListener("leavepictureinpicture",this.#I),this.#t.removeEventListener("webkitpresentationmodechanged",this.#O)),this.#t=e,e.textTracks?.addEventListener?.("change",this.#U),this.engine?.dispose(),this.engine=new Ui(e,{prepareOutput:()=>this.#j(),onPlaying:()=>{if(this.#f=!1,this.#s({isPlaying:!0,isBuffering:!1,error:null}),this.#D(),e.muted||O.claimActive(this.instanceId),O.updateMetadata(this.instanceId),this.#X(),!this.#m){this.#m=!0;let a=this.#c>0?Math.max(0,Date.now()-this.#c):void 0;this.#N("startup",{startupMs:a})}this.#ie()},onPaused:()=>{this.#n.isCafConnected()||(this.#f=this.engine?.isUserPaused()??!0,this.#s({isPlaying:!1,isBuffering:!1}),this.#V(),this.#D(),O.updateMetadata(this.instanceId))},onBuffering:a=>{this.#s({isBuffering:a}),a&&this.#m&&this.#r===0?(this.#r=Date.now(),this.#k+=1,this.#N("rebuffer",{rebufferCount:this.#k})):a||this.#X()},onTimeUpdate:(a,s)=>{this.#n.isCafConnected()||(this.#s({currentTimeSec:a,durationSec:s}),O.updatePosition(this.instanceId))},onLevels:(a,s)=>this.#s({levels:a,currentLevel:s}),onAutoplayBlocked:()=>this.#s({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.#s({isBuffering:!0}),onError:(a,s,r)=>{this.#s({error:{code:a,message:s,fatal:r},isBuffering:!1}),this.#D(),this.#N("error",{errorCategory:a.includes("SSRF")?"ssrf":a.includes("AUTH")?"auth":"media",includeBitrate:!1})},onStatsUpdate:a=>{let s=Ai(a.playingDateMs);this.#s({stats:a,liveLagSec:s}),this.#R(a.playingDateMs)},onSponsorDateRanges:a=>{this.#R(this.#e.stats.playingDateMs,a)}}),e.addEventListener("enterpictureinpicture",this.#M),e.addEventListener("leavepictureinpicture",this.#I),e.addEventListener("webkitpresentationmodechanged",this.#O);let t=this.#Q(e),i=this.#F(e);this.#n.bindMedia(e),O.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",artist:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#g?.channelName||"OCME Network",album:this.#g?this.#g.channelCode?`${this.#g.channelCode} \xB7 ${this.#g.channelName}`:this.#g.channelName:this.#e.activeChannel?.name||"OCME Broadcast Network",artworkUrl:this.#e.manifest?.posterUrl,artwork:this.#e.manifest?.artwork,isLive:this.#e.isLive,isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,playbackRate:this.#t?.playbackRate||1,onPlay:()=>this.play(),onPause:()=>this.pause(),onStop:()=>{this.pause(),!this.#e.isLive&&this.#e.seekable&&this.seek(0)},onPrev:this.#T??(this.#e.channels.length>1?()=>void this.prevChannel():void 0),onNext:this.#A??(this.#e.channels.length>1?()=>void this.nextChannel():void 0),onSeekTo:a=>this.seek(Math.max(0,a)),onSeekBy:a=>this.seek(Math.max(0,this.#e.currentTimeSec+a))})}),typeof window<"u"&&(window.addEventListener("online",this.#_),document.addEventListener("visibilitychange",this.#z)),this.#s({ready:!0,pipSupported:t,isInPip:i}),this.#g?this.loadDirectStream(this.#g):this.#e.manifest&&this.loadManifest(this.#e.manifest)}setMode(e){this.#s({mode:e,...e!=="mini-dock"?{collapsed:!1}:{},aspectMode:e==="hero-ambient"?"cover":"contain"}),this.#D()}setCollapsed(e){if(this.#e.collapsed!==e&&(this.#s({collapsed:e}),!e))if(this.#e.channels.length>0&&!this.#e.manifest){let t=this.#e.channels.find(te)??this.#e.channels[0],i=this.#w||t.slug||t.channelNumber;this.tuneChannel(i)}else this.#e.manifest&&!this.#e.isPlaying&&this.play()}setFullscreenState(e){this.#e.isFullscreen!==e&&this.#s({isFullscreen:e})}setPipState(e){this.#e.isInPip!==e&&this.#s({isInPip:e})}async togglePictureInPicture(){if(typeof document>"u"||!this.#t||this.#e.manifest?.publicMode?.allowPip===!1)return!1;let e=this.#t;try{if(document.pictureInPictureElement)return await document.exitPictureInPicture(),this.#s({isInPip:!1}),!1;if(typeof e.requestPictureInPicture=="function"&&document.pictureInPictureEnabled!==!1)return await e.requestPictureInPicture(),this.#s({isInPip:!0}),!0;if(typeof e.webkitSupportsPresentationMode=="function"&&typeof e.webkitSetPresentationMode=="function"&&e.webkitSupportsPresentationMode("picture-in-picture")){let t=e.webkitPresentationMode!=="picture-in-picture";return e.webkitSetPresentationMode(t?"picture-in-picture":"inline"),this.#s({isInPip:t}),t}}catch{}return this.#e.isInPip}promptAirPlay(){!this.#e.error&&!this.#e.config.killSwitch.global&&this.#e.config.features.airplay&&this.#e.manifest?.authStrategy==="public"&&this.#n.promptAirPlay()}async promptRemotePlayback(){if(this.#n.isCafConnected()){let t=this.#e.currentTimeSec;this.#n.stopCasting(),this.#e.seekable&&this.seek(t),this.play();return}if(!this.#e.config.features.cast||this.#e.manifest?.authStrategy!=="public"||this.#e.config.killSwitch.global||this.#e.error)return;let e=this.#e.manifest?.sources[0];await this.#n.promptRemotePlayback(e?{url:e.url,type:e.type,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",subtitle:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#e.manifest?.subtitle,artworkUrl:this.#e.manifest?.posterUrl,isLive:this.#e.isLive,currentTimeSec:this.#e.currentTimeSec}:void 0)}#D(){let e=(typeof document>"u"||document.visibilityState==="visible")&&this.#e.isPlaying&&!this.#e.muted&&this.#e.mode!=="audio-card"&&this.#e.mode!=="hero-ambient";this.#y.sync(e)}setLocale(e){this.#s({locale:e})}#H(e,t,i=null){let a=this.#e.config.killSwitch,s=t&&Zi(t,a.disabledWorks),r=[e,i?.id,i?.publicOrigin].some(n=>n&&a.disabledChannels?.includes(n));return!a.global&&!s&&!r?!1:(++this.#u,this.#l&&clearInterval(this.#l),this.#V(),this.#B({activeChannel:i,error:{code:s?"ERR_WORK_DISABLED":"ERR_CHANNEL_DISABLED",message:a.reason||(s?"Work unavailable":"Channel temporarily unavailable"),fatal:!0}}),!0)}#W(){this.#B({error:{code:"ERR_REMOTE_OUTPUT_RESTRICTED",message:"Disconnect the wireless display before playing this media.",fatal:!0}})}#j(){let{manifest:e,config:t,error:i}=this.#e,a=e?.authStrategy==="public"&&!i?.fatal&&!t.killSwitch.global&&(e.status==="live"||e.status==="vod"),s=this.#n.setPermissions(a&&t.features.airplay,a&&t.features.cast);return!s&&!i?.fatal&&this.#W(),s}setConfig(e){this.#d=!0,this.#K(e)}#K(e){let t=vt(e,{allowLocalDev:this.#o});this.#i.setEndpoint(t.telemetryEndpoint),this.#n.setReceiverAppId(t.castReceiverAppId),t.features.cast||this.#n.stopCasting(),this.#s({config:t}),this.syncWebMcp(t.features.webmcp);let{manifest:i,activeChannel:a,error:s,collapsed:r}=this.#e;!i&&!a||this.#H(a?.slug??i?.slug,i?.provenance.contentDid,a)||(s?.code.endsWith("_DISABLED")&&this.engine&&i?.authStrategy==="public"?(this.#L=r||this.#f,this.retry(),this.#L&&this.pause(),this.#L=!1):this.#j())}setSkin(e){let t=null;typeof e=="string"?t=me[e]??me["ocme-liquid-glass"]:t=_t(e,{allowLocalDev:this.#o,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.#e.activeChannel?.branding.accentColor&&(t=rt(t,this.#e.activeChannel.branding.accentColor)),this.#s({skin:t}))}setChannels(e){this.#s({channels:e})}async loadBootstrap(e,t){let i=this.#u,a=++this.#P,s=()=>a!==this.#P||i!==this.#u,r=await Li(e,{allowLocalDev:this.#o}).catch(n=>{if(!s())throw n});if(!r||s())return this.#e.channels;if(this.#w=t,this.#d||this.#K(r.config),this.setChannels(r.channels),this.#E=r.tvGuideBySlug,this.#e.mode==="mini-dock"&&this.#e.collapsed){let n=(t?r.channels.find(o=>o.slug===t||String(o.channelNumber)===t):void 0)??r.channels.find(te)??r.channels[0]??null;return n&&this.#s({activeChannel:n}),r.channels}if(i===this.#u){if(t)await this.tuneChannel(t);else if(!this.#e.activeChannel&&r.channels.length>0){let n=r.channels.find(te)??r.channels[0];await this.tuneChannel(n.slug??n.channelNumber)}}return r.channels}#R(e,t=this.#e.sponsorCues){let i=this.#e.activeSponsorCue,a=Oi(t,e);a&&e!==null&&this.#v.trackPlayback(a,e);let s=i?.id!==a?.id||i?.startDateMs!==a?.startDateMs||i?.endDateMs!==a?.endDateMs;(s||t!==this.#e.sponsorCues)&&this.#s({activeSponsorCue:a,sponsorCues:t}),s&&this.#S?.(a,t)}#B(e={}){this.#n.stopCasting(),this.#n.setPermissions(!1,!1),this.engine?.teardownPlayback(),this.#R(null,[]),this.#s({isPlaying:!1,isBuffering:!1,...e}),this.#D(),O.updateMetadata(this.instanceId)}async tuneChannel(e){this.#g=null,this.#T=void 0,this.#A=void 0,this.#f=!1;let t=this.#e.channels.find(o=>typeof e=="number"?o.channelNumber===e:o.slug!==null&&o.slug===e||String(o.channelNumber)===e);if(!t){this.#s({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}let i=t.slug?this.#E[t.slug]:void 0,a=nt(t,i),s=this.#e.skin.id==="channel-brand"?rt(me["channel-brand"],t.branding.accentColor):this.#e.skin;this.#te({displayNumber:t.displayNumber,title:t.name,subtitle:i?.nowPlaying?.title||t.tagline,isLive:te(t)});let r=!!(this.#e.activeChannel&&this.#e.activeChannel.id!==t.id);this.#c=Date.now(),this.#m=!1,this.#r=0,this.#k=0,r&&this.#i.report({event:"zap",surfaceMode:this.#e.mode,targetType:"channel",targetId:t.slug||String(t.channelNumber)||"unknown",playerVersion:ve}),this.#s({activeChannel:t,collapsed:this.#L&&this.#e.collapsed,peekingChannel:null,peekingManifest:null,skin:s,error:null});let n=++this.#u;await this.loadManifest(a,{fromChannel:t,preAllocatedGen:n}),n===this.#u&&this.#e.activeChannel?.id===t.id&&(this.#Z(t,n),this.#ee(t,n))}#G(e){let t=r=>r&&oe(r,this.#o)?C(r,{allowLocalDev:this.#o})??void 0:void 0,i=t(e.posterUrl),a=t(e.artworkUrl),s=e.artwork?.map(r=>{let n=t(r.src);return n?{src:n,...r.sizes?{sizes:r.sizes}:{},...r.type?{type:r.type}:{}}:null}).filter(r=>r!==null).slice(0,12);return{safePoster:i,safeArtworkUrl:a,safeArtwork:s}}#Y(e,t){return e||(this.#x=void 0),e&&this.#e.autoplayBlocked?!0:this.#x??t??(this.#e.muted||this.#e.config.autoplayPolicy==="muted-autoplay"||this.#e.mode==="hero-ambient")}async loadDirectStream(e){this.#u++,this.#l&&(clearInterval(this.#l),this.#l=null),this.#f=!1,this.#g={...e},this.#T=e.onPrevChannel,this.#A=e.onNextChannel;let t=C(e.hlsUrl,{allowLocalDev:this.#o});if(!t){this.#B({activeChannel:null,error:{code:"ERR_SSRF_BLOCKED",message:"Blocked unsafe stream URL",fatal:!0}});return}let i=e.isLive??!0,{safePoster:a,safeArtworkUrl:s,safeArtwork:r}=this.#G(e),n={schemaVersion:1,kind:i?"live-channel":"vod-wheel",authStrategy:"public",status:i?"live":"vod",slug:e.channelId,title:e.programTitle||e.channelName,subtitle:e.channelCode||e.channelName,sources:[{url:t,type:"hls",label:i?"Live HLS":"HLS"}],posterUrl:s??a,artwork:r&&r.length>0?r:void 0,provenance:{c2paVerificationState:"none",creators:[],splitState:"dynamic",splits:[]},epg:{nowPlaying:{title:e.programTitle||e.channelName,creatorName:e.creatorName||e.channelName},upcoming:[]}};if(this.#H(e.channelId)){this.#s({manifest:n});return}let o=e.autoplay!==!1&&this.#e.config.autoplayPolicy!=="user-gesture",c=this.#Y(i,e.muted);this.#R(null,[]),this.#s({activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:n,isLive:i,seekable:!i,muted:c,error:null,levels:[]}),O.updateMetadata(this.instanceId),this.engine&&(this.#n.stopCasting(),await this.engine.load({url:t,type:"hls",isLive:i,autoplay:o&&!this.#L,muted:c,workerPath:this.#b,allowLocalDev:this.#o,hlsOverrides:this.#e.config.hlsOverrides}))}updateMetadata(e){if(e.onPrevChannel!==void 0&&(this.#T=e.onPrevChannel),e.onNextChannel!==void 0&&(this.#A=e.onNextChannel),this.#g){let i={...this.#g};for(let a of["channelName","channelCode","programTitle","creatorName","posterUrl","artworkUrl","artwork","isLive"])e[a]!==void 0&&(i[a]=e[a]);this.#g=i}let t=this.#e.manifest;if(t){let{safePoster:i,safeArtworkUrl:a,safeArtwork:s}=this.#G(e),r=e.programTitle??t.epg?.nowPlaying?.title??t.title,n=e.creatorName!==void 0?e.creatorName:t.epg?.nowPlaying?.creatorName;this.#s({...e.isLive!==void 0?{isLive:e.isLive,seekable:!e.isLive}:{},manifest:{...t,...e.programTitle!==void 0?{title:e.programTitle}:{},...e.channelCode!==void 0?{subtitle:e.channelCode}:{},...a||i?{posterUrl:a??i}:{},...s?{artwork:s}:{},epg:{nowPlaying:{...t.epg?.nowPlaying??{title:r},...e.programTitle!==void 0?{title:e.programTitle}:{},...n!==void 0?{creatorName:n}:{}},upcoming:t.epg?.upcoming??[]}}})}O.updateMetadata(this.instanceId)}async loadManifest(e,t){t?.preAllocatedGen===void 0&&this.#u++,this.#f=!1,t?.fromChannel||(this.#g=null,this.#T=void 0,this.#A=void 0),!t?.fromChannel&&this.#l&&(clearInterval(this.#l),this.#l=null);let i=ii(e,{allowLocalDev:this.#o});if(!i){this.#B({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(this.#H(t?.fromChannel?.slug??i.slug,i.provenance.contentDid,t?.fromChannel)){this.#s({manifest:i});return}if(i.authStrategy==="omarchy-sentinel-session"){this.#B({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:i.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let a=i.sources[0],s=i.kind==="live-channel",r=!s&&i.status==="vod",n=this.#e.config.autoplayPolicy!=="user-gesture",o=this.#Y(s);if(this.#R(null,[]),this.#s({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:s,seekable:r,muted:o,error:null,levels:[]}),i.status==="coming_soon"||i.status==="offline"||i.status==="preparing"||!a){this.#B();return}this.engine&&(this.#n.stopCasting(),await this.engine.load({url:a.url,type:a.type,mimeType:a.mimeType,isLive:s,autoplay:n&&!this.#L,muted:o,workerPath:this.#b,allowLocalDev:this.#o,hlsOverrides:this.#e.config.hlsOverrides}))}async peekChannel(e){if(!e){this.#s({peekingChannel:null,peekingManifest:null});return}let t=this.#e.channels.find(s=>s.slug!==null&&s.slug===e);if(!t)return;let i=nt(t,t.slug?this.#E[t.slug]:void 0);this.#s({peekingChannel:t,peekingManifest:i});let a=await lt(t,{allowLocalDev:this.#o}).catch(()=>null);a&&this.#e.peekingChannel?.slug===e&&this.#s({peekingManifest:{...i,provenance:a.provenance??i.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}})}async#Z(e,t){let i=t??this.#u,a=await lt(e,{allowLocalDev:this.#o}).catch(()=>null);!a||i!==this.#u||this.#e.activeChannel?.id!==e.id||!this.#e.manifest||(this.#s({manifest:{...this.#e.manifest,provenance:a.provenance??this.#e.manifest.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}}),O.updateMetadata(this.instanceId))}#ee(e,t){this.#l&&clearInterval(this.#l),this.#l=setInterval(()=>{if(t!==this.#u||this.#e.activeChannel?.id!==e.id){this.#l&&(clearInterval(this.#l),this.#l=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.#Z(e,t)},15e3)}#te(e){this.#C&&clearTimeout(this.#C),this.#s({zapBanner:e}),this.#C=setTimeout(()=>{this.#s({zapBanner:null})},2200)}async retry(){this.#f=!1,this.engine?.setUserPaused(!1),this.#s({error:null}),this.#g?await this.loadDirectStream(this.#g):this.#e.activeChannel?await this.tuneChannel(this.#e.activeChannel.slug??this.#e.activeChannel.channelNumber):this.#e.manifest&&await this.loadManifest(this.#e.manifest)}play(){if(this.#e.config.killSwitch.global||this.#e.error?.code.endsWith("_DISABLED"))return;if(this.#f=!1,this.#n.isCafConnected()){this.#e.isPlaying||this.#n.toggleCafPlayPause();return}if(!this.#t)return;this.engine?.prepareResume(),this.#t.muted||O.claimActive(this.instanceId);let e=this.#u;this.#t.play().catch(t=>{e!==this.#u||Ne(t)||t?.name==="NotAllowedError"&&(this.#t&&(this.#t.muted=!0),this.#s({autoplayBlocked:!0,muted:!0}))}),this.#D()}pause(){if(this.#f=!0,this.engine?.setUserPaused(!0),this.#n.isCafConnected()){this.#e.isPlaying&&this.#n.toggleCafPlayPause(),this.#s({isPlaying:!1}),O.updateMetadata(this.instanceId);return}this.#t?.pause(),this.#s({isPlaying:!1}),this.#D(),O.updateMetadata(this.instanceId)}togglePlay(){if(this.#n.isCafConnected()){this.#n.toggleCafPlayPause();return}this.#t?.paused?this.play():this.pause()}setMuted(e){if(this.#n.isCafConnected())return;let t=!e&&this.#e.volume===0?this.#$:this.#e.volume;this.#J(e,t)}toggleMute(){this.setMuted(!this.#e.muted)}setVolume(e){if(this.#n.isCafConnected()||!Number.isFinite(e))return;let t=Math.max(0,Math.min(1,e));this.#J(t===0,t)}#J(e,t){this.#e.isLive&&(this.#x=e),t>0&&(this.#$=t),this.#t&&(this.#t.volume!==t&&(this.#t.volume=t),this.#t.muted=e),this.#s({volume:t,muted:e,autoplayBlocked:e&&this.#e.autoplayBlocked}),this.#D(),!e&&this.#e.isPlaying&&O.claimActive(this.instanceId)}seek(e){if(!this.#e.seekable)return;let t=Math.max(0,Math.min(this.#e.durationSec||e,e));if(this.#n.isCafConnected()){this.#n.seekCaf(t);return}this.#t&&(this.#t.currentTime=t,this.#s({currentTimeSec:t}),O.updatePosition(this.instanceId,!0))}seekBy(e){this.#e.seekable&&this.seek(this.#e.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.#s({currentLevel:e})}toggleAspectMode(){this.#s({aspectMode:this.#e.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){let t=this.#q(),i=t.find(a=>a.mode==="showing")??t.find(a=>a.language===this.#e.locale)??t[0];for(let a of t)a.mode=e&&a===i?"showing":"disabled";this.#U()}setShortcutsEnabled(e){this.#s({shortcutsEnabled:e})}async nextChannel(){if(!this.#e.config.features.channelSwitcher||this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e+1)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}async prevChannel(){if(!this.#e.config.features.channelSwitcher||this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e-1+this.#e.channels.length)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}syncWebMcp(e){this.#h.sync(e,{getStateSnapshot:()=>({isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,muted:this.#e.muted,captionsEnabled:this.#e.captionsEnabled,isLive:this.#e.isLive,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",channelSlug:this.#e.activeChannel?.slug??void 0,c2paVerificationState:this.#e.manifest?.provenance.c2paVerificationState??"none",creators:this.#e.manifest?.provenance.creators??[],splits:this.#e.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}#X(){if(this.#r>0&&this.#m){let e=Math.max(0,Date.now()-this.#r);this.#r=0,e>=8e3&&this.#N("stall",{stalledMs:e,rebufferCount:this.#k})}}#N(e,t={}){let i=this.#e.manifest;if(!i)return;let a=t.includeBitrate===!1?void 0:this.#e.stats.bitrateKbps,s=typeof a=="number"&&Number.isFinite(a)&&a>0?Math.round(a):void 0;this.#i.report({event:e,surfaceMode:this.#e.mode,targetType:i.kind==="live-channel"?"channel":"work",targetId:i.slug||i.provenance.contentDid||"unknown",playerVersion:ve,...t.startupMs!==void 0?{startupMs:Math.round(t.startupMs)}:{},...t.rebufferCount!==void 0?{rebufferCount:t.rebufferCount}:{},...t.stalledMs!==void 0?{stalledMs:Math.round(t.stalledMs)}:{},...t.errorCategory?{errorCategory:t.errorCategory}:{},...s!==void 0?{bitrateKbps:s}:{}})}#ie(){this.#p||(this.#p=setInterval(()=>{this.#e.isPlaying&&!this.#e.isBuffering&&this.#N("heartbeat")},3e4))}#V(){this.#p&&(clearInterval(this.#p),this.#p=null)}dispose(){++this.#u,this.#C&&clearTimeout(this.#C),this.#l&&clearInterval(this.#l),this.#V(),this.#t&&(this.#t.textTracks?.removeEventListener?.("change",this.#U),this.#t.removeEventListener("enterpictureinpicture",this.#M),this.#t.removeEventListener("leavepictureinpicture",this.#I),this.#t.removeEventListener("webkitpresentationmodechanged",this.#O)),typeof window<"u"&&(window.removeEventListener("online",this.#_),document.removeEventListener("visibilitychange",this.#z)),this.#y.release(),this.#n.dispose(),this.#h.unregisterAll(),O.unregister(this.instanceId),this.engine?.dispose(),this.engine=null,this.#a.clear()}};function Xi(e){if(!e||typeof Element>"u")return!1;let t=e,i=t.tagName?.toUpperCase();return!!(i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||t.isContentEditable)}function Qi(e,t,i){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return i.escape(),!0;if(Xi(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),i.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let a=e.key.toLowerCase();return a===" "||a==="k"?(e.preventDefault(),i.togglePlay(),!0):a==="m"?(e.preventDefault(),i.toggleMute(),!0):a==="f"?(e.preventDefault(),i.toggleFullscreen(),!0):a==="c"?(e.preventDefault(),i.toggleCaptions(),!0):a==="i"&&i.toggleStats?(e.preventDefault(),i.toggleStats(),!0):a==="g"?(e.preventDefault(),i.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),i.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),i.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),i.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),i.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),i.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),i.prevChannel(),!0):/^[1-9]$/.test(a)?(e.preventDefault(),i.dialChannel(Number(a)),!0):!1}function pt(e){let t=e.trim().split(":");if(t.length===2){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0");return i*60+a}if(t.length===3){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0"),s=parseFloat(t[2]??"0");return i*3600+a*60+s}return 0}function ea(e,t){let i=[],a=e.replace(/\r/g,"").split(`
`),s=0;for(;s<a.length;){let r=(a[s]??"").trim();if(r.includes("-->")){let[n,o]=r.split("-->"),c=pt(n??""),u=pt(o??""),l=(a[s+1]??"").trim(),[d,h]=l.split("#xywh=");if(d&&h){let p=h.split(",").map(m=>parseInt(m,10));if(p.length===4&&p.every(m=>Number.isFinite(m)&&m>=0)){let m=d;try{m=new URL(d,t).toString()}catch{}i.push({startSec:c,endSec:u,imageUrl:m,x:p[0],y:p[1],w:p[2],h:p[3]})}}s+=2;continue}s++}return i}function ta(e,t){for(let i of e)if(t>=i.startSec&&t<i.endSec)return i;return e[e.length-1]??null}function ia(e,t,i,a=8){let s=Math.max(0,Math.min(1,e))*t,r=i/2,n=a,o=Math.max(a,t-i-a);return Math.max(n,Math.min(o,s-r))}Z();var aa="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";function mt(e){let t=e.manifest;return e.config.features.cast&&!e.config.killSwitch.global&&!e.error&&t?.authStrategy==="public"&&(t.status==="live"||t.status==="vod")&&!!t.sources[0]&&!/[?#]/.test(t.sources[0].url)&&!e.airplayAvailable&&window.isSecureContext&&/Chrome\//.test(navigator.userAgent)&&window.top===window&&!!document.head.querySelector('meta[name="ocme-cast-sender"][content="on-request"]')}function sa(e,t){let i=window;e.disabled=!0,e.textContent=t?"Buscando dispositivos\u2026":"Looking for TVs\u2026";let a,s=()=>{i.cast?.framework||a?.remove(),e.isConnected&&(i.cast?.framework?e.textContent=t?"Sin dispositivos Cast":"No Cast devices found":(e.disabled=!1,e.textContent=t?"Reintentar Google Cast":"Retry Google Cast"))},r=setTimeout(s,8e3);i.cast?.framework||document.querySelector('script[src*="/cast_sender.js"]')||(i.__onGCastApiAvailable??=()=>{},document.documentElement.setAttribute("data-ocme-sender",""),a=document.createElement("script"),a.src=aa,a.async=!0,a.referrerPolicy="no-referrer",a.onerror=()=>{clearTimeout(r),s()},document.head.append(a))}var D='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',b={browser:`<svg ${D}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h1"/></svg>`,more:`<svg ${D}><path stroke-width="3.5" d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`,play:`<svg ${D}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${D}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${D}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${D}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${D}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${D}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,exitFullscreen:`<svg ${D}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`,airplay:`<svg ${D}><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 15 17 21 7 21 12 15" fill="currentColor" stroke="none"/></svg>`,cast:`<svg ${D}><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a8 8 0 0 1 8 8"/><path d="M2 16a4 4 0 0 1 4 4"/><circle cx="2.5" cy="19.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,expand:`<svg ${D}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,guide:`<svg ${D}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${D}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,captions:`<svg ${D}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${D}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${D}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${D}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${D}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${D}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function ra(e){let t=e.core.palette,i=e.core.typography,a=e.core.radii,s=e.core.glass,r={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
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
}`}var na=`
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
`,la=globalThis.HTMLElement??class{},Ce=null;function oa(){return typeof CSSStyleSheet>"u"?null:(Ce||(Ce=new CSSStyleSheet,Ce.replaceSync(na)),Ce)}function w(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ee(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),i=Math.floor(t/60),a=t%60;return`${i}:${String(a).padStart(2,"0")}`}function Ee(e){return e==="badge-only"||e==="none"?e:"pill"}var ca=class extends la{static get observedAttributes(){return["mode","ambient-controls","collapsed","dismissable","dismissed","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster","ad-telemetry-url"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;pendingSkin;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;tapTimer=null;seekRippleTimer=null;lastTapAt=0;lastTapZone=null;seekBurstSec=0;pointerOverControls=!1;isScrubbing=!1;lastPointerType="mouse";drawerOpen=!1;drawerTab="guide";drawerDragStartY=null;drawerDragY=0;drawerDragStartAt=0;paletteOpen=!1;paletteQuery="";miniDismissable=!1;miniDismissed=!1;sentinelHidden=!1;ambientControlsMode="pill";adTelemetryUrlValue=null;miniDismissBtn;miniRestoreBtn;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";lastRenderedTimeKey="";lastPlayKey="";lastMuteKey="";lastZapKey="";lastSlateKey="";lastCastKey="";lastDrawerKey="";fsHandler=()=>{this.syncFullscreenState()};stageEl;mediaFrameEl;videoEl;zapCanvas;posterImg;castStageEl;seekRippleLeftEl;seekRippleRightEl;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;drawerEl;drawerHandleEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;miniProgressFill;audioUiEl;audioArtImg;audioScrubWrap;audioScrubFill;captionsBtn;fitBtn;guideBtn;provBtn;goLiveBtn;browserMode=!1;pipWindow=null;previousFocus;menu;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}connectedMoveCallback(){}disconnectedCallback(){if(!this.isConnected){if(this.pipWindow){let e=this.pipWindow;this.pipWindow=null,this.mediaFrameEl.prepend(this.videoEl),e.close()}this.browserMode&&this.setBrowserMode(!1),this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.tapTimer&&clearTimeout(this.tapTimer),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),typeof document<"u"&&(document.removeEventListener("fullscreenchange",this.fsHandler),document.removeEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl?.removeEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl?.removeEventListener("webkitendfullscreen",this.fsHandler),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}}attributeChangedCallback(e,t,i){if(e==="ambient-controls"){this.ambientControlsMode=Ee(i),this.syncAmbientControlsClass();return}if(e==="ad-telemetry-url"){this.adTelemetryUrlValue=i,this.controller?.setAdTelemetryEndpoint(i);return}if(this.controller)if(e==="mode"&&i)this.controller.setMode(i),this.syncMiniDismissUi();else if(e==="collapsed")this.controller.setCollapsed(i!==null&&i!=="false"&&i!=="0");else if(e==="dismissable")this.miniDismissable=i!==null&&i!=="false"&&i!=="0",this.syncMiniDismissUi();else if(e==="dismissed"){let a=i!==null&&i!=="false"&&i!=="0";this.setMiniDismissedState(a,!1)}else e==="skin"&&i?this.controller.setSkin(i):e==="locale"&&(i==="en"||i==="es")?this.controller.setLocale(i):e==="channel"&&i?this.controller.tuneChannel(i):e==="shortcuts"?this.controller.setShortcutsEnabled(i!=="off"&&i!=="false"):e==="webmcp"&&(i==="off"||i==="readonly"||i==="transport")?this.controller.syncWebMcp(i):e==="bootstrap-url"&&i&&this.controller.loadBootstrap(i,this.getAttribute("channel")??void 0)}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e),this.hasAttribute("skin")||this.controller.setSkin(this.controller.getState().config.defaultSkinId)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){if(this.controller){e&&this.controller.setSkin(e);return}this.pendingSkin=typeof e=="object"?e:void 0,typeof e=="string"?this.setAttribute("skin",e):this.removeAttribute("skin")}set mode(e){this.getAttribute("mode")!==e&&this.setAttribute("mode",e)}get ambientControls(){return this.ambientControlsMode}set ambientControls(e){let t=Ee(e);this.ambientControlsMode=t,this.getAttribute("ambient-controls")!==t&&this.setAttribute("ambient-controls",t),this.syncAmbientControlsClass()}get adTelemetryUrl(){if(this.controller)return this.controller.getAdTelemetryEndpoint();let e=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");if(!e)return null;let t=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";return C(e,{allowLocalDev:t})}set adTelemetryUrl(e){let t=typeof e=="string"&&e.trim()?e.trim():null;this.adTelemetryUrlValue=t,t?this.getAttribute("ad-telemetry-url")!==t&&this.setAttribute("ad-telemetry-url",t):this.getAttribute("ad-telemetry-url")!==null&&this.removeAttribute("ad-telemetry-url"),this.controller?.setAdTelemetryEndpoint(t)}set collapsed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e,i=t?"true":"false";this.getAttribute("collapsed")!==i?this.setAttribute("collapsed",i):this.controller?.getState().collapsed!==t&&this.controller?.setCollapsed(t)}get collapsed(){return this.controller?.getState().collapsed??this.getAttribute("collapsed")==="true"}set dismissable(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.miniDismissable=t;let i=t?"true":"false";this.getAttribute("dismissable")!==i&&this.setAttribute("dismissable",i),this.syncMiniDismissUi()}get dismissable(){return this.miniDismissable}set dismissed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.setMiniDismissedState(t,!1)}get dismissed(){return this.miniDismissed}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(i=>{let a=i.some(s=>s.isIntersecting);this.sentinelHidden=a,this.syncMiniDismissUi()}),this.sentinelObserver.observe(t))}syncAmbientControlsClass(){if(!this.stageEl)return;let e=this.ambientControlsMode;this.stageEl.classList.toggle("ambient-controls-pill",e==="pill"),this.stageEl.classList.toggle("ambient-controls-badge-only",e==="badge-only"),this.stageEl.classList.toggle("ambient-controls-none",e==="none")}syncMiniDismissUi(){let e=(this.controller?.getState().mode??(this.getAttribute("mode")||"cinema"))==="mini-dock",t=e&&!this.browserMode&&!this.controller?.getState().isFullscreen&&(this.sentinelHidden||this.miniDismissed);this.stageEl?.classList.toggle("mini-hidden",t),this.miniDismissBtn&&(this.miniDismissBtn.hidden=!this.miniDismissable),this.miniRestoreBtn&&(this.miniRestoreBtn.hidden=!(e&&this.miniDismissable&&this.miniDismissed&&!this.sentinelHidden))}setMiniDismissedState(e,t){let i=e!==this.miniDismissed;this.miniDismissed=e;let a=e?"true":"false";this.getAttribute("dismissed")!==a&&this.setAttribute("dismissed",a),e&&(this.browserMode&&this.setBrowserMode(!1),this.controller?.pause()),this.syncMiniDismissUi(),t&&i&&this.dispatchEvent(new CustomEvent(e?"ocme-dismiss":"ocme-restore",{bubbles:!0,composed:!0}))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("collapsed"),i=e==="mini-dock"?t!=="false":t==="true",a=this.getAttribute("locale")||"en",s=this.getAttribute("skin")||"ocme-liquid-glass",r=this.getAttribute("dismissable");this.miniDismissable=r!==null&&r!=="false"&&r!=="0";let n=this.getAttribute("dismissed");this.miniDismissed=n!==null&&n!=="false"&&n!=="0",this.ambientControlsMode=Ee(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass();let o=this.getAttribute("worker-path")||void 0,c=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",u=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");this.controller=new Ji({mode:e,collapsed:i,locale:a,skinId:s,workerPath:o,allowLocalDev:c,adTelemetryEndpoint:u,onSponsorCueChange:(l,d)=>{this.dispatchEvent(new CustomEvent("ocme:sponsor-cue",{detail:{activeCue:l,cues:d},bubbles:!0,composed:!0}))}}),this.pendingSkin&&(this.controller.setSkin(this.pendingSkin),this.pendingSkin=void 0),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(l=>this.renderState(l))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl),typeof document<"u"&&(document.addEventListener("fullscreenchange",this.fsHandler),document.addEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl.addEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl.addEventListener("webkitendfullscreen",this.fsHandler);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:ve},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=oa();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]);let i=`
      <button type="button" class="btn" data-act="pip" aria-label="Picture-in-Picture" aria-pressed="false" hidden>${b.pip}</button>
      <button type="button" class="btn" data-act="browser" aria-label="Fill browser" aria-pressed="false">${b.browser}</button>
      <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen" aria-pressed="false">${b.fullscreen}</button>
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
              <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${b.guide}<span class="btn-label">Channels</span></button>
              <details class="options">
                <summary class="btn" aria-label="Player options">${b.more}</summary>
                <div class="options-list" part="menu">
                  <button type="button" class="btn" data-act="enable-cast" aria-live="polite" hidden></button>
                  <button type="button" class="btn" data-act="fit">${b.fit} Fit / Fill</button>
                  <button type="button" class="btn" data-act="provenance">${b.shield} Credits &amp; rights</button>
                  <button type="button" class="btn" data-act="palette" hidden>${b.command} Commands</button>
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
                  <button type="button" class="btn" data-act="play" aria-label="Play" aria-pressed="false">${b.play}</button>
                  <button type="button" class="btn" data-act="mute" aria-label="Mute">${b.volume}</button>
                  <input class="volume-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
                  <span class="time-readout">LIVE</span>
                </div>
                <div class="controls-right">
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${b.captions}</button>
                  <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${b.airplay}</button>
                  <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${b.cast}</button>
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
            <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${b.guide}</button>
            <button type="button" class="btn" data-act="dismiss-mini" data-testid="ocme-mini-dismiss-btn" aria-label="Hide Live TV">${b.close}</button>
          </div>
          <div class="controls-right">
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${b.play}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${b.muted}</button>
            <button type="button" class="btn" data-act="airplay" hidden aria-label="AirPlay">${b.airplay}</button>
            <button type="button" class="btn" data-act="cast" hidden aria-label="Cast to TV">${b.cast}</button>
            ${i}
            <button type="button" class="btn" data-act="expand-mini" aria-label="Expand player">${b.expand}</button>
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
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${b.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${b.volume}</button>
              <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${b.airplay}</button>
              <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${b.cast}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${b.shield}<span class="btn-label">Credits</span></button>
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
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${b.close}</button>
          </div>
          <div class="drawer-body" role="tabpanel" aria-labelledby="tab-guide"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette" aria-hidden="true" inert>
          <div class="palette-box glass">
            <div class="drawer-header">
              <strong>Command Palette</strong>
              <button type="button" class="btn" data-act="close-palette" aria-label="Close command palette">${b.close}</button>
            </div>
            <input class="palette-input" type="search" placeholder="Dial channel or run command..." aria-label="Search channels and commands" />
            <div class="drawer-body palette-list"></div>
          </div>
        </div>
      </div>
      <button type="button" class="mini-restore-pill glass" data-act="restore-mini" data-testid="ocme-mini-restore-pill" aria-label="Show Live TV" hidden><span class="live-dot"></span><span>Show Live TV</span></button>
    `,this.stageEl=e.querySelector(".stage"),this.mediaFrameEl=e.querySelector(".media-frame"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.castStageEl=e.querySelector(".cast-stage"),this.seekRippleLeftEl=e.querySelector(".seek-ripple.left"),this.seekRippleRightEl=e.querySelector(".seek-ripple.right"),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.drawerEl=e.querySelector(".drawer"),this.drawerHandleEl=e.querySelector(".drawer-handle"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.menu=e.querySelector("details.options"),this.miniBarEl=e.querySelector(".mini-bar"),this.miniProgressFill=e.querySelector(".mini-progress-fill"),this.audioUiEl=e.querySelector(".audio-ui"),this.audioArtImg=e.querySelector('[data-audio="art"]'),this.audioScrubWrap=e.querySelector(".audio-scrub"),this.audioScrubFill=e.querySelector(".audio-scrub-fill"),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.miniDismissBtn=e.querySelector('[data-act="dismiss-mini"]'),this.miniRestoreBtn=e.querySelector('[data-act="restore-mini"]'),this.bindUiEvents(e),this.ambientControlsMode=Ee(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass(),this.syncMiniDismissUi()}bindUiEvents(e){this.stageEl.addEventListener("pointerenter",n=>{n.pointerType!=="touch"&&this.wakeHud()}),this.stageEl.addEventListener("focusout",()=>this.scheduleHudHide(1500)),this.menu.addEventListener("toggle",()=>this.wakeHud()),this.stageEl.addEventListener("pointermove",n=>{this.lastPointerType=n.pointerType||"mouse",n.pointerType!=="touch"&&this.wakeHud()}),this.stageEl.addEventListener("pointerleave",()=>{this.pointerOverControls=!1,this.scheduleHudHide(500)}),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerover",n=>{let o=n.target;this.pointerOverControls=!!o?.closest(".top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal"),this.pointerOverControls&&this.wakeHud()}),this.stageEl.addEventListener("pointerout",n=>{let o=n.relatedTarget;this.pointerOverControls=!!o?.closest(".top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal")}),this.stageEl.addEventListener("pointerdown",n=>{this.lastPointerType=n.pointerType||"mouse",this.menu.contains(n.target)||(this.menu.open=!1),(n.pointerType!=="touch"||n.target!==this.videoEl)&&this.wakeHud()}),this.videoEl.addEventListener("click",n=>{let o=this.controller?.getState();if(!o||o.mode==="hero-ambient")return;let c=this.lastPointerType==="touch"||typeof window<"u"&&window.matchMedia?.("(pointer: coarse)").matches;if(o.mode==="mini-dock"&&!this.browserMode&&!o.isFullscreen){this.wakeHud();return}if(c){this.handleTouchStageTap(n.clientX);return}o.manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}),e.addEventListener("click",n=>{if(n.target===this.paletteEl){this.closePalette();return}let o=n.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd], [data-copy-did]");if(!o||!this.controller)return;if(o.dataset.act==="enable-cast"){let p=this.controller.getState();n.isTrusted&&mt(p)&&sa(o,p.locale==="es");return}o.tagName==="BUTTON"&&this.menu.contains(o)&&(this.menu.open=!1,this.menu.querySelector("summary")?.focus());let c=o.dataset.copyDid;if(c){typeof navigator<"u"&&navigator.clipboard?.writeText&&navigator.clipboard.writeText(c).then(()=>{let p=o.textContent;o.textContent="Copied",setTimeout(()=>{o.isConnected&&(o.textContent=p)},1500)}).catch(()=>{});return}let u=o.dataset.tab;if(u==="guide"||u==="provenance"){this.drawerTab=u,this.renderDrawer(this.controller.getState());return}let l=o.dataset.tune;if(l){this.triggerZapWithCrossfade(l);return}let d=o.dataset.peek;if(d!==void 0){this.controller.peekChannel(d||null);return}let h=o.dataset.cmd;if(h){this.executeCommand(h);return}switch(o.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"airplay":this.controller.promptAirPlay();break;case"cast":this.controller.promptRemotePlayback();break;case"pip":this.togglePictureInPicture();break;case"browser":this.setBrowserMode(!this.browserMode);break;case"fullscreen":this.toggleFullscreen();break;case"guide":this.openDrawer("guide",o);break;case"provenance":this.openDrawer("provenance",this.menu.querySelector("summary"));break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(o);break;case"close-palette":this.closePalette();break;case"expand-mini":this.controller.setCollapsed(!1),this.dispatchEvent(new CustomEvent("ocme-expand",{bubbles:!0,composed:!0}));break;case"dismiss-mini":this.setMiniDismissedState(!0,!0);break;case"retry":this.controller.retry();break}}),this.miniRestoreBtn.addEventListener("click",()=>{this.setMiniDismissedState(!1,!0)}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))});let t=(n,o)=>{let c=this.controller?.getState();if(!c||!c.seekable||!c.durationSec)return;let u=n.getBoundingClientRect(),l=Math.max(0,Math.min(1,(o-u.left)/Math.max(1,u.width)));this.controller?.seek(l*c.durationSec)},i=(n,o)=>{n.addEventListener("pointerdown",u=>{let l=this.controller?.getState();if(!(!l||!l.seekable||!l.durationSec)){this.isScrubbing=!0,n.classList.add("is-scrubbing");try{n.setPointerCapture(u.pointerId)}catch{}t(n,u.clientX)}}),n.addEventListener("pointermove",u=>{let l=this.controller?.getState();if(!l||!l.seekable||!l.durationSec)return;let d=n.getBoundingClientRect(),h=Math.max(0,Math.min(1,(u.clientX-d.left)/Math.max(1,d.width)));if(this.isScrubbing&&(o.style.width=`${h*100}%`,this.controller?.seek(h*l.durationSec)),n===this.scrubWrap&&this.sprites.length>0){let p=ta(this.sprites,h*l.durationSec);p&&(this.spriteTip.style.left=`${ia(h,d.width,p.w,8)}px`,this.spriteTip.style.width=`${p.w}px`,this.spriteTip.style.height=`${p.h}px`,this.spriteTip.style.backgroundImage=`url("${p.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${p.x}px -${p.y}px`,this.spriteTip.classList.add("visible"))}});let c=()=>{this.isScrubbing&&(this.isScrubbing=!1,n.classList.remove("is-scrubbing"),this.scheduleHudHide(2600))};n.addEventListener("pointerup",c),n.addEventListener("pointercancel",c),n.addEventListener("keydown",u=>{let l=this.controller?.getState();!l||!l.seekable||(u.key==="ArrowLeft"?(u.preventDefault(),u.stopPropagation(),this.controller?.seekBy(-5),this.triggerSeekFeedback(-5)):u.key==="ArrowRight"&&(u.preventDefault(),u.stopPropagation(),this.controller?.seekBy(5),this.triggerSeekFeedback(5)))})};i(this.scrubWrap,this.scrubFill),i(this.audioScrubWrap,this.audioScrubFill),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")});let a=n=>{n.pointerType!=="touch"&&n.button!==0||this.drawerBodyEl.contains(n.target)&&this.drawerBodyEl.scrollTop>0||(this.drawerDragStartY=n.clientY,this.drawerDragY=0,this.drawerDragStartAt=Date.now(),this.drawerEl.classList.add("is-dragging"))},s=n=>{if(this.drawerDragStartY===null)return;let o=Math.max(0,n.clientY-this.drawerDragStartY);this.drawerDragY=o,this.drawerEl.style.setProperty("--_drawer-drag-y",`${o}px`)},r=()=>{if(this.drawerDragStartY===null)return;let n=this.drawerDragY,o=Math.max(1,Date.now()-this.drawerDragStartAt),c=n/o;this.drawerDragStartY=null,this.drawerDragY=0,this.drawerEl.classList.remove("is-dragging"),this.drawerEl.style.removeProperty("--_drawer-drag-y"),(n>72||c>.45)&&this.closeDrawer()};this.drawerHandleEl.addEventListener("pointerdown",a),this.drawerEl.querySelector(".drawer-header")?.addEventListener("pointerdown",a),this.drawerEl.addEventListener("pointermove",s),this.drawerEl.addEventListener("pointerup",r),this.drawerEl.addEventListener("pointercancel",r),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",n=>{if(!this.controller)return;let o=this.controller.getState();if(n.key==="Escape"&&!this.drawerOpen&&!this.paletteOpen){(this.browserMode||this.menu.open)&&(n.preventDefault(),n.stopPropagation()),this.menu.open?(this.menu.open=!1,this.menu.querySelector("summary")?.focus()):this.browserMode&&this.setBrowserMode(!1);return}n.key==="Escape"&&(this.drawerOpen||this.paletteOpen)&&n.stopPropagation(),!(n.key===" "&&n.target?.closest("button, summary"))&&Qi(n,{enabled:o.shortcutsEnabled,isCinemaMode:o.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!o.captionsEnabled),toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.guideBtn.hidden||this.openDrawer("guide",this.stageEl)},togglePalette:()=>{this.paletteOpen?this.closePalette():o.config.features.commandPalette&&this.openPalette(this.stageEl)},seekBy:c=>{this.controller?.seekBy(c),o.seekable&&this.triggerSeekFeedback(c)},adjustVolume:c=>this.controller?.setVolume(o.volume+c),dialChannel:c=>{o.config.features.channelSwitcher&&this.controller?.tuneChannel(c)},prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen&&this.closeDrawer()}})&&this.wakeHud()})}handleTouchStageTap(e){let t=this.controller?.getState();if(!t)return;if(!t.seekable||!t.durationSec){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}let i=this.stageEl.getBoundingClientRect(),a=(e-i.left)/Math.max(1,i.width),s=a<.35?"left":a>.65?"right":"center",r=Date.now();if(s!=="center"&&this.lastTapZone===s&&r-this.lastTapAt<280){this.tapTimer&&(clearTimeout(this.tapTimer),this.tapTimer=null),this.lastTapAt=r;let n=s==="left"?-10:10;this.controller?.seekBy(n),this.triggerSeekFeedback(n);return}if(this.lastTapAt=r,this.lastTapZone=s,this.tapTimer&&clearTimeout(this.tapTimer),s==="center"){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}this.tapTimer=setTimeout(()=>{this.tapTimer=null,this.hudVisible?this.hideHudImmediate():this.wakeHud()},240)}triggerSeekFeedback(e){Math.sign(this.seekBurstSec)===Math.sign(e)?this.seekBurstSec+=e:this.seekBurstSec=e;let t=e<0?this.seekRippleLeftEl:this.seekRippleRightEl,i=e<0?this.seekRippleRightEl:this.seekRippleLeftEl,a=t.querySelector(".seek-ripple-badge");a&&(a.textContent=this.seekBurstSec>0?`+${this.seekBurstSec}s`:`${this.seekBurstSec}s`),i.classList.remove("active"),t.classList.add("active"),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),this.seekRippleTimer=setTimeout(()=>{this.seekBurstSec=0,this.seekRippleLeftEl.classList.remove("active"),this.seekRippleRightEl.classList.remove("active")},750)}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),this.drawerOpen&&this.closeDrawer(),this.controller?.getState().config.features.channelSwitcher&&await this.controller.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(this.controller?.getState().mode==="mini-dock"?1600:2400)}hideHudImmediate(){let e=this.controller?.getState();!e||!e.isPlaying||this.drawerOpen||this.paletteOpen||(this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(e.mode==="cinema"||e.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let i=this.shadowRoot?.activeElement,a=!!(i&&i!==this.stageEl&&i!==this.videoEl&&(i.tagName==="INPUT"||i.matches?.(":focus-visible")));!t.isPlaying||this.drawerOpen||this.paletteOpen||this.pointerOverControls&&this.lastPointerType!=="touch"||this.isScrubbing||t.error||a||this.menu.open||t.mode==="audio-card"||t.mode==="hero-ambient"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||t.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.inert=!1,this.drawerEl.classList.add("open"),this.drawerEl.setAttribute("aria-hidden","false"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.drawerEl.setAttribute("aria-hidden","true"),this.drawerEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.inert=!1,this.paletteEl.classList.add("open"),this.paletteEl.setAttribute("aria-hidden","false"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.paletteEl.setAttribute("aria-hidden","true"),this.paletteEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}canUsePip(e){return e.pipSupported&&e.config.features.pip&&!e.config.killSwitch.global&&!e.error&&!!e.manifest&&e.manifest.publicMode?.allowPip!==!1}async togglePictureInPicture(){if(this.pipWindow){this.pipWindow.close();return}let e=this.controller;if(!e)return;let t=e.getState();if(!this.canUsePip(t))return;let i=()=>this.isConnected&&this.controller===e&&e.getState().manifest===t.manifest&&this.canUsePip(e.getState()),a=window.documentPictureInPicture;if(window.top===window&&a&&!t.isInPip){let s;try{if(s=await a.requestWindow({width:420,height:240}),!i()){s.close();return}if("CSSStyleSheet"in s){let r=new s.CSSStyleSheet;r.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),s.document.adoptedStyleSheets=[r]}s.document.body.append(this.videoEl),this.pipWindow=s,s.addEventListener("pagehide",()=>{this.pipWindow===s&&(this.pipWindow=null,this.mediaFrameEl.prepend(this.videoEl),e.setPipState(!1))},{once:!0}),e.setPipState(!0);return}catch{s?.close()}}i()&&await e.togglePictureInPicture()}syncFullscreenState(){if(typeof document>"u")return;let e=document.fullscreenElement||document.webkitFullscreenElement,t=!!this.videoEl?.webkitDisplayingFullscreen,i=!!(e===this||e===this.stageEl||t);if(this.controller?.setFullscreenState(i),!i&&typeof screen<"u"&&"orientation"in screen)try{screen.orientation.unlock?.()}catch{}}setBrowserMode(e){if(e===this.browserMode||!this.stageEl||this.controller?.getState().isFullscreen)return;let t=this.stageEl;if(e){if(this.previousFocus=this.shadowRoot?.activeElement??void 0,typeof t.showPopover=="function"){t.popover="manual";try{t.showPopover()}catch{t.removeAttribute("popover")}}}else t.hasAttribute("popover")&&t.isConnected&&t.hidePopover(),t.removeAttribute("popover");this.browserMode=e,t.classList.toggle("browser-mode",e),this.controller&&this.renderState(this.controller.getState()),(e?t:this.previousFocus??t).focus({preventScroll:!0}),this.wakeHud(),this.dispatchEvent(new CustomEvent("ocme-browser-mode",{detail:{enabled:e},bubbles:!0,composed:!0}))}async toggleFullscreen(){if(this.browserMode&&this.setBrowserMode(!1),typeof document>"u")return;let e=document,t=this,i=this.videoEl;if(e.fullscreenElement||e.webkitFullscreenElement||i?.webkitDisplayingFullscreen){e.fullscreenElement&&e.exitFullscreen?await e.exitFullscreen().catch(()=>{}):e.webkitFullscreenElement&&e.webkitExitFullscreen?await Promise.resolve(e.webkitExitFullscreen()).catch(()=>{}):i?.webkitDisplayingFullscreen&&i.webkitExitFullscreen&&i.webkitExitFullscreen();return}let a=!1;if(typeof t.requestFullscreen=="function")try{await t.requestFullscreen(),a=!0}catch{}if(!a&&typeof t.webkitRequestFullscreen=="function")try{await Promise.resolve(t.webkitRequestFullscreen()),a=!0}catch{}if(!a&&typeof i?.webkitEnterFullscreen=="function")try{i.webkitEnterFullscreen(),a=!0}catch{}if(a&&typeof navigator<"u"&&navigator.maxTouchPoints>0&&(this.videoEl.videoWidth||16)>=(this.videoEl.videoHeight||9)&&typeof screen<"u")try{await screen.orientation?.lock?.("landscape")}catch{}}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(ra(e.skin)),this.lastSkinKey=t);let i=["cinema","hero-ambient","embed","mini-dock","audio-card"],a=e.mode==="mini-dock"&&(this.browserMode||e.isFullscreen)?"cinema":e.mode;for(let g of i)this.stageEl.classList.toggle(`mode-${g}`,a===g);if(e.isPlaying!==this.stageEl.classList.contains("is-playing")&&this.wakeHud(),this.syncAmbientControlsClass(),this.stageEl.classList.toggle("aspect-cover",e.aspectMode==="cover"),this.stageEl.classList.toggle("hud-visible",this.hudVisible),this.stageEl.classList.toggle("is-playing",e.isPlaying),this.stageEl.classList.toggle("is-fullscreen",e.isFullscreen),this.stageEl.classList.toggle("is-casting",e.castState==="connected"),this.stageEl.classList.toggle("is-collapsed",e.mode==="mini-dock"&&e.collapsed),e.mode==="mini-dock"){let g=e.collapsed?"true":"false";this.getAttribute("collapsed")!==g&&this.setAttribute("collapsed",g)}this.syncMiniDismissUi(),e.isPlaying&&this.zapCanvas.classList.remove("visible");let s=this.controller.getLabels(),r=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),n=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",o=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=r,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.zapBanner?.title||n,this.chNumEl.hidden=r==="OCME",this.nowTitleEl.textContent=n,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${o} \xB7 ${e.liveLagSec}s behind edge`:o;let c=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",u=this.getAttribute("poster"),l=u&&oe(u,c)?C(u,{allowLocalDev:c}):null,d=e.manifest?.posterUrl||l;d&&!e.isPlaying?(this.posterImg.src!==d&&(this.posterImg.src=d),this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible");let h=e.castState==="connected"&&e.remoteTargetKind!=="none",p=e.remoteTargetKind==="airplay"?s.playingOnAirplay:e.remoteDeviceName?`${s.playingOnCast}: ${e.remoteDeviceName}`:s.playingOnCast,m=`${h}:${e.remoteTargetKind}:${n}:${o}:${p}`;if(m!==this.lastCastKey)if(this.lastCastKey=m,h){let g=e.remoteTargetKind==="airplay"?"airplay":"cast",M=e.remoteTargetKind==="airplay"?b.airplay:b.cast;this.castStageEl.innerHTML=`
          <div class="cast-card glass">
            ${M}
            <div class="cast-pill"><span class="live-dot"></span><span>${w(p)}</span></div>
            <strong class="slate-title">${w(n)}</strong>
            <p class="slate-msg">${w(o)}</p>
            <button type="button" class="btn btn-accent" data-act="${g}">${w(s.switchDevice)}</button>
          </div>
        `,this.castStageEl.classList.add("visible"),this.castStageEl.setAttribute("aria-hidden","false")}else this.castStageEl.classList.remove("visible"),this.castStageEl.setAttribute("aria-hidden","true");let S=`${e.isPlaying}:${e.locale}`;if(S!==this.lastPlayKey){this.lastPlayKey=S,this.playBtn.innerHTML=e.isPlaying?b.pause:b.play,this.playBtn.setAttribute("aria-label",e.isPlaying?s.pause:s.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying));let g=this.miniBarEl.querySelector('[data-act="play"]'),M=this.audioUiEl.querySelector('[data-act="play"]');g&&(g.innerHTML=e.isPlaying?b.pause:b.play,g.setAttribute("aria-label",e.isPlaying?s.pause:s.play)),M&&(M.innerHTML=e.isPlaying?b.pause:b.play,M.setAttribute("aria-label",e.isPlaying?s.pause:s.play))}let x=`${e.muted}:${e.locale}:${e.mode}`;if(x!==this.lastMuteKey){this.lastMuteKey=x;let g=e.muted?b.muted:b.volume,M=e.muted?s.unmute:s.mute;this.muteBtn.innerHTML=e.mode==="hero-ambient"?`${g}<span class="ambient-mute-label">${w(M)}</span>`:g,this.muteBtn.setAttribute("aria-label",M);let Me=this.miniBarEl.querySelector('[data-act="mute"]'),De=this.audioUiEl.querySelector('[data-act="mute"]');Me&&(Me.innerHTML=g,Me.setAttribute("aria-label",M)),De&&(De.innerHTML=g,De.setAttribute("aria-label",M))}let L=h&&e.remoteTargetKind==="chromecast";this.volSlider.hidden=L;for(let g of this.shadowRoot.querySelectorAll('[data-act="mute"]'))g.hidden=L;this.volSlider.value=String(e.muted?0:e.volume);let k=this.mediaFrameEl.querySelector('[data-mini="badge"]'),E=this.miniBarEl.querySelector('[data-mini="title"]'),f=this.miniBarEl.querySelector('[data-mini="sub"]');k&&(k.textContent=`${r} \xB7 ${e.isLive?s.live:s.vod}`),E&&(E.textContent=n),f&&(f.textContent=`${r} \xB7 ${e.isLive?s.live:ee(e.currentTimeSec)}`);let y=this.audioUiEl.querySelector('[data-audio="title"]'),A=this.audioUiEl.querySelector('[data-audio="sub"]'),$=this.audioUiEl.querySelector('[data-audio="time"]');y&&(y.textContent=n),A&&(A.textContent=o),$&&($.textContent=`${ee(e.currentTimeSec)} / ${ee(e.durationSec)}`),d?(this.audioArtImg.src!==d&&(this.audioArtImg.src=d),this.audioArtImg.hidden=!1):this.audioArtImg.hidden=!0;let B=e.manifest?.epg?.nowPlaying,W=!!(B?.startTimeMs&&B.endTimeMs&&B.endTimeMs>B.startTimeMs),N=e.seekable&&e.durationSec>0;this.timeReadout.hidden=!N,this.scrubWrap.hidden=!N&&!W,this.miniProgressFill.parentElement.hidden=!N&&!W;let P=0;if(e.seekable&&e.durationSec>0)P=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100)),this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("tabindex","0"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(P))),this.scrubWrap.setAttribute("aria-valuetext",`${ee(e.currentTimeSec)} of ${ee(e.durationSec)}`),this.isScrubbing||(this.scrubFill.style.width=`${P}%`),this.audioScrubFill.style.width=`${P}%`,this.audioScrubWrap.setAttribute("aria-valuenow",String(Math.round(P))),this.timeReadout.textContent=`${ee(e.currentTimeSec)} / ${ee(e.durationSec)}`;else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar"),this.scrubWrap.removeAttribute("tabindex");let g=e.manifest?.epg?.nowPlaying;P=100,g?.startTimeMs&&g?.endTimeMs&&g.endTimeMs>g.startTimeMs&&(P=Math.max(0,Math.min(100,(Date.now()-g.startTimeMs)/(g.endTimeMs-g.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(P))),this.scrubFill.style.width=`${P}%`,this.audioScrubFill.style.width=`${P}%`,this.timeReadout.textContent=e.isLive?s.live:"0:00"}this.miniProgressFill.style.width=`${P}%`,this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18&&!e.zapBanner&&e.isPlaying),this.goLiveBtn.textContent=s.goLive;let H=e.manifest?.authStrategy==="public"&&!e.error,X=H&&e.airplayAvailable&&e.config.features.airplay,Q=this.menu.querySelector('[data-act="enable-cast"]');Q.hidden=e.remoteAvailable||!mt(e),!Q.hidden&&!Q.textContent&&(Q.textContent=e.locale==="es"?"Activar Google Cast":"Enable Google Cast");let ke=H&&!X&&e.remoteAvailable&&e.config.features.cast;this.shadowRoot?.querySelectorAll('[data-act="airplay"]').forEach(g=>{g.hidden=!X;let M=e.castState==="connected"&&e.remoteTargetKind==="airplay";g.classList.toggle("is-active",M),g.setAttribute("aria-pressed",String(M)),g.setAttribute("aria-label",s.airplay)}),this.shadowRoot?.querySelectorAll('[data-act="cast"]').forEach(g=>{g.hidden=!ke;let M=e.castState==="connected"&&e.remoteTargetKind!=="airplay";g.classList.toggle("is-active",M),g.setAttribute("aria-pressed",String(M)),g.setAttribute("aria-label",M&&e.remoteTargetKind==="chromecast"?e.locale==="es"?"Reproducir aqu\xED":"Play here":s.cast)});let V=e.locale==="es",F=this.canUsePip(e);for(let g of this.shadowRoot.querySelectorAll('[data-act="pip"]'))g.hidden=!F,g.setAttribute("aria-label",s.pip),g.setAttribute("aria-pressed",String(e.isInPip)),g.classList.toggle("is-active",e.isInPip),g.title=s.pip;for(let g of this.shadowRoot.querySelectorAll('[data-act="browser"]'))g.hidden=e.isFullscreen,g.setAttribute("aria-pressed",String(this.browserMode)),g.setAttribute("aria-label",this.browserMode?V?"Restaurar tama\xF1o":"Restore size":V?"Llenar ventana":"Fill browser");for(let g of this.shadowRoot.querySelectorAll('[data-act="fullscreen"]'))g.setAttribute("aria-label",e.isFullscreen?s.exitFullscreen:s.fullscreen),g.getAttribute("aria-pressed")!==String(e.isFullscreen)&&(g.innerHTML=e.isFullscreen?b.exitFullscreen:b.fullscreen,g.setAttribute("aria-pressed",String(e.isFullscreen)));let ce=e.config.features.channelSwitcher&&e.channels.some(g=>g.slug);this.drawerOpen&&(this.drawerTab==="guide"?!ce:!e.config.features.provenanceDrawer)&&this.closeDrawer(),this.paletteOpen&&!e.config.features.commandPalette&&this.closePalette();for(let g of this.shadowRoot.querySelectorAll('[data-act="guide"], [data-tab="guide"]')){g.hidden=!ce;let M=g.querySelector(".btn-label");M&&(M.textContent=V?"Canales":"Channels"),g.dataset.tab||g.setAttribute("aria-label",V?"Canales":"Channels")}this.shadowRoot.querySelector('[data-tab="provenance"]').hidden=!e.config.features.provenanceDrawer,this.fitBtn.lastChild.textContent=e.aspectMode==="cover"?V?" Ajustar":" Fit to frame":V?" Rellenar":" Fill frame",this.captionsBtn.classList.toggle("is-active",e.captionsEnabled),this.captionsBtn.setAttribute("aria-pressed",String(e.captionsEnabled)),this.captionsBtn.setAttribute("aria-label",s.captions),this.provBtn.hidden=!e.config.features.provenanceDrawer;let I=this.shadowRoot?.querySelector('[data-act="palette"]');I&&(I.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e);let j=e.zapBanner?[e.zapBanner.displayNumber,e.zapBanner.title,e.zapBanner.subtitle].filter(Boolean).join(" \xB7 "):"";j!==this.lastZapKey&&(this.lastZapKey=j,this.zapOsdEl.textContent=j,j&&this.wakeHud());let K=e.manifest?.status,de=!!(e.error?.fatal||K==="offline"||K==="coming_soon"||K==="preparing"),ze=e.error?.fatal?e.error.message:K==="coming_soon"?s.comingSoonMessage:K==="preparing"?s.preparingMessage:s.offlineMessage,qe=de?`${r}:${n}:${ze}:${!!e.error?.fatal}`:"";qe!==this.lastSlateKey&&(this.lastSlateKey=qe,de?(this.statusSlateEl.innerHTML=`
          <span class="ch-num">${w(r)}</span>
          <strong class="slate-title">${w(n)}</strong>
          <p class="slate-msg">${w(ze)}</p>
          ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${w(s.retry)}</button>`:""}
        `,this.statusSlateEl.classList.add("visible")):this.statusSlateEl.classList.remove("visible")),this.drawerOpen&&this.renderDrawer(e);let We=`${Math.floor(e.currentTimeSec*4)}:${Math.floor(e.durationSec)}`;We!==this.lastRenderedTimeKey&&(this.lastRenderedTimeKey=We,this.dispatchEvent(new CustomEvent("ocme-timeupdate",{detail:{currentTimeSec:e.currentTimeSec,durationSec:e.durationSec},bubbles:!0,composed:!0})));let je=`${e.isBuffering}:${e.captionsEnabled}:${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}:${e.castState}:${e.isFullscreen}:${e.isInPip}:${e.collapsed}`;je!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=je,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],i=JSON.stringify(t);if(i!==this.loadedCaptionsKey){this.loadedCaptionsKey=i,this.videoEl.querySelectorAll("track").forEach(s=>s.remove());for(let s of t){let r=document.createElement("track");r.kind="captions",r.src=s.src,r.srclang=s.srclang,r.label=s.label,s.default&&(r.default=!0),this.videoEl.appendChild(r)}this.captionsBtn.hidden=t.length===0}let a=e.manifest?.spriteVttUrl??"";if(a!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=a,this.sprites=[],a)){let s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",r=C(a,{allowLocalDev:s});r&&fetch(r).then(n=>n.ok?n.text():"").then(n=>{n&&(this.sprites=ea(n,r))}).catch(()=>{})}}c2paLabel(e){let t=this.controller.getLabels();return e==="verified_cryptographic"?t.c2paVerified:e==="registry_attested"?t.registryAttested:e==="self_asserted_unverified"?t.selfAsserted:e==="failed"?t.c2paFailed:""}renderDrawer(e){let t=this.controller.getLabels(),i=[this.drawerTab,e.locale,e.activeChannel?.id??"",e.peekingChannel?.id??"",e.peekingManifest?.epg?.nowPlaying?.title??"",e.channels.map(l=>`${l.id}:${l.directoryVisibility}`).join(","),e.manifest?.provenance?.c2paVerificationState??"none",e.manifest?.provenance?.contentDid??"",e.manifest?.provenance?.broadcasterDid??"",e.manifest?.provenance?.splits?.map(l=>`${l.name}:${l.shareBps}`).join(",")??""].join("|");if(i===this.lastDrawerKey)return;if(this.lastDrawerKey=i,this.drawerEl.querySelectorAll("[data-tab]").forEach(l=>{let d=l.dataset.tab===this.drawerTab;l.setAttribute("aria-selected",String(d)),l.classList.toggle("btn-accent",d)}),this.drawerBodyEl.setAttribute("aria-labelledby",`tab-${this.drawerTab}`),this.drawerTab==="guide"){let l=e.peekingChannel,d=e.peekingManifest,h=l?`<div class="ch-row active peek-card">
             <div class="peek-banner">${w(t.peekingNotice)}</div>
             <strong>${w(l.displayNumber)} \xB7 ${w(l.name)}</strong>
             <span class="peek-sub">${w(d?.epg?.nowPlaying?.title||l.tagline)}</span>
             <div class="peek-actions">
               ${te(l)&&l.slug?`<button type="button" class="btn btn-accent" data-tune="${w(l.slug)}">${w(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${w(t.returnToPlaying)}</button>
             </div>
           </div>`:"",p=e.channels.map(m=>{let S=m.id===e.activeChannel?.id,x=te(m);return`<div class="ch-row ${S?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${w(m.displayNumber)}${x?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${w(m.name)}</div>
              <div class="ch-tag">${w(m.tagline)}</div>
            </div>
            <div class="ch-btns">
              ${m.slug?`<button type="button" class="btn" data-peek="${w(m.slug)}">Peek</button>`:""}
              ${x&&m.slug?`<button type="button" class="btn btn-accent" data-tune="${w(m.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=h+(p||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,s=a?.c2paVerificationState??"none",r=this.c2paLabel(s),n=a?.splits&&a.splits.length>0?a.splits.map(l=>`<div class="split-row">
                <span>${w(l.name)} (${w(l.role)}${l.rightsSide?` \xB7 ${w(l.rightsSide)}`:""})</span>
                <strong>${(l.shareBps/100).toFixed(2)}% (${l.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${w(a?.splitState??"dynamic")}</div>`,o=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${w(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${w(a.showrunner.name)}</a>`:w(a.showrunner.name)}</div>`:"",c=[{label:"Content DID",did:a?.contentDid},{label:"Broadcaster DID",did:a?.broadcasterDid}].filter(l=>ft(l.did)),u=c.length>0?`<div class="trust-did-list">${c.map(l=>`<div class="trust-did-row">
                <div class="trust-did-head">
                  <span class="trust-did-label">${w(l.label)}</span>
                  <div class="trust-did-actions">
                    <button type="button" class="trust-did-btn" data-copy-did="${w(l.did)}" aria-label="Copy ${w(l.label)}">Copy DID</button>
                    <a class="trust-link trust-verify-link" href="https://ocmeco.org/verify?did=${encodeURIComponent(l.did)}" target="_blank" rel="noopener noreferrer nofollow">Verify</a>
                  </div>
                </div>
                <code class="trust-did-val">${w(l.did)}</code>
              </div>`).join("")}</div>`:"";this.drawerBodyEl.innerHTML=`
      <div class="trust-panel">
        ${r?`<span class="c2pa-badge c2pa-${w(s)}">${w(r)}</span>`:""}
        ${s==="registry_attested"?'<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>':""}
        ${o}
        ${u}
        <div class="trust-heading">${w(t.splitSheet)}</div>
        ${n}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),i=[...(e.config.features.channelSwitcher?e.channels:[]).filter(a=>!!a.slug).map(a=>({label:`${a.displayNumber} \xB7 ${a.name}`,cmd:`tune:${a.slug}`})),{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(a=>(a.cmd!=="provenance"||e.config.features.provenanceDrawer)&&(!t||a.label.toLowerCase().includes(t)));this.paletteListEl.innerHTML=i.map(a=>`<button type="button" class="btn palette-item" data-cmd="${w(a.cmd)}">${w(a.label)}</button>`).join("")}};function It(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,ca)}It();function da(){let e=document.querySelector('meta[name="ocme-embed-meta"]');return{targetType:e?.getAttribute("data-target-type")==="work"?"work":"channel",targetId:e?.getAttribute("data-target-id")||"mvc",allowLocalDev:e?.getAttribute("data-allow-local-dev")==="1",workerPath:e?.getAttribute("data-worker-path")||""}}var R=da(),Ve=new URLSearchParams(location.search),ua=Ve.get("mode")||"embed",ha=Ve.get("skin")||"ocme-liquid-glass",pa=Ve.get("dial")==="1",T=document.createElement("ocme-player");T.setAttribute("mode",ua);T.setAttribute("skin",ha);T.setAttribute("bootstrap-url",`${location.origin}/api/v1/bootstrap`);R.workerPath&&T.setAttribute("worker-path",R.workerPath);R.allowLocalDev&&T.setAttribute("allow-local-dev","true");R.targetType==="channel"&&T.setAttribute("channel",R.targetId);document.body.appendChild(T);R.targetType==="work"&&(T.manifest={schemaVersion:1,kind:"creator-work",authStrategy:"public",status:"offline",title:"Work Manifest Requires Registry Bootstrap",subtitle:R.targetId,sources:[],provenance:{c2paVerificationState:"none",contentDid:R.targetId,creators:[],splitState:"unallocated"}},T.dispatchEvent(new CustomEvent("ocme-error",{detail:{code:"ERR_WORK_BOOTSTRAP_UNAVAILABLE",fatal:!0},bubbles:!0})));var ie=null,ye=null;function ma(e,t){let i=location.ancestorOrigins;if(!i)return!0;for(let a=0;a<i.length;a++){let s=i[a];if(s==="null"||t.includes(s)||e.length>0&&!e.includes(s))return!1}return!0}function He(e,t){!ie||!ye||window.parent===window||window.parent.postMessage({ns:"ocme-player",v:1,instanceId:ye,type:e,payload:t},ie)}window.addEventListener("message",e=>{if(window.parent===window||e.source!==window.parent||!e.origin||e.origin==="null")return;let t=Te(e.origin,R.allowLocalDev);if(!t)return;let i=Xe(e.data);if(!i)return;let s=T.playerController?.getState().config??Ze;if(!s.killSwitch.blockedEmbedOrigins?.includes(t)&&!(s.allowedEmbedOrigins.length>0&&!s.allowedEmbedOrigins.includes(t))&&ma(s.allowedEmbedOrigins,s.killSwitch.blockedEmbedOrigins??[])){if(i.type==="ocme:hello"){if(!ie)ie=t,ye=i.instanceId;else if(ie!==t||ye!==i.instanceId)return;He("ocme:ready",{version:ve,kind:R.targetType,canSwitchChannel:s.features.channelSwitcher&&R.targetType==="channel"});return}if(!(!ie||e.origin!==ie||i.instanceId!==ye))switch(i.type){case"play":T.play();break;case"pause":T.pause();break;case"seek":T.seek(i.payload.timeSec);break;case"setMuted":T.setMuted(i.payload.muted);break;case"setVolume":T.setVolume(i.payload.volume);break;case"setCaptions":T.setCaptions(i.payload.enabled);break;case"getState":{let r=T.getPlaybackState();r&&He("ocme:state",{isPlaying:r.isPlaying,muted:r.muted,volume:r.volume,currentTimeSec:r.currentTimeSec,durationSec:r.durationSec,isLive:r.isLive,captionsEnabled:r.captionsEnabled,channelSlug:r.activeChannel?.slug});break}case"tuneChannelBySlug":s.features.channelSwitcher&&R.targetType==="channel"&&Ye(i.payload.slug)&&T.tuneChannel(i.payload.slug);break}}});var Ot="ocme.viewer.session.v1",J="";function ga(){if(J)return J;try{let e=sessionStorage.getItem(Ot);if(e&&/^[A-Za-z0-9._:-]{8,128}$/.test(e))return J=e,e}catch{}if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")J=crypto.randomUUID();else if(typeof crypto<"u"&&typeof crypto.getRandomValues=="function"){let e=new Uint8Array(12);crypto.getRandomValues(e),J=`emb_${Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}`}else J=`emb_${Date.now().toString(36)}_fallback`;try{sessionStorage.setItem(Ot,J)}catch{}return J}var U=null,ae=!1,se=!1,we=0;function Pe(e,t,i){let a=Te(e,R.allowLocalDev);if(!a||typeof fetch!="function")return;let s=JSON.stringify({schemaVersion:1,sessionId:ga(),event:t,surface:"embed",mode:"live",...i!==void 0?{watchDeltaSec:Math.max(0,Math.min(75,Math.round(i)))}:{}});fetch(`${a}/api/telemetry/viewer`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",keepalive:!0,body:s}).catch(()=>{})}setInterval(()=>{if(!U||!ae||!se||document.visibilityState==="hidden")return;let e=Date.now(),t=Math.round((e-we)/1e3);t>=15&&(we=e,Pe(U,"heartbeat",t))},6e4);window.addEventListener("pagehide",()=>{if(U&&ae){let e=se?Math.round((Date.now()-we)/1e3):0;Pe(U,"end",e),ae=!1,se=!1}});T.addEventListener("ocme-state",e=>{let t=e.detail;if(!t)return;let i=typeof t.activeChannel?.publicOrigin=="string"?t.activeChannel.publicOrigin:null;i&&i!==U&&(U&&ae&&Pe(U,"end",se?Math.round((Date.now()-we)/1e3):0),U=i,ae=!1,se=!1),U&&t.isPlaying&&!ae?(ae=!0,se=!0,we=Date.now(),Pe(U,"start")):se=!!t.isPlaying,He("ocme:state",{isPlaying:t.isPlaying,muted:t.muted,volume:t.volume,currentTimeSec:t.currentTimeSec,durationSec:t.durationSec,isLive:t.isLive,captionsEnabled:t.captionsEnabled,channelSlug:t.activeChannel?.slug})});pa&&T.setAttribute("data-dial","1");
