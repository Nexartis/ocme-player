function J(e){let t=(e.origin??"https://embed.ocmeco.org").replace(/\/+$/,""),a=e.targetType==="channel"?`/ch/${encodeURIComponent(e.targetId)}`:`/w/${encodeURIComponent(e.targetId)}`,i=new URL(a,t);return e.skin&&i.searchParams.set("skin",e.skin),e.mode&&e.mode!=="embed"&&i.searchParams.set("mode",e.mode),e.autoplay!==void 0&&i.searchParams.set("autoplay",e.autoplay?"1":"0"),e.muted!==void 0&&i.searchParams.set("muted",e.muted?"1":"0"),e.dial&&i.searchParams.set("dial","1"),i.toString()}function fe(e){let t=J(e).replace(/"/g,"&quot;"),a=(e.title??"OCME Portable Player").replace(/"/g,"&quot;");return`<iframe src="${t}" title="${a}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px;" loading="lazy"></iframe>`}var ye={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};var We=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],je=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Me=/[\u0000-\u001f\u007f\s]/,Ge=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,256}$/;function Ke(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(a=>a.length===0)||t.every(a=>je.test(a))||/^\d+$/.test(e))}function ve(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Me.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Ke(t))return!1;let a=t.split(".");if(a.length<2)return!1;let i=a[a.length-1]??"";return!(!/^[a-z]{2,}$/.test(i)||We.some(n=>t===n||t.endsWith(`.${n}`)))}function C(e,t={}){if(typeof e!="string")return null;let a=e.trim();if(!a||a.length>2048||Me.test(a))return null;let i;try{i=new URL(a)}catch{return null}if(t.allowLocalDev===!0&&(i.protocol==="http:"||i.protocol==="https:")&&(i.hostname==="127.0.0.1"||i.hostname==="localhost")){if(i.username!==""||i.password!=="")return null}else{if(i.protocol!=="https:"||i.username!==""||i.password!==""||i.port!==""&&i.port!=="443")return null;let n=/^https:\/\/([^/?#]+)/i.exec(a);if(!n)return null;let r=n[1]??"";if(r.includes("@"))return null;let s=r.replace(/:\d+$/,"").toLowerCase();if(!ve(s)||!ve(i.hostname)||i.hostname.endsWith(".ocmeregistry.com")&&(i.pathname.startsWith("/service-binding")||i.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?i.hash!==""||i.search!==""||i.pathname!=="/"&&i.pathname!==""?null:i.origin:i.toString()}function ae(e,t=!1){return C(e,{requireOriginOnly:!0,allowLocalDev:t})}function ie(e,t=!1){let a=C(e,{allowLocalDev:t});if(!a)return!1;let i=new URL(a).pathname.toLowerCase();return!(i.endsWith(".svg")||i.endsWith(".svgz"))}function Ze(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:Ge.test(e)}var Qe=/^#[0-9a-fA-F]{6}$/;function Je(e){if(typeof e!="string")return null;let t=e.trim();if(Qe.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let a=t[1],i=t[2],n=t[3];return`#${a}${a}${i}${i}${n}${n}`.toLowerCase()}return null}function v(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function E(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Xe(e,t,a,i){return typeof e!="number"||!Number.isFinite(e)?i:Math.max(t,Math.min(a,e))}function O(e,t,a,i){return Math.round(Xe(e,t,a,i))}function R(e,t,a){return typeof e=="string"&&t.includes(e)?e:a}function Ye(e){let t=Math.max(1,Math.min(999,Math.trunc(e)));return`CH ${String(t).padStart(2,"0")}`}function q(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function et(e){return[...e].sort((t,a)=>{if(t.sortOrder!==a.sortOrder)return t.sortOrder-a.sortOrder;let i=t.channelNumber>0?t.channelNumber:Number.MAX_SAFE_INTEGER,n=a.channelNumber>0?a.channelNumber:Number.MAX_SAFE_INTEGER;return i!==n?i-n:t.name.localeCompare(a.name)})}function tt(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:"public"}function at(e,t={}){let a=E(e);if(!a)return null;let i=t.allowLocalDev===!0,n=T=>C(T,{allowLocalDev:i}),r=T=>ae(T,i),s=v(a.id,128),c=v(a.name,160),l=v(a.slug,80).toLowerCase();if(!s||!c||!l)return null;let u=r(a.publicOrigin)??r(a.url);if(!u)return null;let d=E(a.branding)??{},o=E(d.streamOverrides)??{},p=n(a.hlsMasterUrl)??n(o.hlsMasterUrl)??n(a.hlsUrl)??n(o.hlsUrl)??`${u}/api/hls/channel/master.m3u8`,h=n(a.hlsUrl)??n(o.hlsUrl)??p,f=n(a.nowPlayingUrl)??n(o.nowPlayingUrl)??`${u}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`,k=n(a.tvGuideUrl)??n(o.tvGuideUrl)??`${u}/tv-guide`,b=typeof a.channelNumber=="number"&&Number.isInteger(a.channelNumber)&&a.channelNumber>=1?a.channelNumber:0,w=typeof a.sortOrder=="number"&&Number.isInteger(a.sortOrder)?a.sortOrder:100,m=Array.isArray(d.originAliases)?d.originAliases.map(r).filter(T=>!!T).slice(0,10):void 0,S=Array.isArray(d.socialLinks)?d.socialLinks.map(T=>{let Q=E(T);if(!Q)return null;let me=v(Q.platform,32),ge=n(Q.url);return me&&ge?{platform:me,url:ge}:null}).filter(T=>!!T).slice(0,12):void 0,L=ie(d.logoUrl,i)?n(d.logoUrl):null,x=ie(d.posterUrl,i)?n(d.posterUrl):null,P=Je(d.accentColor),D=!!(a.isFeatured??d.isFeatured),A=a.featuredRank??d.featuredRank,he=typeof A=="number"&&Number.isInteger(A)&&A>=1&&A<=3?A:null,V={displayName:v(d.displayName,160)||c,shortName:v(d.shortName,40)||v(a.shortName,40)||c,tagline:v(d.tagline,200)||v(a.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:D,featuredRank:he,featuredBadge:v(a.featuredBadge??d.featuredBadge,40)||null,logoUrl:L,posterUrl:x,accentColor:P,originAliases:m,socialLinks:S,placeholder:!!d.placeholder};return{id:s,name:c,shortName:V.shortName,slug:l,tagline:V.tagline,description:v(a.description,500)||void 0,channelNumber:b,displayNumber:v(a.displayNumber,24)||(b>0?Ye(b):"CH --"),sortOrder:w,directoryVisibility:tt(a.directoryVisibility),status:v(a.status,32)||void 0,url:n(a.url)??u,publicOrigin:u,broadcasterDid:v(a.broadcasterDid,256),hlsUrl:h,hlsMasterUrl:p,nowPlayingUrl:f,tvGuideUrl:k,isFeatured:D,featuredRank:he,featuredBadge:V.featuredBadge??null,branding:V,version:typeof a.version=="number"&&Number.isInteger(a.version)?a.version:1,updatedAt:v(a.updatedAt,64)||void 0}}var K={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};function be(e,t=64,a=256){if(!Array.isArray(e))return[];let i=[];for(let n of e){let r=v(n,a);if(r&&i.push(r),i.length>=t)break}return i}function Pe(e,t={}){let a=E(e);if(!a)return structuredClone(K);let i=t.allowLocalDev===!0,n=K,r=n.features,s=n.hlsOverrides,c=a.autoplayPolicy==="user-gesture"||a.autoplayPolicy==="muted-autoplay"?a.autoplayPolicy:n.autoplayPolicy,l=typeof a.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(a.defaultSkinId.trim())?a.defaultSkinId.trim():n.defaultSkinId,u=Array.isArray(a.allowedEmbedOrigins)?a.allowedEmbedOrigins.map(m=>ae(m,i)).filter(m=>!!m).slice(0,128):[],d=E(a.killSwitch)??{},o=Array.isArray(d.blockedEmbedOrigins)?d.blockedEmbedOrigins.map(m=>ae(m,i)).filter(m=>!!m).slice(0,128):[],p=E(a.features)??{},h=p.webmcp==="readonly"||p.webmcp==="transport"?p.webmcp:"off",f=E(a.hlsOverrides)??{},k=(m,S)=>typeof m=="boolean"?m:S,b={liveSyncDurationCount:O(f.liveSyncDurationCount,2,8,s.liveSyncDurationCount),liveMaxLatencyDurationCount:O(f.liveMaxLatencyDurationCount,4,16,s.liveMaxLatencyDurationCount),maxBufferLength:O(f.maxBufferLength,10,60,s.maxBufferLength),maxMaxBufferLength:O(f.maxMaxBufferLength,20,120,s.maxMaxBufferLength),backBufferLength:O(f.backBufferLength,0,90,s.backBufferLength),capLevelToPlayerSize:k(f.capLevelToPlayerSize,s.capLevelToPlayerSize),abrEwmaDefaultEstimate:O(f.abrEwmaDefaultEstimate,25e4,15e6,s.abrEwmaDefaultEstimate)},w=a.telemetryEndpoint==null?null:C(a.telemetryEndpoint,{allowLocalDev:i});return{schemaVersion:1,autoplayPolicy:c,defaultSkinId:l,allowedEmbedOrigins:u,killSwitch:{global:!!d.global,reason:v(d.reason,200)||void 0,disabledChannels:be(d.disabledChannels,128,80),disabledWorks:be(d.disabledWorks,256,256),blockedEmbedOrigins:o},features:{channelSwitcher:k(p.channelSwitcher,r.channelSwitcher),pip:k(p.pip,r.pip),airplay:k(p.airplay,r.airplay),provenanceDrawer:k(p.provenanceDrawer,r.provenanceDrawer),statsHud:k(p.statsHud,r.statsHud),commandPalette:k(p.commandPalette,r.commandPalette),webmcp:h},hlsOverrides:b,telemetryEndpoint:w}}function Te(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function it(e,t="registry"){if(typeof e!="string")return"none";let a=e.trim().toLowerCase();return a==="failed"||a==="invalid"?"failed":a==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":a==="registry_attested"||a==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":a==="self_asserted"||a==="self_asserted_unverified"||a==="detected"?"self_asserted_unverified":"none"}function Ae(e,t={}){let a=t.shareScale===100?100:1e4,i=t.allowLocalDev===!0,n=[];for(let c of e){let l=E(c);if(!l)continue;let u=v(l.name??l.creatorName,120);if(!u)continue;let d=v(l.role,48)||"contributor",o=l.rightsSide==="master"||l.rightsSide==="composition"||l.rightsSide==="performance"||l.rightsSide==="unclassified"?l.rightsSide:void 0,p=0;if(typeof l.shareBps=="number"&&Number.isFinite(l.shareBps)?p=Math.round(l.shareBps):typeof l.shares=="number"&&Number.isFinite(l.shares)?p=Math.round(a===100?l.shares*100:l.shares):typeof l.sharePercent=="number"&&Number.isFinite(l.sharePercent)&&(p=Math.round(l.sharePercent*100)),p<0||p>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let h=C(l.cubiUrl??l.creatorCubiUrl,{allowLocalDev:i})??void 0;n.push({name:u,role:d,...o?{rightsSide:o}:{},shareBps:p,...h?{cubiUrl:h}:{}})}let r=t.splitState??(n.length>0?"complete":"unallocated");if(r!=="complete")return{splitState:r,splits:n,valid:!0};if(n.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let s=new Map;for(let c of n){let l=c.rightsSide??"default";s.set(l,(s.get(l)??0)+c.shareBps)}for(let[c,l]of s)if(l!==1e4)return{splitState:"unallocated",splits:n,valid:!1,reason:`split_pool_${c}_sum_${l}_expected_10000`};return{splitState:"complete",splits:n,valid:!0}}function nt(e,t={}){let a=E(e);if(!a)return null;let i=t.allowLocalDev===!0,n=L=>C(L,{allowLocalDev:i})??void 0,r=R(a.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),s=R(a.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),c=R(a.status,["live","vod","offline","coming_soon","preparing"],r==="live-channel"?"live":"vod"),l=v(a.title,200);if(!l)return null;let u=Array.isArray(a.sources)?a.sources:[],d=[];for(let L of u){let x=E(L);if(!x)continue;let P=C(x.url,{allowLocalDev:i});if(!P)continue;let D=R(x.type,["hls","mp4","m4a","opus"],P.includes(".m3u8")?"hls":"mp4");d.push({url:P,type:D,mimeType:Te(typeof x.mimeType=="string"?x.mimeType:void 0),label:v(x.label,48)||void 0})}let o=E(a.provenance)??{},p=Array.isArray(o.splits)?Ae(o.splits,{splitState:o.splitState==="complete"||o.splitState==="unallocated"||o.splitState==="dynamic"?o.splitState:void 0,allowLocalDev:i}):{splitState:r==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},h=R(o.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),f=L=>Ze(L)?L:void 0,k=Array.isArray(o.creators)?o.creators.map(L=>{let x=E(L);if(!x)return null;let P=v(x.name,120);return P?{name:P,did:f(x.did),url:n(x.url),role:v(x.role,48)||void 0,itemCount:typeof x.itemCount=="number"?x.itemCount:void 0}:null}).filter(L=>!!L):[],b=E(o.showrunner),w={c2paVerificationState:h,c2paSignerCn:v(o.c2paSignerCn,120)||void 0,c2paClaimGenerator:v(o.c2paClaimGenerator,120)||void 0,contentDid:f(o.contentDid),playlistDid:f(o.playlistDid),broadcasterDid:f(o.broadcasterDid),showrunner:b&&v(b.name,120)?{name:v(b.name,120),did:f(b.did),url:n(b.url),didVerified:!!b.didVerified}:void 0,creators:k,splitState:p.splitState,splits:p.splits},m=E(a.publicMode),S=E(a.epg);return{schemaVersion:1,kind:r,authStrategy:s,status:c,channelNumber:typeof a.channelNumber=="number"?a.channelNumber:void 0,slug:v(a.slug,64)||void 0,title:l,subtitle:v(a.subtitle,200)||void 0,sources:d,posterUrl:ie(a.posterUrl,i)?n(a.posterUrl):void 0,prerollUrl:n(a.prerollUrl),spriteVttUrl:n(a.spriteVttUrl),captions:Array.isArray(a.captions)?a.captions.map(L=>{let x=E(L);if(!x)return null;let P=n(x.src),D=v(x.srclang,16),A=v(x.label,64);return P&&D&&A?{src:P,srclang:D,label:A,default:!!x.default}:null}).filter(L=>L!==null):void 0,peaksUrl:n(a.peaksUrl),telemetryTrackUrl:n(a.telemetryTrackUrl),telemetryFormat:a.telemetryFormat==="ocme-telemetry/v1"||a.telemetryFormat==="ocme-telemetry-v1"||a.telemetryFormat==="gpx"||a.telemetryFormat==="gpmf"?a.telemetryFormat:void 0,publicMode:m?{allowPip:typeof m.allowPip=="boolean"?m.allowPip:!0,disableDownload:!!m.disableDownload,disableStageClickToPlay:!!m.disableStageClickToPlay}:void 0,provenance:w,epg:S?{nowPlaying:S.nowPlaying,upcoming:Array.isArray(S.upcoming)?S.upcoming:[]}:void 0}}var rt=/^#[0-9a-fA-F]{6}$/;function ne(e){if(typeof e!="string")return null;let t=e.trim();if(rt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let a=t[1],i=t[2],n=t[3];return`#${a}${a}${i}${i}${n}${n}`.toLowerCase()}return null}function De(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function st(e,t,a){let i=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0");return`#${i(e)}${i(t)}${i(a)}`}function X(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function we(e){let[t,a,i]=De(e);return .2126*X(t)+.7152*X(a)+.0722*X(i)}function xe(e,t){let a=we(e),i=we(t),n=Math.max(a,i),r=Math.min(a,i);return(n+.05)/(r+.05)}function Be(e,t="#090a10",a=4.5){let i=ne(e)??"#818cf8",n=ne(t)??"#090a10";if(xe(i,n)>=a)return i;let[r,s,c]=De(i),l=[244,246,251];for(let u=1;u<=40;u++){let d=u/40,o=st(r+(l[0]-r)*d,s+(l[1]-s)*d,c+(l[2]-c)*d);if(xe(o,n)>=a)return o}return"#818cf8"}function Y(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function I(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function re(e,t,a,i){return typeof e!="number"||!Number.isFinite(e)?i:Math.max(t,Math.min(a,e))}function F(e,t,a,i){return Math.round(re(e,t,a,i))}var lt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],ot=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,$e=/[\u0000-\u001f\u007f\s]/,ct=/^[a-zA-Z0-9._/-]+$/;function dt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(a=>a.length===0)||t.every(a=>ot.test(a))||/^\d+$/.test(e))}function Se(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||$e.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||dt(t))return!1;let a=t.split(".");if(a.length<2)return!1;let i=a[a.length-1]??"";return!(!/^[a-z]{2,}$/.test(i)||lt.some(n=>t===n||t.endsWith(`.${n}`)))}function _e(e,t={}){if(typeof e!="string")return null;let a=e.trim();if(!a||a.length>2048||$e.test(a))return null;let i;try{i=new URL(a)}catch{return null}if(t.allowLocalDev===!0&&(i.protocol==="http:"||i.protocol==="https:")&&(i.hostname==="127.0.0.1"||i.hostname==="localhost")){if(i.username!==""||i.password!=="")return null}else{if(i.protocol!=="https:"||i.username!==""||i.password!==""||i.port!==""&&i.port!=="443")return null;let n=/^https:\/\/([^/?#]+)/i.exec(a);if(!n)return null;let r=n[1]??"";if(r.includes("@"))return null;let s=r.replace(/:\d+$/,"").toLowerCase();if(!Se(s)||!Se(i.hostname)||i.hostname.endsWith(".ocmeregistry.com")&&(i.pathname.startsWith("/service-binding")||i.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?i.hash!==""||i.search!==""||i.pathname!=="/"&&i.pathname!==""?null:i.origin:i.toString()}function ut(e,t=!1){let a=_e(e,{allowLocalDev:t});if(!a)return!1;let i=new URL(a).pathname.toLowerCase();return!(i.endsWith(".svg")||i.endsWith(".svgz"))}function pt(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!ct.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var ht=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),mt={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},G={light:!1,...mt};function ee(e,t){return typeof e=="string"&&ht.has(e.trim())?e.trim():t}function W(e,t){return ne(e)??t}function gt(e){let t=!!e.light,a=W(e.background,G.background),i=W(e.panelBg,G.panelBg),n=(s,c=4.5)=>t?s:Be(s,i,c),r={light:t};for(let[s,c]of Object.entries(G))s!=="light"&&(r[s]=W(e[s],s==="chassis"?a:c));return r.panelBg=i,r.accent=n(r.accent,4.5),r.secondary=n(r.secondary,3.5),r.muted=n(r.muted,4.5),r.inkMeta=n(r.inkMeta,4.5),r.inkDomain=n(r.inkDomain,4.5),r.accentBright=W(e.accentBright,r.accent),r}function Oe(e,t={}){let a=I(e);if(!a||a.schemaVersion!==2&&a.version!==2)return null;let i=typeof a.id=="string"&&/^[a-z0-9-]{2,48}$/.test(a.id.trim())?a.id.trim():"",n=Y(a.name,80);if(!i||!n)return null;let r=t.enforceSourceKind??(a.sourceKind==="local-package"||a.sourceKind==="remote-https"?a.sourceKind:"remote-https"),s=I(a.core)??{},c=I(s.palette)??{},l=I(s.typography)??{},u=I(s.radii)??{},d=I(s.glass)??{},o;typeof s.logoUrl=="string"&&s.logoUrl.trim()&&(r==="local-package"?pt(s.logoUrl)&&(o=s.logoUrl.trim()):ut(s.logoUrl,t.allowLocalDev===!0)&&(o=_e(s.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let p;return r==="local-package"&&a.extensions&&typeof a.extensions=="object"&&a.extensions.omarchyDesktop&&(p={omarchyDesktop:a.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:r,id:i,name:n,subtitle:Y(a.subtitle,140)||void 0,author:Y(a.author,80)||void 0,core:{palette:gt(c),typography:{displayFamily:ee(l.displayFamily,"Inter"),bodyFamily:ee(l.bodyFamily,"Inter"),monoFamily:ee(l.monoFamily,"JetBrains Mono")},radii:{panelPx:F(u.panelPx,0,28,16),capsulePx:F(u.capsulePx,0,999,999),buttonPx:F(u.buttonPx,0,24,12)},glass:{blurPx:F(d.blurPx,0,32,18),saturatePct:F(d.saturatePct,100,220,160),panelAlpha:re(d.panelAlpha,.55,.98,.78),specularRimAlpha:re(d.specularRimAlpha,0,.45,.22)},...o?{logoUrl:o}:{}},...p?{extensions:p}:{}}}function z(e,t,a,i,n={}){return Oe({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:a,core:{palette:{...G,...i},typography:{displayFamily:n.displayFamily??"Inter",bodyFamily:n.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:n.panelPx??16,capsulePx:n.capsulePx??999,buttonPx:n.buttonPx??12},glass:{blurPx:n.blurPx??18,saturatePct:n.saturatePct??160,panelAlpha:n.panelAlpha??.78,specularRimAlpha:n.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var H={"ocme-liquid-glass":z("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":z("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":z("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:z("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":z("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function ke(e,t){if(!t)return e;let a=Be(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:a,accentBright:a,inkDomain:a}}}}var ft=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),yt=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),vt=new Set(["network","media","auth","manifest","ssrf","unknown"]),bt=/^[a-zA-Z0-9._:-]{1,128}$/,wt=/^[a-zA-Z0-9._-]{1,32}$/;function te(e,t,a){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(a,Math.round(e)))}function xt(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,a=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","errorCategory"]);for(let i of Object.keys(t))if(!a.has(i))return null;return t.schemaVersion!==1||!ft.has(t.event)||!yt.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!bt.test(t.targetId)||typeof t.playerVersion!="string"||!wt.test(t.playerVersion)||t.errorCategory!==void 0&&!vt.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:te(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:te(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:te(t.stalledMs,0,6e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function St(e,t={}){let a=C(e,{allowLocalDev:t.allowLocalDev===!0});if(!a)return null;let i={Accept:"application/json"};t.etag&&(i["If-None-Match"]=t.etag);let n=await fetch(a,{headers:i,signal:t.signal});if(n.status===304)return null;if(!n.ok)throw new Error(`Bootstrap HTTP ${n.status}`);let r=await n.json(),s=Array.isArray(r.channels)?r.channels:[],c=et(s.map(d=>at(d,{allowLocalDev:t.allowLocalDev})).filter(d=>!!d)),l=r.config?Pe(r.config,{allowLocalDev:t.allowLocalDev}):structuredClone(K),u={};if(r.tvGuideBySlug&&typeof r.tvGuideBySlug=="object")for(let[d,o]of Object.entries(r.tvGuideBySlug)){if(!o||typeof o!="object")continue;let p=o;u[d]={nowPlaying:p.nowPlaying,upcoming:Array.isArray(p.upcoming)?p.upcoming:[]}}return{channels:c,config:l,tvGuideBySlug:u,etag:n.headers.get("ETag")??void 0}}function Ce(e,t){let a=q(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":a?"live":"offline",channelNumber:e.channelNumber,slug:e.slug,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:a?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function Ee(e,t={}){let a=C(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!a)return null;let i=await fetch(a,{headers:{Accept:"application/json"},signal:t.signal});if(!i.ok)return null;let n=await i.json(),r=n.currentSlot&&typeof n.currentSlot=="object"?n.currentSlot:null,s=n.nextSlot&&typeof n.nextSlot=="object"?n.nextSlot:null,c=n.currentItem&&typeof n.currentItem=="object"?n.currentItem:null,l=n.attribution&&typeof n.attribution=="object"?n.attribution:null,u=(Array.isArray(n.currentProgram)?n.currentProgram:Array.isArray(l?.programItems)?l.programItems:[])[0],d={title:typeof u?.title=="string"&&u.title||typeof c?.title=="string"&&c.title||typeof r?.broadcastTitle=="string"&&r.broadcastTitle||e.name,creatorName:typeof u?.creatorName=="string"&&u.creatorName||typeof c?.creatorName=="string"&&c.creatorName||void 0,showName:typeof r?.broadcastTitle=="string"?r.broadcastTitle:void 0,startedAt:typeof r?.startTime=="string"?r.startTime:void 0,endsAt:typeof r?.endTime=="string"?r.endTime:void 0,startTimeMs:typeof r?.startTimeMs=="number"?r.startTimeMs:void 0,endTimeMs:typeof r?.endTimeMs=="number"?r.endTimeMs:void 0,durationSeconds:typeof r?.durationSeconds=="number"?r.durationSeconds:void 0,contentDid:typeof u?.contentDid=="string"?u.contentDid:void 0},o=s?[{title:typeof s.broadcastTitle=="string"&&s.broadcastTitle||"Up Next",startedAt:typeof s.startTime=="string"?s.startTime:void 0}]:[],p;if(l){let h=l.showrunner&&typeof l.showrunner=="object"?l.showrunner:null,f=Array.isArray(l.creators)?l.creators:[],k=Array.isArray(u?.splitContributors)?u.splitContributors:[],b=Ae(k,{splitState:k.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});p={c2paVerificationState:it(u?.c2paStatus,"registry"),contentDid:typeof u?.contentDid=="string"?u.contentDid:void 0,playlistDid:typeof l.playlistDid=="string"?l.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:h&&typeof h.name=="string"?{name:h.name,did:typeof h.showrunnerDid=="string"?h.showrunnerDid:void 0,url:C(h.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!h.showrunnerDid}:void 0,creators:f.map(w=>typeof w.name=="string"?{name:w.name,did:typeof w.creatorDid=="string"?w.creatorDid:void 0,url:C(w.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof w.role=="string"?w.role:void 0,itemCount:typeof w.itemCount=="number"?w.itemCount:void 0}:null).filter(w=>!!w),splitState:b.splitState,splits:b.splits}}return{nowPlaying:d,upcoming:o,provenance:p,channelMode:typeof n.channelMode=="string"?n.channelMode:void 0,isGoLive:!!n.goLive}}function kt(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var Ct={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}};function Et(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1,a=/^((?!chrome|android).)*safari/i.test(e);return!t&&!a?!1:!!document.createElement("video").canPlayType("application/vnd.apple.mpegurl")}var Lt=class{media;callbacks;hls=null;hlsCtor=null;currentOptions=null;recoveryCount=0;retryTimer=null;watchdogTimer=null;retryAttempt=0;codecRecoveryStep=0;lastCodecRecoveryMs=0;pendingBoundaryRecovery=!1;lastProgressTime=0;lastProgressAt=0;disposed=!1;constructor(e,t){this.media=e,this.callbacks=t,this.bindMediaListeners()}bindMediaListeners(){this.media.addEventListener("playing",()=>{this.callbacks.onBuffering(!1),this.callbacks.onPlaying(),this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now()}),this.media.addEventListener("waiting",()=>{this.callbacks.onBuffering(!0),this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0)}),this.media.addEventListener("timeupdate",()=>{this.callbacks.onTimeUpdate(this.media.currentTime||0,Number.isFinite(this.media.duration)?this.media.duration:0),this.media.currentTime!==this.lastProgressTime&&(this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now()),this.emitStats(),this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0)}),this.media.addEventListener("error",()=>{let e=this.media.error?.code;this.callbacks.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)})}async load(e){this.teardownPlayback(),this.currentOptions=e,this.retryAttempt=0,this.codecRecoveryStep=0,this.lastCodecRecoveryMs=0,this.pendingBoundaryRecovery=!1;let t=C(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!t){this.callbacks.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.media.muted=e.muted,this.media.setAttribute("playsinline",""),this.media.setAttribute("webkit-playsinline","true"),this.media.setAttribute("x-webkit-airplay","allow"),e.type!=="hls"){let a=Te(e.mimeType);a&&this.media.setAttribute("data-ocme-mime",a),this.media.src=t,this.media.load(),e.autoplay&&await this.tryAutoplay();return}if(Et()){this.media.src=t,this.media.load(),this.startWatchdog(),e.autoplay&&await this.tryAutoplay();return}try{let a=await import("/v1/assets/hls-1cdeb2c8f7.js");if(this.disposed)return;let i=a.default;if(this.hlsCtor=i,!i.isSupported()){this.media.src=t,e.autoplay&&await this.tryAutoplay();return}let n=e.allowLocalDev===!0,r=i.DefaultConfig.loader;class s extends r{load(o,p,h){if(!C(o.url,{allowLocalDev:n})){h.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},o,null,this.stats);return}let f={...h,onSuccess:(k,b,w,m)=>{let S=k.url||w.url;if(S&&!C(S,{allowLocalDev:n})){h.onError({code:403,text:"Blocked unsafe redirected HLS URL"},w,m,b);return}h.onSuccess(k,b,w,m)}};super.load(o,p,f)}}let c=!!(e.workerPath&&(e.workerPath.startsWith("/")||C(e.workerPath,{allowLocalDev:n}))),l=e.hlsOverrides??{},u=new i({autoStartLoad:!1,enableWorker:c,...c&&e.workerPath?{workerPath:e.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:e.isLive,liveSyncDurationCount:l.liveSyncDurationCount??3,liveMaxLatencyDurationCount:l.liveMaxLatencyDurationCount??10,maxBufferLength:l.maxBufferLength??30,maxMaxBufferLength:l.maxMaxBufferLength??60,backBufferLength:l.backBufferLength??30,capLevelToPlayerSize:l.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:l.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:s});this.hls=u,u.attachMedia(this.media),u.loadSource(t),u.on(i.Events.MANIFEST_PARSED,(d,o)=>{let p=o.levels.map((h,f)=>({index:f,height:h.height||1080,bitrate:h.bitrate||0}));this.callbacks.onLevels(p,u.currentLevel),u.startLoad(e.isLive?-1:0),e.autoplay&&this.tryAutoplay()}),u.on(i.Events.LEVEL_SWITCHED,(d,o)=>{let p=u.levels.map((h,f)=>({index:f,height:h.height||1080,bitrate:h.bitrate||0}));this.callbacks.onLevels(p,o.level),this.emitStats()}),u.on(i.Events.ERROR,(d,o)=>{if(o.response?.code===403){this.scheduleManifestRejoin("Segment signature expired (403); refreshing manifest");return}if(o.details==="bufferAppendError"||o.details==="bufferAddCodecError"||o.details==="fragParsingError"){this.pendingBoundaryRecovery=!0;let{ahead:p}=this.getBufferAhead();if(p>.35)return;this.recoverCodecTransition(!0);return}if(o.details==="bufferStalledError"&&this.pendingBoundaryRecovery){this.recoverCodecTransition(!0);return}if(o.fatal){if(o.type===i.ErrorTypes.MEDIA_ERROR){this.recoverCodecTransition();return}if(o.type===i.ErrorTypes.NETWORK_ERROR){this.scheduleManifestRejoin(`Network error (${o.details})`);return}this.callbacks.onError("ERR_HLS_FATAL",`Fatal HLS error: ${o.details}`,!0)}}),this.startWatchdog()}catch(a){this.callbacks.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async tryAutoplay(){try{await this.media.play()}catch(e){if(e?.name==="NotAllowedError"&&!this.media.muted){this.media.muted=!0,this.callbacks.onAutoplayBlocked();try{await this.media.play()}catch{}}}}getBufferAhead(){let e=this.media.currentTime||0;try{let t=this.media.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let i=0;i<t.length;i++)if(e>=t.start(i)-.1&&e<=t.end(i)+.1){let n=t.end(i);return{ahead:Math.max(0,n-e),bufferedEnd:n}}let a=t.end(t.length-1);return{ahead:Math.max(0,a-e),bufferedEnd:a}}catch{return{ahead:0,bufferedEnd:e}}}recoverCodecTransition(e=!1){if(!this.hls||!this.currentOptions)return;let t=Date.now();if(!(!(e&&this.getBufferAhead().ahead<.25)&&t-this.lastCodecRecoveryMs<2500)){if(this.lastCodecRecoveryMs=t,this.recoveryCount++,this.codecRecoveryStep++,this.callbacks.onRecovering("Recovering stream codec boundary"),e&&this.hlsCtor){this.pendingBoundaryRecovery=!1;let{bufferedEnd:a}=this.getBufferAhead(),i=Math.max(this.media.currentTime||0,a)+.15,n=this.hls;n.once(this.hlsCtor.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.hls!==n||this.disposed||(this.media.currentTime=i,n.startLoad(i),this.tryAutoplay())})}),n.recoverMediaError();return}this.codecRecoveryStep===1?this.hls.recoverMediaError():this.codecRecoveryStep===2?(this.hls.swapAudioCodec(),this.hls.recoverMediaError()):this.codecRecoveryStep<=4?this.scheduleManifestRejoin("Resetting pipeline after codec transition"):this.callbacks.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}scheduleManifestRejoin(e){if(this.disposed||!this.currentOptions||this.retryTimer)return;if(this.retryAttempt>=6){this.callbacks.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=Math.min(16e3,1e3*Math.pow(2,this.retryAttempt));this.retryAttempt++,this.recoveryCount++,this.callbacks.onRecovering(e),this.retryTimer=setTimeout(()=>{this.retryTimer=null,!(this.disposed||!this.currentOptions)&&(this.hls?(this.hls.loadSource(this.currentOptions.url),this.hls.startLoad(this.currentOptions.isLive?-1:0)):(this.media.src=this.currentOptions.url,this.media.load()))},t)}startWatchdog(){this.watchdogTimer&&clearInterval(this.watchdogTimer),this.lastProgressAt=Date.now(),this.watchdogTimer=setInterval(()=>{!this.currentOptions?.isLive||this.media.paused||Date.now()-this.lastProgressAt>8e3&&this.hls&&(this.lastProgressAt=Date.now(),this.hls.startLoad(-1))},2e3)}jumpToLiveEdge(){this.hls&&typeof this.hls.liveSyncPosition=="number"&&(this.media.currentTime=this.hls.liveSyncPosition,this.hls.startLoad(-1))}setQualityLevel(e){this.hls&&(this.hls.currentLevel=e)}handleOnline(){this.currentOptions&&(this.retryAttempt=0,this.hls?(this.hls.loadSource(this.currentOptions.url),this.hls.startLoad(this.currentOptions.isLive?-1:0)):this.media.load())}handleVisibilityChange(e){!this.hls||!this.currentOptions?.isLive||e&&!this.media.paused&&this.hls.startLoad(-1)}emitStats(){let e=0;try{let r=this.media.buffered;for(let s=0;s<r.length;s++)if(this.media.currentTime>=r.start(s)&&this.media.currentTime<=r.end(s)){e=Math.max(0,Math.round((r.end(s)-this.media.currentTime)*10)/10);break}}catch{}let t=null;if(this.hls?.playingDate instanceof Date)t=this.hls.playingDate.getTime();else if(typeof this.media.getStartDate=="function"){let r=this.media.getStartDate();r instanceof Date&&!Number.isNaN(r.getTime())&&(t=r.getTime()+this.media.currentTime*1e3)}let a=this.hls&&this.hls.currentLevel>=0?this.hls.levels[this.hls.currentLevel]:void 0,i=this.media,n=i.videoWidth&&i.videoHeight?`${i.videoWidth}x${i.videoHeight}`:a?`${a.width}x${a.height}`:void 0;this.callbacks.onStatsUpdate({codec:a?`${a.videoCodec||"avc1"} / ${a.audioCodec||"mp4a"}`:void 0,resolution:n,bitrateKbps:a?Math.round(a.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.recoveryCount})}teardownPlayback(){this.pendingBoundaryRecovery=!1,this.retryTimer&&(clearTimeout(this.retryTimer),this.retryTimer=null),this.watchdogTimer&&(clearInterval(this.watchdogTimer),this.watchdogTimer=null),this.hls&&(this.hls.destroy(),this.hls=null),this.media.removeAttribute("src"),this.media.load()}dispose(){this.disposed=!0,this.teardownPlayback()}},Mt=class{active=null;participants=new Map;register(e){this.participants.set(e.id,e)}unregister(e){this.participants.delete(e),this.active?.id===e&&(this.active=null,this.clearMediaSession())}claimActive(e){let t=this.participants.get(e);t&&(this.active&&this.active.id!==e&&this.active.pauseFromCoordinator(),this.active=t,this.syncMediaSession(t))}updateMetadata(e){this.active?.id===e&&this.syncMediaSession(this.active)}syncMediaSession(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let a=t.mediaSession,i=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:i.title,artist:i.artist,album:i.album??"OCME Broadcast Network",artwork:i.artworkUrl?[{src:i.artworkUrl,sizes:"512x512",type:"image/webp"}]:[]}));try{a.setActionHandler("play",i.onPlay),a.setActionHandler("pause",i.onPause),a.setActionHandler("previoustrack",i.onPrev??null),a.setActionHandler("nexttrack",i.onNext??null),a.setActionHandler("seekbackward",!i.isLive&&i.onSeekBy?()=>i.onSeekBy(-10):null),a.setActionHandler("seekforward",!i.isLive&&i.onSeekBy?()=>i.onSeekBy(10):null)}catch{}}clearMediaSession(){let e=typeof navigator<"u"?navigator:void 0;if(!(!e||!("mediaSession"in e)))try{e.mediaSession.metadata=null}catch{}}},B=new Mt,Pt=class{endpoint;allowLocalDev;lastEventAt=new Map;constructor(e,t=!1){this.allowLocalDev=t,this.endpoint=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?C(e,{allowLocalDev:this.allowLocalDev}):null}report(e){if(!this.endpoint||typeof fetch!="function")return;let t=Date.now(),a=`${e.event}:${e.targetId}`,i=this.lastEventAt.get(a)??0;if(e.event==="stall"&&t-i<6e4||e.event==="heartbeat"&&t-i<3e4)return;this.lastEventAt.set(a,t);let n=xt({schemaVersion:1,...e});if(!n)return;let r=JSON.stringify(n);r.length>4096||fetch(this.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:r,keepalive:!0}).catch(()=>{})}},Tt=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function N(e,t=160){return typeof e!="string"?"":e.replace(Tt,"").trim().slice(0,t)}var At=class{registeredNames=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let a=navigator.modelContext;if(!a||typeof a.registerTool!="function")return;let i=n=>{a.registerTool(n),this.registeredNames.push(n.name)};i({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let n=t.getStateSnapshot();return{isPlaying:n.isPlaying,currentTimeSec:n.currentTimeSec,durationSec:n.durationSec,muted:n.muted,captionsEnabled:n.captionsEnabled,isLive:n.isLive}}}),i({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let n=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:N(n.title,160),channelSlug:N(n.channelSlug,64),c2paVerificationState:n.c2paVerificationState}}}),i({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let n=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:n.creators.slice(0,16).map(r=>({name:N(r.name,80),role:N(r.role,40)})),splits:n.splits.slice(0,24).map(r=>({name:N(r.name,80),role:N(r.role,40),shareBps:r.shareBps}))}}}),e==="transport"&&i({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:n,value:r})=>(n==="play"?t.play():n==="pause"?t.pause():n==="seek"&&typeof r=="number"?t.seek(r):n==="setMuted"&&typeof r=="boolean"?t.setMuted(r):n==="setCaptions"&&typeof r=="boolean"&&t.setCaptions(r),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.registeredNames=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.registeredNames)try{e.unregisterTool(t)}catch{}this.registeredNames=[]}},se="0.1.0-beta.1",Dt=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;media=null;engine=null;listeners=new Set;telemetry;webmcp=new At;allowLocalDev;workerPath;zapTimer=null;nowPlayingTimer=null;manifestGen=0;tvGuideBySlug={};onlineHandler=()=>this.engine?.handleOnline();visHandler=()=>{typeof document<"u"&&this.engine?.handleVisibilityChange(document.visibilityState==="visible")};state;constructor(e={}){this.allowLocalDev=!!e.allowLocalDev,this.workerPath=e.workerPath,this.telemetry=new Pt(null,this.allowLocalDev);let t=H[e.skinId??"ocme-liquid-glass"]??H["ocme-liquid-glass"];this.state={ready:!1,mode:e.mode??"cinema",locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:e.mode==="hero-ambient"||e.mode==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:e.mode==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(K),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null}}getState(){return this.state}getLabels(){return Ct[this.state.locale]}subscribe(e){return this.listeners.add(e),e(this.state),()=>this.listeners.delete(e)}patch(e){this.state={...this.state,...e};for(let t of this.listeners)t(this.state)}attachMedia(e){this.media=e,this.engine?.dispose(),this.engine=new Lt(e,{onPlaying:()=>{this.patch({isPlaying:!0,isBuffering:!1,error:null}),e.muted||B.claimActive(this.instanceId),B.updateMetadata(this.instanceId),this.state.manifest&&this.telemetry.report({event:"startup",surfaceMode:this.state.mode,targetType:this.state.manifest.kind==="live-channel"?"channel":"work",targetId:this.state.manifest.slug||this.state.manifest.provenance.contentDid||"unknown",playerVersion:se})},onBuffering:t=>this.patch({isBuffering:t}),onTimeUpdate:(t,a)=>this.patch({currentTimeSec:t,durationSec:a}),onLevels:(t,a)=>this.patch({levels:t,currentLevel:a}),onAutoplayBlocked:()=>this.patch({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.patch({isBuffering:!0}),onError:(t,a,i)=>{this.patch({error:{code:t,message:a,fatal:i},isBuffering:!1}),this.state.manifest&&this.telemetry.report({event:"error",surfaceMode:this.state.mode,targetType:this.state.manifest.kind==="live-channel"?"channel":"work",targetId:this.state.manifest.slug||this.state.manifest.provenance.contentDid||"unknown",playerVersion:se,errorCategory:t.includes("SSRF")?"ssrf":t.includes("AUTH")?"auth":"media"})},onStatsUpdate:t=>{let a=kt(t.playingDateMs);this.patch({stats:t,liveLagSec:a})}}),B.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",artist:this.state.manifest?.epg?.nowPlaying?.creatorName||this.state.activeChannel?.name||"OCME Network",artworkUrl:this.state.manifest?.posterUrl,isLive:this.state.isLive,onPlay:()=>this.play(),onPause:()=>this.pause(),onPrev:this.state.channels.length>1?()=>void this.prevChannel():void 0,onNext:this.state.channels.length>1?()=>void this.nextChannel():void 0,onSeekBy:t=>this.seek(Math.max(0,this.state.currentTimeSec+t))})}),typeof window<"u"&&(window.addEventListener("online",this.onlineHandler),document.addEventListener("visibilitychange",this.visHandler)),this.patch({ready:!0}),this.state.manifest&&this.loadManifest(this.state.manifest)}setMode(e){this.patch({mode:e,aspectMode:e==="hero-ambient"?"cover":"contain"})}setLocale(e){this.patch({locale:e})}setConfig(e){let t=Pe(e,{allowLocalDev:this.allowLocalDev});this.telemetry.setEndpoint(t.telemetryEndpoint),this.patch({config:t}),this.syncWebMcp(t.features.webmcp)}setSkin(e){let t=null;typeof e=="string"?t=H[e]??H["ocme-liquid-glass"]:t=Oe(e,{allowLocalDev:this.allowLocalDev,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.state.activeChannel?.branding.accentColor&&(t=ke(t,this.state.activeChannel.branding.accentColor)),this.patch({skin:t}))}setChannels(e){this.patch({channels:e})}async loadBootstrap(e,t){let a=this.manifestGen,i=await St(e,{allowLocalDev:this.allowLocalDev});if(!i)return this.state.channels;if(this.setConfig(i.config),this.setChannels(i.channels),this.tvGuideBySlug=i.tvGuideBySlug,a===this.manifestGen){if(t)await this.tuneChannel(t);else if(!this.state.activeChannel&&i.channels.length>0){let n=i.channels.find(q)??i.channels[0];await this.tuneChannel(n.slug)}}return i.channels}async tuneChannel(e){let t=this.state.channels.find(s=>typeof e=="number"?s.channelNumber===e:s.slug===e||String(s.channelNumber)===e);if(!t){this.patch({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}if(this.state.config.killSwitch.global||this.state.config.killSwitch.disabledChannels?.includes(t.slug)){this.patch({activeChannel:t,error:{code:"ERR_CHANNEL_DISABLED",message:this.state.config.killSwitch.reason||"Channel temporarily unavailable",fatal:!0}}),this.engine?.teardownPlayback();return}let a=this.tvGuideBySlug[t.slug],i=Ce(t,a),n=this.state.skin.id==="channel-brand"?ke(H["channel-brand"],t.branding.accentColor):this.state.skin;this.showZapBanner({displayNumber:t.displayNumber,title:t.name,subtitle:a?.nowPlaying?.title||t.tagline,isLive:q(t)}),this.patch({activeChannel:t,peekingChannel:null,peekingManifest:null,skin:n,error:null}),await this.loadManifest(i,{fromChannel:t});let r=this.manifestGen;this.refreshActiveNowPlaying(t,r),this.startNowPlayingPolling(t,r)}async loadManifest(e,t){this.manifestGen++,!t?.fromChannel&&this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);let a=nt(e,{allowLocalDev:this.allowLocalDev});if(!a){this.patch({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(a.provenance.contentDid&&this.state.config.killSwitch.disabledWorks?.includes(a.provenance.contentDid)){this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,error:{code:"ERR_WORK_DISABLED",message:this.state.config.killSwitch.reason||"Work unavailable",fatal:!0}}),this.engine?.teardownPlayback();return}if(a.authStrategy==="omarchy-sentinel-session"){this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,isLive:a.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let i=a.sources[0],n=a.kind==="live-channel",r=!n&&a.status==="vod",s=this.state.config.autoplayPolicy!=="user-gesture",c=this.state.muted||this.state.config.autoplayPolicy==="muted-autoplay"||this.state.mode==="hero-ambient";if(this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,isLive:n,seekable:r,muted:c,error:null,levels:[]}),a.status==="coming_soon"||a.status==="offline"||a.status==="preparing"||!i){this.engine?.teardownPlayback();return}this.engine&&await this.engine.load({url:i.url,type:i.type,mimeType:i.mimeType,isLive:n,autoplay:s,muted:c,workerPath:this.workerPath,allowLocalDev:this.allowLocalDev,hlsOverrides:this.state.config.hlsOverrides})}async peekChannel(e){if(!e){this.patch({peekingChannel:null,peekingManifest:null});return}let t=this.state.channels.find(n=>n.slug===e);if(!t)return;let a=Ce(t,this.tvGuideBySlug[t.slug]);this.patch({peekingChannel:t,peekingManifest:a});let i=await Ee(t,{allowLocalDev:this.allowLocalDev}).catch(()=>null);i&&this.state.peekingChannel?.slug===e&&this.patch({peekingManifest:{...a,provenance:i.provenance??a.provenance,epg:{nowPlaying:i.nowPlaying,upcoming:i.upcoming}}})}async refreshActiveNowPlaying(e,t){let a=t??this.manifestGen,i=await Ee(e,{allowLocalDev:this.allowLocalDev}).catch(()=>null);!i||a!==this.manifestGen||this.state.activeChannel?.slug!==e.slug||!this.state.manifest||(this.patch({manifest:{...this.state.manifest,provenance:i.provenance??this.state.manifest.provenance,epg:{nowPlaying:i.nowPlaying,upcoming:i.upcoming}}}),B.updateMetadata(this.instanceId))}startNowPlayingPolling(e,t){this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=setInterval(()=>{if(t!==this.manifestGen||this.state.activeChannel?.slug!==e.slug){this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.refreshActiveNowPlaying(e,t)},15e3)}showZapBanner(e){this.zapTimer&&clearTimeout(this.zapTimer),this.patch({zapBanner:e}),this.zapTimer=setTimeout(()=>{this.patch({zapBanner:null})},2200)}play(){this.media&&(this.media.muted||B.claimActive(this.instanceId),this.media.play().catch(()=>{this.patch({autoplayBlocked:!0,muted:!0})}))}pause(){this.media?.pause(),this.patch({isPlaying:!1})}togglePlay(){this.media?.paused?this.play():this.pause()}setMuted(e){this.media&&(this.media.muted=e),this.patch({muted:e,autoplayBlocked:e?this.state.autoplayBlocked:!1}),!e&&this.state.isPlaying&&B.claimActive(this.instanceId)}toggleMute(){this.setMuted(!this.state.muted)}setVolume(e){let t=Math.max(0,Math.min(1,e));this.media&&(this.media.volume=t,t>0&&this.media.muted&&(this.media.muted=!1)),this.patch({volume:t,muted:t===0,autoplayBlocked:!1})}seek(e){!this.media||!this.state.seekable||(this.media.currentTime=Math.max(0,Math.min(this.state.durationSec||e,e)))}seekBy(e){this.state.seekable&&this.seek(this.state.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.patch({currentLevel:e})}toggleAspectMode(){this.patch({aspectMode:this.state.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){if(this.media)for(let t=0;t<this.media.textTracks.length;t++){let a=this.media.textTracks[t];a&&(a.kind==="captions"||a.kind==="subtitles")&&(a.mode=e?"showing":"disabled")}this.patch({captionsEnabled:e})}setShortcutsEnabled(e){this.patch({shortcutsEnabled:e})}async nextChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(a=>a.slug===this.state.activeChannel?.slug),t=this.state.channels[(e+1)%this.state.channels.length];await this.tuneChannel(t.slug)}async prevChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(a=>a.slug===this.state.activeChannel?.slug),t=this.state.channels[(e-1+this.state.channels.length)%this.state.channels.length];await this.tuneChannel(t.slug)}syncWebMcp(e){this.webmcp.sync(e,{getStateSnapshot:()=>({isPlaying:this.state.isPlaying,currentTimeSec:this.state.currentTimeSec,durationSec:this.state.durationSec,muted:this.state.muted,captionsEnabled:this.state.captionsEnabled,isLive:this.state.isLive,title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",channelSlug:this.state.activeChannel?.slug,c2paVerificationState:this.state.manifest?.provenance.c2paVerificationState??"none",creators:this.state.manifest?.provenance.creators??[],splits:this.state.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}dispose(){this.zapTimer&&clearTimeout(this.zapTimer),this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),typeof window<"u"&&(window.removeEventListener("online",this.onlineHandler),document.removeEventListener("visibilitychange",this.visHandler)),this.webmcp.unregisterAll(),B.unregister(this.instanceId),this.engine?.dispose(),this.listeners.clear()}};function Bt(e){if(!e||typeof Element>"u")return!1;let t=e,a=t.tagName?.toUpperCase();return!!(a==="INPUT"||a==="TEXTAREA"||a==="SELECT"||t.isContentEditable)}function $t(e,t,a){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return a.escape(),!0;if(Bt(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),a.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let i=e.key.toLowerCase();return i===" "||i==="k"?(e.preventDefault(),a.togglePlay(),!0):i==="m"?(e.preventDefault(),a.toggleMute(),!0):i==="f"?(e.preventDefault(),a.toggleFullscreen(),!0):i==="c"?(e.preventDefault(),a.toggleCaptions(),!0):i==="i"?(e.preventDefault(),a.toggleStats(),!0):i==="g"?(e.preventDefault(),a.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),a.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),a.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),a.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),a.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),a.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),a.prevChannel(),!0):/^[1-9]$/.test(i)?(e.preventDefault(),a.dialChannel(Number(i)),!0):!1}function Le(e){let t=e.trim().split(":");if(t.length===2){let a=parseFloat(t[0]??"0"),i=parseFloat(t[1]??"0");return a*60+i}if(t.length===3){let a=parseFloat(t[0]??"0"),i=parseFloat(t[1]??"0"),n=parseFloat(t[2]??"0");return a*3600+i*60+n}return 0}function _t(e,t){let a=[],i=e.replace(/\r/g,"").split(`
`),n=0;for(;n<i.length;){let r=(i[n]??"").trim();if(r.includes("-->")){let[s,c]=r.split("-->"),l=Le(s??""),u=Le(c??""),d=(i[n+1]??"").trim(),[o,p]=d.split("#xywh=");if(o&&p){let h=p.split(",").map(f=>parseInt(f,10));if(h.length===4&&h.every(f=>Number.isFinite(f)&&f>=0)){let f=o;try{f=new URL(o,t).toString()}catch{}a.push({startSec:l,endSec:u,imageUrl:f,x:h[0],y:h[1],w:h[2],h:h[3]})}}n+=2;continue}n++}return a}function Ot(e,t){for(let a of e)if(t>=a.startSec&&t<a.endSec)return a;return e[e.length-1]??null}function It(e,t,a,i=8){let n=Math.max(0,Math.min(1,e))*t,r=a/2,s=i,c=Math.max(i,t-a-i);return Math.max(s,Math.min(c,n-r))}var M='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',y={play:`<svg ${M}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${M}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${M}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${M}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${M}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${M}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,guide:`<svg ${M}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${M}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,stats:`<svg ${M}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,captions:`<svg ${M}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${M}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${M}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${M}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${M}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${M}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function Nt(e){let t=e.core.palette,a=e.core.typography,i=e.core.radii,n=e.core.glass,r={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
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
  --_skin-font-sans: var(--ocme-font-sans, ${r[a.bodyFamily]??r.Inter});
  --_skin-font-display: var(--ocme-font-display, ${r[a.displayFamily]??r.Inter});
  --_skin-font-mono: var(--ocme-font-mono, ${r[a.monoFamily]??r["JetBrains Mono"]});
  --_skin-radius-panel: ${i.panelPx}px;
  --_skin-radius-capsule: ${i.capsulePx}px;
  --_skin-radius-btn: ${i.buttonPx}px;
  --_skin-glass-blur: ${n.blurPx}px;
  --_skin-glass-sat: ${n.saturatePct}%;
  --_skin-glass-alpha: ${n.panelAlpha};
  --_skin-rim-alpha: ${n.specularRimAlpha};
}`}var Ut=`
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
.stage.mode-hero-ambient {
  aspect-ratio: auto;
  min-height: 360px;
  border-radius: 0;
}
.stage.mode-embed {
  min-height: 180px;
}
.stage.mode-mini-dock {
  position: fixed;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px));
  width: min(390px, calc(100vw - 24px));
  height: auto;
  aspect-ratio: auto;
  z-index: 9990;
  border-radius: var(--_skin-radius-panel, 16px);
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: 0 22px 60px rgba(0,0,0,0.65);
}
.stage.mode-audio-card {
  aspect-ratio: auto;
  min-height: 144px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(145deg, rgba(14,16,26,0.96), rgba(9,10,16,0.98));
  border: 1px solid rgba(255,255,255,0.14);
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
  height: 28%;
  background: linear-gradient(
    to bottom,
    rgba(4,5,10,0.88) 0%,
    rgba(4,5,10,0.72) 26%,
    rgba(4,5,10,0.42) 55%,
    rgba(4,5,10,0.14) 80%,
    rgba(4,5,10,0) 100%
  );
}
.scrim-bottom {
  bottom: 0;
  height: 36%;
  background: linear-gradient(
    to top,
    rgba(4,5,10,0.88) 0%,
    rgba(4,5,10,0.72) 28%,
    rgba(4,5,10,0.42) 58%,
    rgba(4,5,10,0.14) 82%,
    rgba(4,5,10,0) 100%
  );
}
.hud-visible .scrim-top,
.hud-visible .scrim-bottom {
  opacity: 1;
}
.glass {
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.78));
  backdrop-filter: blur(var(--_skin-glass-blur, 18px)) saturate(var(--_skin-glass-sat, 160%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 18px)) saturate(var(--_skin-glass-sat, 160%));
  border: 1px solid rgba(255,255,255,0.14);
  box-shadow: inset 0 1px 0 rgba(255,255,255,var(--_skin-rim-alpha, 0.22)), 0 10px 30px rgba(0,0,0,0.42);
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
  pointer-events: none;
  transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 4;
}
.hud-visible .hud {
  opacity: 1;
  pointer-events: auto;
}
.top-whisper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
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
}
.unmute-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  pointer-events: auto;
}
.tap-unmute {
  position: relative;
  z-index: 6;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: rgba(14, 16, 26, 0.88);
  border: 1px solid var(--_accent);
  color: #f3f5f8;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  pointer-events: auto;
}
.tap-unmute:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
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
}
.scrub-wrap.readonly {
  cursor: default;
}
.scrub-track {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.2);
  overflow: hidden;
  transition: height 150ms ease;
}
.scrub-wrap:not(.readonly):hover .scrub-track {
  height: 6px;
}
.scrub-fill {
  height: 100%;
  width: 0%;
  background: var(--_accent);
  border-radius: 999px;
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
  display: none;
}
.sprite-tip.visible {
  display: block;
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
.zap-osd {
  position: absolute;
  top: 68px;
  left: 18px;
  z-index: 6;
  padding: 10px 14px;
  border-radius: 14px;
  display: none;
  flex-direction: column;
  gap: 2px;
  max-width: min(80cqi, 360px);
}
.zap-osd.visible {
  display: flex;
}
.stats-hud {
  position: absolute;
  top: 68px;
  right: 18px;
  z-index: 6;
  padding: 12px 14px;
  border-radius: 14px;
  font-family: var(--_skin-font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  line-height: 1.55;
  display: none;
  min-width: 240px;
}
.stats-hud.visible {
  display: block;
}
.drawer {
  position: absolute;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: 360px;
  max-width: calc(100% - 24px);
  z-index: 10;
  border-radius: var(--_radius);
  padding: 14px;
  display: none;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}
.drawer.open {
  display: flex;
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
.zap-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.zap-title {
  font-size: 14px;
}
.zap-sub {
  font-size: 12px;
  color: var(--_skin-meta);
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
  background: rgba(4, 5, 10, 0.7);
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding-top: 48px;
}
.palette-modal.open {
  display: flex;
}
.palette-box {
  width: min(460px, calc(100% - 24px));
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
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
.mini-bar {
  display: none;
  padding: 10px 12px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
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
  height: 150px;
  aspect-ratio: 16 / 9;
}
.audio-ui {
  display: none;
  flex-direction: column;
  gap: 12px;
}
.stage.mode-audio-card .audio-ui {
  display: flex;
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
@container ocme-stage (max-width: 480px) {
  .volume-slider, .btn-label, .desktop-only {
    display: none;
  }
  .whisper-pill {
    max-width: 58cqi;
    padding: 4px 8px;
  }
}
@container ocme-stage (max-width: 639px) {
  .volume-slider, .btn-label {
    display: none;
  }
  .drawer {
    top: auto;
    left: 8px;
    right: 8px;
    bottom: 8px;
    width: auto;
    max-width: none;
    height: 72%;
  }
}
@container ocme-stage (min-width: 640px) and (max-width: 767px) {
  .drawer {
    top: auto;
    left: 12px;
    right: 12px;
    bottom: 12px;
    width: auto;
    max-width: none;
    height: 68%;
  }
}
@container ocme-stage (min-width: 768px) and (max-width: 1023px) {
  .drawer {
    width: clamp(280px, 44cqi, 340px);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .glass {
    background: rgba(14, 16, 26, 0.95);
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
`,Rt=globalThis.HTMLElement??class{},j=null;function Ft(){return typeof CSSStyleSheet>"u"?null:(j||(j=new CSSStyleSheet,j.replaceSync(Ut)),j)}function g(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function $(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),a=Math.floor(t/60),i=t%60;return`${a}:${String(i).padStart(2,"0")}`}var zt=class extends Rt{static get observedAttributes(){return["mode","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;drawerOpen=!1;drawerTab="guide";statsOpen=!1;paletteOpen=!1;paletteQuery="";miniDismissed=!1;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";stageEl;videoEl;zapCanvas;posterImg;tapUnmuteBtn;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;statsHudEl;drawerEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;audioUiEl;qualitySelectEl;captionsBtn;fitBtn;pipBtn;fsBtn;guideBtn;provBtn;statsBtn;goLiveBtn;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}disconnectedCallback(){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}attributeChangedCallback(e,t,a){this.controller&&(e==="mode"&&a?this.controller.setMode(a):e==="skin"&&a?this.controller.setSkin(a):e==="locale"&&(a==="en"||a==="es")?this.controller.setLocale(a):e==="channel"&&a?this.controller.tuneChannel(a):e==="shortcuts"?this.controller.setShortcutsEnabled(a!=="off"&&a!=="false"):e==="webmcp"&&(a==="off"||a==="readonly"||a==="transport")?this.controller.syncWebMcp(a):e==="bootstrap-url"&&a&&this.controller.loadBootstrap(a,this.getAttribute("channel")??void 0))}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){this.ensureController(),this.controller.setSkin(e)}set mode(e){this.ensureController(),this.controller.setMode(e)}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(a=>{let i=a.some(n=>n.isIntersecting);this.controller?.getState().mode==="mini-dock"&&(this.stageEl.style.display=i||this.miniDismissed?"none":"block")}),this.sentinelObserver.observe(t))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("locale")||"en",a=this.getAttribute("skin")||"ocme-liquid-glass",i=this.getAttribute("worker-path")||void 0,n=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";this.controller=new Dt({mode:e,locale:t,skinId:a,workerPath:i,allowLocalDev:n}),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(r=>this.renderState(r))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:se},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=Ft();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]),e.innerHTML=`
      <div class="stage mode-cinema hud-visible" part="stage" tabindex="0" role="region" aria-label="OCME Media Player">
        <video class="media" part="media" playsinline crossorigin="anonymous"></video>
        <img class="poster-layer" alt="" aria-hidden="true" />
        <canvas class="zap-canvas" aria-hidden="true"></canvas>
        <slot name="stage-overlay"></slot>
        <div class="scrim-top" aria-hidden="true"></div>
        <div class="scrim-bottom" aria-hidden="true"></div>
        <div class="status-slate" role="status" aria-live="polite"></div>
        <div class="zap-osd glass" role="status" aria-live="polite"></div>
        <div class="stats-hud glass" aria-live="off"></div>

        <div class="hud" part="hud">
          <div class="top-whisper">
            <div class="whisper-pill glass">
              <span class="ch-num">CH 01</span>
              <span class="live-badge"><span class="live-dot"></span><span>LIVE</span></span>
              <span class="title-truncate">OCME Broadcast</span>
            </div>
            <div class="top-actions">
              <button type="button" class="btn glass" data-act="fit" aria-label="Fit or Fill">${y.fit}</button>
              <button type="button" class="btn glass desktop-only" data-act="stats" aria-label="Stats for Nerds">${y.stats}</button>
              <button type="button" class="btn glass" data-act="guide" aria-label="Channel Guide">${y.guide}<span class="btn-label">Guide</span></button>
              <button type="button" class="btn glass" data-act="provenance" aria-label="Provenance and Split Sheet">${y.shield}<span class="btn-label">Provenance</span></button>
            </div>
          </div>

          <div class="bottom-zone">
            <div class="unmute-row">
              <button type="button" class="tap-unmute" data-act="unmute" hidden>${y.muted}<span>Tap to Unmute</span></button>
            </div>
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
                  <button type="button" class="btn" data-act="play" aria-label="Play" aria-pressed="false">${y.play}</button>
                  <button type="button" class="btn" data-act="mute" aria-label="Mute">${y.volume}</button>
                  <input class="volume-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
                  <span class="time-readout">LIVE</span>
                </div>
                <div class="controls-right">
                  <select class="btn desktop-only" data-act="quality" aria-label="Stream quality" hidden></select>
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${y.captions}</button>
                  <button type="button" class="btn desktop-only" data-act="palette" aria-label="Command Palette" hidden>${y.command}</button>
                  <button type="button" class="btn" data-act="pip" aria-label="Picture in Picture">${y.pip}</button>
                  <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen">${y.fullscreen}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mini-bar">
          <div class="now-meta">
            <div class="now-title" data-mini="title">OCME Broadcast</div>
            <div class="now-sub" data-mini="sub">LIVE</div>
          </div>
          <div class="controls-right">
            <button type="button" class="btn" data-act="prev" aria-label="Previous channel">${y.prev}</button>
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${y.play}</button>
            <button type="button" class="btn" data-act="next" aria-label="Next channel">${y.next}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${y.muted}</button>
            <button type="button" class="btn" data-act="dismiss-mini" aria-label="Dismiss mini player">${y.close}</button>
          </div>
        </div>

        <div class="audio-ui">
          <div class="now-row">
            <div class="now-meta">
              <div class="now-title" data-audio="title">Creator Audio Master</div>
              <div class="now-sub" data-audio="sub">Lossless OCME Work</div>
            </div>
            <div class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></div>
          </div>
          <div class="controls-row">
            <div class="controls-left">
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${y.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${y.volume}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${y.shield}<span class="btn-label">Credits</span></button>
            </div>
          </div>
        </div>

        <aside class="drawer glass" part="drawer" aria-label="Guide and Provenance Drawer">
          <div class="drawer-header">
            <div class="tabs" role="tablist">
              <button type="button" class="btn" role="tab" data-tab="guide" aria-selected="true">Guide</button>
              <button type="button" class="btn" role="tab" data-tab="provenance" aria-selected="false">Provenance</button>
            </div>
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${y.close}</button>
          </div>
          <div class="drawer-body"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette">
          <div class="palette-box glass">
            <div class="drawer-header">
              <strong>Command Palette</strong>
              <button type="button" class="btn" data-act="close-palette" aria-label="Close command palette">${y.close}</button>
            </div>
            <input class="palette-input" type="search" placeholder="Dial channel or run command..." aria-label="Search channels and commands" />
            <div class="drawer-body palette-list"></div>
          </div>
        </div>
      </div>
    `,this.stageEl=e.querySelector(".stage"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.tapUnmuteBtn=e.querySelector('[data-act="unmute"]'),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.statsHudEl=e.querySelector(".stats-hud"),this.drawerEl=e.querySelector(".drawer"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.miniBarEl=e.querySelector(".mini-bar"),this.audioUiEl=e.querySelector(".audio-ui"),this.qualitySelectEl=e.querySelector('[data-act="quality"]'),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.pipBtn=e.querySelector('[data-act="pip"]'),this.fsBtn=e.querySelector('[data-act="fullscreen"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.statsBtn=e.querySelector('[data-act="stats"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.bindUiEvents(e)}bindUiEvents(e){this.stageEl.addEventListener("pointermove",()=>this.wakeHud()),this.stageEl.addEventListener("pointerleave",()=>this.scheduleHudHide(600)),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerdown",t=>{if(t.pointerType==="touch"&&!this.hudVisible&&!t.target?.closest('[data-act="unmute"]')){t.stopPropagation(),this.wakeHud();return}this.wakeHud()}),this.videoEl.addEventListener("click",()=>{this.controller?.getState().manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}),e.addEventListener("click",t=>{let a=t.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd]");if(!a||!this.controller)return;let i=a.dataset.tab;if(i==="guide"||i==="provenance"){this.drawerTab=i,this.renderDrawer(this.controller.getState());return}let n=a.dataset.tune;if(n){this.triggerZapWithCrossfade(n);return}let r=a.dataset.peek;if(r!==void 0){this.controller.peekChannel(r||null);return}let s=a.dataset.cmd;if(s){this.executeCommand(s);return}switch(a.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"unmute":this.controller.setMuted(!1);break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"pip":this.togglePictureInPicture();break;case"fullscreen":this.toggleFullscreen();break;case"stats":this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState());break;case"guide":this.openDrawer("guide",a);break;case"provenance":this.openDrawer("provenance",a);break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(a);break;case"close-palette":this.closePalette();break;case"dismiss-mini":this.miniDismissed=!0,this.stageEl.style.display="none";break;case"retry":this.controller.getState().activeChannel?this.controller.tuneChannel(this.controller.getState().activeChannel.slug):this.controller.getState().manifest&&this.controller.loadManifest(this.controller.getState().manifest);break}}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))}),this.qualitySelectEl.addEventListener("change",()=>{this.controller?.setQualityLevel(parseInt(this.qualitySelectEl.value,10))}),this.scrubWrap.addEventListener("click",t=>{let a=this.controller?.getState();if(!a||!a.seekable||!a.durationSec)return;let i=this.scrubWrap.getBoundingClientRect(),n=Math.max(0,Math.min(1,(t.clientX-i.left)/Math.max(1,i.width)));this.controller?.seek(n*a.durationSec)}),this.scrubWrap.addEventListener("pointermove",t=>{let a=this.controller?.getState();if(!a||!a.seekable||!a.durationSec||this.sprites.length===0){this.spriteTip.classList.remove("visible");return}let i=this.scrubWrap.getBoundingClientRect(),n=Math.max(0,Math.min(1,(t.clientX-i.left)/Math.max(1,i.width))),r=Ot(this.sprites,n*a.durationSec);r&&(this.spriteTip.style.left=`${It(n,i.width,r.w,8)}px`,this.spriteTip.style.width=`${r.w}px`,this.spriteTip.style.height=`${r.h}px`,this.spriteTip.style.backgroundImage=`url("${r.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${r.x}px -${r.y}px`,this.spriteTip.classList.add("visible"))}),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")}),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",t=>{if(!this.controller)return;let a=this.controller.getState();$t(t,{enabled:a.shortcutsEnabled,isCinemaMode:a.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!a.captionsEnabled),toggleStats:()=>{this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())},toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.openDrawer("guide",this.guideBtn)},togglePalette:()=>{this.paletteOpen?this.closePalette():this.openPalette(this.stageEl)},seekBy:i=>this.controller?.seekBy(i),adjustVolume:i=>this.controller?.setVolume(a.volume+i),dialChannel:i=>void this.controller?.tuneChannel(i),prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen?this.closeDrawer():this.statsOpen&&(this.statsOpen=!1,this.renderStats(this.controller.getState()))}})})}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),await this.controller?.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(2600)}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let a=!!this.shadowRoot?.activeElement;!t.isPlaying||this.drawerOpen||this.paletteOpen||t.error||a||t.mode==="mini-dock"||t.mode==="audio-card"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||document.fullscreenElement===this)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.classList.add("open"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.classList.add("open"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-stats"?(this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}async togglePictureInPicture(){if(!this.controller||this.controller.getState().manifest?.publicMode?.allowPip===!1)return;let e=window.documentPictureInPicture;if(window.top===window&&e){if(e.window){e.window.close();return}try{let t=await e.requestWindow({width:420,height:240});if("CSSStyleSheet"in t){let a=new t.CSSStyleSheet;a.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),t.document.adoptedStyleSheets=[a]}t.document.body.append(this.videoEl),t.addEventListener("pagehide",()=>{this.stageEl.prepend(this.videoEl)},{once:!0});return}catch{}}document.pictureInPictureElement?await document.exitPictureInPicture().catch(()=>{}):typeof this.videoEl.requestPictureInPicture=="function"&&await this.videoEl.requestPictureInPicture().catch(()=>{})}async toggleFullscreen(){document.fullscreenElement?await document.exitFullscreen().catch(()=>{}):typeof this.requestFullscreen=="function"&&await this.requestFullscreen().catch(()=>{})}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(Nt(e.skin)),this.lastSkinKey=t),this.stageEl.className=`stage mode-${e.mode} ${e.aspectMode==="cover"?"aspect-cover":""} ${this.hudVisible?"hud-visible":""}`,e.mode==="mini-dock"&&!this.miniDismissed&&(this.stageEl.style.display="block"),e.isPlaying&&this.zapCanvas.classList.remove("visible");let a=this.controller.getLabels(),i=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),n=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",r=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=i,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.activeChannel?.shortName||n,this.nowTitleEl.textContent=n,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${r} \xB7 ${e.liveLagSec}s behind edge`:r;let s=e.manifest?.posterUrl||this.getAttribute("poster");s&&!e.isPlaying?(this.posterImg.src=s,this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible"),this.tapUnmuteBtn.hidden=!e.muted||!e.isPlaying&&!e.autoplayBlocked,this.tapUnmuteBtn.innerHTML=`${y.muted}<span>${g(a.tapToUnmute)}</span>`,this.playBtn.innerHTML=e.isPlaying?y.pause:y.play,this.playBtn.setAttribute("aria-label",e.isPlaying?a.pause:a.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying)),this.muteBtn.innerHTML=e.muted?y.muted:y.volume,this.muteBtn.setAttribute("aria-label",e.muted?a.unmute:a.mute),this.volSlider.value=String(e.muted?0:e.volume);let c=this.miniBarEl.querySelector('[data-mini="title"]'),l=this.miniBarEl.querySelector('[data-mini="sub"]'),u=this.miniBarEl.querySelector('[data-act="play"]'),d=this.miniBarEl.querySelector('[data-act="mute"]');c&&(c.textContent=n),l&&(l.textContent=`${i} \xB7 ${e.isLive?a.live:$(e.currentTimeSec)}`),u&&(u.innerHTML=e.isPlaying?y.pause:y.play),d&&(d.innerHTML=e.muted?y.muted:y.volume);let o=this.audioUiEl.querySelector('[data-audio="title"]'),p=this.audioUiEl.querySelector('[data-audio="sub"]'),h=this.audioUiEl.querySelector('[data-audio="time"]'),f=this.audioUiEl.querySelector('[data-act="play"]');if(o&&(o.textContent=n),p&&(p.textContent=r),h&&(h.textContent=`${$(e.currentTimeSec)} / ${$(e.durationSec)}`),f&&(f.innerHTML=e.isPlaying?y.pause:y.play),e.seekable&&e.durationSec>0){let m=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100));this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(m))),this.scrubWrap.setAttribute("aria-valuetext",`${$(e.currentTimeSec)} of ${$(e.durationSec)}`),this.scrubFill.style.width=`${m}%`,this.timeReadout.textContent=`${$(e.currentTimeSec)} / ${$(e.durationSec)}`}else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar");let m=e.manifest?.epg?.nowPlaying,S=100;m?.startTimeMs&&m?.endTimeMs&&m.endTimeMs>m.startTimeMs&&(S=Math.max(0,Math.min(100,(Date.now()-m.startTimeMs)/(m.endTimeMs-m.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(S))),this.scrubFill.style.width=`${S}%`,this.timeReadout.textContent=e.isLive?a.live:"0:00"}if(this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18),this.goLiveBtn.textContent=a.goLive,e.levels.length>1){this.qualitySelectEl.hidden=!1;let m=e.levels.map(S=>`${S.index}:${S.height}`).join(",");this.qualitySelectEl.dataset.key!==m&&(this.qualitySelectEl.dataset.key=m,this.qualitySelectEl.innerHTML='<option value="-1">Auto</option>'+e.levels.map(S=>`<option value="${S.index}">${S.height}p</option>`).join("")),this.qualitySelectEl.value=String(e.currentLevel)}else this.qualitySelectEl.hidden=!0;this.guideBtn.hidden=!e.config.features.channelSwitcher,this.provBtn.hidden=!e.config.features.provenanceDrawer,this.statsBtn.hidden=!e.config.features.statsHud,this.pipBtn.hidden=!e.config.features.pip||e.manifest?.publicMode?.allowPip===!1;let k=this.shadowRoot?.querySelector('[data-act="palette"]');k&&(k.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e),e.zapBanner?(this.zapOsdEl.innerHTML=`
        <div class="zap-head">
          <span class="ch-num">${g(e.zapBanner.displayNumber)}</span>
          ${e.zapBanner.isLive?'<span class="live-badge">LIVE</span>':""}
        </div>
        <strong class="zap-title">${g(e.zapBanner.title)}</strong>
        <span class="zap-sub">${g(e.zapBanner.subtitle)}</span>
      `,this.zapOsdEl.classList.add("visible")):this.zapOsdEl.classList.remove("visible");let b=e.manifest?.status;if(e.error?.fatal||b==="offline"||b==="coming_soon"||b==="preparing"){let m=e.error?.fatal?e.error.message:b==="coming_soon"?a.comingSoonMessage:b==="preparing"?a.preparingMessage:a.offlineMessage;this.statusSlateEl.innerHTML=`
        <span class="ch-num">${g(i)}</span>
        <strong class="slate-title">${g(n)}</strong>
        <p class="slate-msg">${g(m)}</p>
        ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${g(a.retry)}</button>`:""}
      `,this.statusSlateEl.classList.add("visible")}else this.statusSlateEl.classList.remove("visible");this.statsOpen&&this.renderStats(e),this.drawerOpen&&this.renderDrawer(e);let w=`${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}`;w!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=w,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],a=t.map(n=>n.src).join("|");if(a!==this.loadedCaptionsKey){this.loadedCaptionsKey=a,this.videoEl.querySelectorAll("track").forEach(n=>n.remove());for(let n of t){let r=document.createElement("track");r.kind="captions",r.src=n.src,r.srclang=n.srclang,r.label=n.label,n.default&&(r.default=!0),this.videoEl.appendChild(r)}this.captionsBtn.hidden=t.length===0}let i=e.manifest?.spriteVttUrl??"";if(i!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=i,this.sprites=[],i)){let n=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",r=C(i,{allowLocalDev:n});r&&fetch(r).then(s=>s.ok?s.text():"").then(s=>{s&&(this.sprites=_t(s,r))}).catch(()=>{})}}renderStats(e){if(!this.statsOpen){this.statsHudEl.classList.remove("visible");return}this.statsHudEl.innerHTML=`
      <div><strong>STATS FOR NERDS</strong></div>
      <div>Mode: ${g(e.mode)} \xB7 Aspect: ${g(e.aspectMode)}</div>
      <div>Channel: ${g(e.activeChannel?.displayNumber||e.manifest?.slug||"-")}</div>
      <div>Resolution: ${g(e.stats.resolution||"-")}</div>
      <div>Codec: ${g(e.stats.codec||"-")}</div>
      <div>Bitrate: ${e.stats.bitrateKbps?`${e.stats.bitrateKbps} kbps`:"-"}</div>
      <div>Buffer: ${e.stats.bufferSec}s \xB7 Live lag: ${e.liveLagSec}s</div>
      <div>Recoveries: ${e.stats.recoveryCount}</div>
    `,this.statsHudEl.classList.add("visible")}c2paLabel(e){let t=this.controller.getLabels();return e==="verified_cryptographic"?t.c2paVerified:e==="registry_attested"?t.registryAttested:e==="self_asserted_unverified"?t.selfAsserted:e==="failed"?t.c2paFailed:""}renderDrawer(e){let t=this.controller.getLabels();if(this.drawerEl.querySelectorAll("[data-tab]").forEach(c=>{let l=c.dataset.tab===this.drawerTab;c.setAttribute("aria-selected",String(l)),c.classList.toggle("btn-accent",l)}),this.drawerTab==="guide"){let c=e.peekingChannel,l=e.peekingManifest,u=c?`<div class="ch-row active peek-card">
             <div class="peek-banner">${g(t.peekingNotice)}</div>
             <strong>${g(c.displayNumber)} \xB7 ${g(c.name)}</strong>
             <span class="peek-sub">${g(l?.epg?.nowPlaying?.title||c.tagline)}</span>
             <div class="peek-actions">
               ${q(c)?`<button type="button" class="btn btn-accent" data-tune="${g(c.slug)}">${g(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${g(t.returnToPlaying)}</button>
             </div>
           </div>`:"",d=e.channels.map(o=>{let p=o.slug===e.activeChannel?.slug,h=q(o);return`<div class="ch-row ${p?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${g(o.displayNumber)}${h?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${g(o.name)}</div>
              <div class="ch-tag">${g(o.tagline)}</div>
            </div>
            <div class="ch-btns">
              <button type="button" class="btn" data-peek="${g(o.slug)}">Peek</button>
              ${h?`<button type="button" class="btn btn-accent" data-tune="${g(o.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=u+(d||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,i=a?.c2paVerificationState??"none",n=this.c2paLabel(i),r=a?.splits&&a.splits.length>0?a.splits.map(c=>`<div class="split-row">
                <span>${g(c.name)} (${g(c.role)}${c.rightsSide?` \xB7 ${g(c.rightsSide)}`:""})</span>
                <strong>${(c.shareBps/100).toFixed(2)}% (${c.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${g(a?.splitState??"dynamic")}</div>`,s=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${g(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${g(a.showrunner.name)}</a>`:g(a.showrunner.name)}</div>`:"";this.drawerBodyEl.innerHTML=`
      <div class="trust-panel">
        ${n?`<span class="c2pa-badge c2pa-${g(i)}">${g(n)}</span>`:""}
        ${i==="registry_attested"?'<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>':""}
        ${s}
        <div class="trust-heading">${g(t.splitSheet)}</div>
        ${r}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),a=[...e.channels.map(i=>({label:`${i.displayNumber} \xB7 ${i.name}`,cmd:`tune:${i.slug}`})),{label:"Toggle Stats for Nerds (I)",cmd:"toggle-stats"},{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(i=>!t||i.label.toLowerCase().includes(t));this.paletteListEl.innerHTML=a.map(i=>`<button type="button" class="btn palette-item" data-cmd="${g(i.cmd)}">${g(i.label)}</button>`).join("")}};function Ie(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,zt)}Ie();var U=document.getElementById("studio-player"),Z=document.getElementById("cfg-channel"),de=document.getElementById("cfg-mode"),ue=document.getElementById("cfg-skin"),Re=document.getElementById("cfg-autoplay"),ce=document.getElementById("cfg-kill"),pe=document.getElementById("cfg-switcher"),Fe=document.getElementById("cfg-prov"),ze=document.getElementById("snippet-iframe"),He=document.getElementById("snippet-element"),Ht=document.getElementById("snippet-sdk"),le=document.getElementById("copy-iframe"),oe=document.getElementById("copy-element"),Ne=document.getElementById("studio-status"),Ue=document.querySelector('meta[name="ocme-studio-meta"]')?.getAttribute("data-worker-path")||"";Ue&&U.setAttribute("worker-path",Ue);var qe=[];function Ve(){let e=Z.value||"mvc",t=de.value||"cinema",a=ue.value||"ocme-liquid-glass",i=t==="hero-ambient"||t==="cinema"?t:"embed",n=fe({origin:location.origin,targetType:"channel",targetId:e,skin:a,mode:i,dial:pe.checked}),r=`<script type="module" src="${location.origin}/v1/player.js"><\/script>
<ocme-player mode="${t}" skin="${a}" channel="${e}" bootstrap-url="${location.origin}/api/v1/bootstrap"></ocme-player>`,s=`import { createOcmeEmbedClient } from '@ocme/player-embed-sdk';
const client = createOcmeEmbedClient(document.querySelector('iframe'));
client.on('ready', () => client.tuneChannelBySlug('${e}'));`;ze.textContent=n,He.textContent=r,Ht.textContent=s}function _(){let e=structuredClone(ye);e.autoplayPolicy=Re.value,e.killSwitch.global=ce.checked,e.killSwitch.reason=ce.checked?"Simulated central emergency maintenance notice":void 0,e.features.channelSwitcher=pe.checked,e.features.provenanceDrawer=Fe.checked,U.config=e,U.mode=de.value||"cinema",U.skin=ue.value||"ocme-liquid-glass",Ve()}async function qt(){try{let e=await U.playerController.loadBootstrap(`${location.origin}/api/v1/bootstrap`);qe=e,e.length>0&&(Z.innerHTML=e.map(t=>`<option value="${t.slug}">${t.displayNumber} \xB7 ${t.name}</option>`).join(""),Ne.textContent=`Connected to live OCME directory (${e.length} channels)`)}catch{Ne.textContent="Using offline preview channel directory"}_()}Z.addEventListener("change",()=>{qe.length>0&&U.tuneChannel(Z.value),Ve()});de.addEventListener("change",_);ue.addEventListener("change",_);Re.addEventListener("change",_);ce.addEventListener("change",_);pe.addEventListener("change",_);Fe.addEventListener("change",_);le.addEventListener("click",()=>{navigator.clipboard?.writeText(ze.textContent||""),le.textContent="Copied Iframe!",setTimeout(()=>le.textContent="Copy <iframe>",1600)});oe.addEventListener("click",()=>{navigator.clipboard?.writeText(He.textContent||""),oe.textContent="Copied Web Component!",setTimeout(()=>oe.textContent="Copy <ocme-player>",1600)});qt();
