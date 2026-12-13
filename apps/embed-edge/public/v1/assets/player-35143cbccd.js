var Le=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],Me=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,fe=/[\u0000-\u001f\u007f\s]/,Pe=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,256}$/;function Te(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(a=>a.length===0)||t.every(a=>Me.test(a))||/^\d+$/.test(e))}function le(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||fe.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Te(t))return!1;let a=t.split(".");if(a.length<2)return!1;let i=a[a.length-1]??"";return!(!/^[a-z]{2,}$/.test(i)||Le.some(s=>t===s||t.endsWith(`.${s}`)))}function C(e,t={}){if(typeof e!="string")return null;let a=e.trim();if(!a||a.length>2048||fe.test(a))return null;let i;try{i=new URL(a)}catch{return null}if(t.allowLocalDev===!0&&(i.protocol==="http:"||i.protocol==="https:")&&(i.hostname==="127.0.0.1"||i.hostname==="localhost")){if(i.username!==""||i.password!=="")return null}else{if(i.protocol!=="https:"||i.username!==""||i.password!==""||i.port!==""&&i.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(a);if(!s)return null;let n=s[1]??"";if(n.includes("@"))return null;let r=n.replace(/:\d+$/,"").toLowerCase();if(!le(r)||!le(i.hostname)||i.hostname.endsWith(".ocmeregistry.com")&&(i.pathname.startsWith("/service-binding")||i.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?i.hash!==""||i.search!==""||i.pathname!=="/"&&i.pathname!==""?null:i.origin:i.toString()}function X(e,t=!1){return C(e,{requireOriginOnly:!0,allowLocalDev:t})}function Y(e,t=!1){let a=C(e,{allowLocalDev:t});if(!a)return!1;let i=new URL(a).pathname.toLowerCase();return!(i.endsWith(".svg")||i.endsWith(".svgz"))}function Ae(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:Pe.test(e)}var Be=/^#[0-9a-fA-F]{6}$/;function De(e){if(typeof e!="string")return null;let t=e.trim();if(Be.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let a=t[1],i=t[2],s=t[3];return`#${a}${a}${i}${i}${s}${s}`.toLowerCase()}return null}function b(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function E(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function $e(e,t,a,i){return typeof e!="number"||!Number.isFinite(e)?i:Math.max(t,Math.min(a,e))}function _(e,t,a,i){return Math.round($e(e,t,a,i))}function R(e,t,a){return typeof e=="string"&&t.includes(e)?e:a}function _e(e){let t=Math.max(1,Math.min(999,Math.trunc(e)));return`CH ${String(t).padStart(2,"0")}`}function U(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function Oe(e){return[...e].sort((t,a)=>{if(t.sortOrder!==a.sortOrder)return t.sortOrder-a.sortOrder;let i=t.channelNumber>0?t.channelNumber:Number.MAX_SAFE_INTEGER,s=a.channelNumber>0?a.channelNumber:Number.MAX_SAFE_INTEGER;return i!==s?i-s:t.name.localeCompare(a.name)})}function Ne(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:"public"}function Re(e,t={}){let a=E(e);if(!a)return null;let i=t.allowLocalDev===!0,s=T=>C(T,{allowLocalDev:i}),n=T=>X(T,i),r=b(a.id,128),c=b(a.name,160),l=b(a.slug,80).toLowerCase();if(!r||!c||!l)return null;let u=n(a.publicOrigin)??n(a.url);if(!u)return null;let d=E(a.branding)??{},o=E(d.streamOverrides)??{},p=s(a.hlsMasterUrl)??s(o.hlsMasterUrl)??s(a.hlsUrl)??s(o.hlsUrl)??`${u}/api/hls/channel/master.m3u8`,h=s(a.hlsUrl)??s(o.hlsUrl)??p,f=s(a.nowPlayingUrl)??s(o.nowPlayingUrl)??`${u}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`,S=s(a.tvGuideUrl)??s(o.tvGuideUrl)??`${u}/tv-guide`,y=typeof a.channelNumber=="number"&&Number.isInteger(a.channelNumber)&&a.channelNumber>=1?a.channelNumber:0,w=typeof a.sortOrder=="number"&&Number.isInteger(a.sortOrder)?a.sortOrder:100,m=Array.isArray(d.originAliases)?d.originAliases.map(n).filter(T=>!!T).slice(0,10):void 0,k=Array.isArray(d.socialLinks)?d.socialLinks.map(T=>{let G=E(T);if(!G)return null;let ne=b(G.platform,32),re=s(G.url);return ne&&re?{platform:ne,url:re}:null}).filter(T=>!!T).slice(0,12):void 0,L=Y(d.logoUrl,i)?s(d.logoUrl):null,x=Y(d.posterUrl,i)?s(d.posterUrl):null,P=De(d.accentColor),B=!!(a.isFeatured??d.isFeatured),A=a.featuredRank??d.featuredRank,se=typeof A=="number"&&Number.isInteger(A)&&A>=1&&A<=3?A:null,q={displayName:b(d.displayName,160)||c,shortName:b(d.shortName,40)||b(a.shortName,40)||c,tagline:b(d.tagline,200)||b(a.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:B,featuredRank:se,featuredBadge:b(a.featuredBadge??d.featuredBadge,40)||null,logoUrl:L,posterUrl:x,accentColor:P,originAliases:m,socialLinks:k,placeholder:!!d.placeholder};return{id:r,name:c,shortName:q.shortName,slug:l,tagline:q.tagline,description:b(a.description,500)||void 0,channelNumber:y,displayNumber:b(a.displayNumber,24)||(y>0?_e(y):"CH --"),sortOrder:w,directoryVisibility:Ne(a.directoryVisibility),status:b(a.status,32)||void 0,url:s(a.url)??u,publicOrigin:u,broadcasterDid:b(a.broadcasterDid,256),hlsUrl:h,hlsMasterUrl:p,nowPlayingUrl:f,tvGuideUrl:S,isFeatured:B,featuredRank:se,featuredBadge:q.featuredBadge??null,branding:q,version:typeof a.version=="number"&&Number.isInteger(a.version)?a.version:1,updatedAt:b(a.updatedAt,64)||void 0}}var j={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};function oe(e,t=64,a=256){if(!Array.isArray(e))return[];let i=[];for(let s of e){let n=b(s,a);if(n&&i.push(n),i.length>=t)break}return i}function ve(e,t={}){let a=E(e);if(!a)return structuredClone(j);let i=t.allowLocalDev===!0,s=j,n=s.features,r=s.hlsOverrides,c=a.autoplayPolicy==="user-gesture"||a.autoplayPolicy==="muted-autoplay"?a.autoplayPolicy:s.autoplayPolicy,l=typeof a.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(a.defaultSkinId.trim())?a.defaultSkinId.trim():s.defaultSkinId,u=Array.isArray(a.allowedEmbedOrigins)?a.allowedEmbedOrigins.map(m=>X(m,i)).filter(m=>!!m).slice(0,128):[],d=E(a.killSwitch)??{},o=Array.isArray(d.blockedEmbedOrigins)?d.blockedEmbedOrigins.map(m=>X(m,i)).filter(m=>!!m).slice(0,128):[],p=E(a.features)??{},h=p.webmcp==="readonly"||p.webmcp==="transport"?p.webmcp:"off",f=E(a.hlsOverrides)??{},S=(m,k)=>typeof m=="boolean"?m:k,y={liveSyncDurationCount:_(f.liveSyncDurationCount,2,8,r.liveSyncDurationCount),liveMaxLatencyDurationCount:_(f.liveMaxLatencyDurationCount,4,16,r.liveMaxLatencyDurationCount),maxBufferLength:_(f.maxBufferLength,10,60,r.maxBufferLength),maxMaxBufferLength:_(f.maxMaxBufferLength,20,120,r.maxMaxBufferLength),backBufferLength:_(f.backBufferLength,0,90,r.backBufferLength),capLevelToPlayerSize:S(f.capLevelToPlayerSize,r.capLevelToPlayerSize),abrEwmaDefaultEstimate:_(f.abrEwmaDefaultEstimate,25e4,15e6,r.abrEwmaDefaultEstimate)},w=a.telemetryEndpoint==null?null:C(a.telemetryEndpoint,{allowLocalDev:i});return{schemaVersion:1,autoplayPolicy:c,defaultSkinId:l,allowedEmbedOrigins:u,killSwitch:{global:!!d.global,reason:b(d.reason,200)||void 0,disabledChannels:oe(d.disabledChannels,128,80),disabledWorks:oe(d.disabledWorks,256,256),blockedEmbedOrigins:o},features:{channelSwitcher:S(p.channelSwitcher,n.channelSwitcher),pip:S(p.pip,n.pip),airplay:S(p.airplay,n.airplay),provenanceDrawer:S(p.provenanceDrawer,n.provenanceDrawer),statsHud:S(p.statsHud,n.statsHud),commandPalette:S(p.commandPalette,n.commandPalette),webmcp:h},hlsOverrides:y,telemetryEndpoint:w}}function be(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function Ie(e,t="registry"){if(typeof e!="string")return"none";let a=e.trim().toLowerCase();return a==="failed"||a==="invalid"?"failed":a==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":a==="registry_attested"||a==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":a==="self_asserted"||a==="self_asserted_unverified"||a==="detected"?"self_asserted_unverified":"none"}function ye(e,t={}){let a=t.shareScale===100?100:1e4,i=t.allowLocalDev===!0,s=[];for(let c of e){let l=E(c);if(!l)continue;let u=b(l.name??l.creatorName,120);if(!u)continue;let d=b(l.role,48)||"contributor",o=l.rightsSide==="master"||l.rightsSide==="composition"||l.rightsSide==="performance"||l.rightsSide==="unclassified"?l.rightsSide:void 0,p=0;if(typeof l.shareBps=="number"&&Number.isFinite(l.shareBps)?p=Math.round(l.shareBps):typeof l.shares=="number"&&Number.isFinite(l.shares)?p=Math.round(a===100?l.shares*100:l.shares):typeof l.sharePercent=="number"&&Number.isFinite(l.sharePercent)&&(p=Math.round(l.sharePercent*100)),p<0||p>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let h=C(l.cubiUrl??l.creatorCubiUrl,{allowLocalDev:i})??void 0;s.push({name:u,role:d,...o?{rightsSide:o}:{},shareBps:p,...h?{cubiUrl:h}:{}})}let n=t.splitState??(s.length>0?"complete":"unallocated");if(n!=="complete")return{splitState:n,splits:s,valid:!0};if(s.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let r=new Map;for(let c of s){let l=c.rightsSide??"default";r.set(l,(r.get(l)??0)+c.shareBps)}for(let[c,l]of r)if(l!==1e4)return{splitState:"unallocated",splits:s,valid:!1,reason:`split_pool_${c}_sum_${l}_expected_10000`};return{splitState:"complete",splits:s,valid:!0}}function Fe(e,t={}){let a=E(e);if(!a)return null;let i=t.allowLocalDev===!0,s=L=>C(L,{allowLocalDev:i})??void 0,n=R(a.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),r=R(a.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),c=R(a.status,["live","vod","offline","coming_soon","preparing"],n==="live-channel"?"live":"vod"),l=b(a.title,200);if(!l)return null;let u=Array.isArray(a.sources)?a.sources:[],d=[];for(let L of u){let x=E(L);if(!x)continue;let P=C(x.url,{allowLocalDev:i});if(!P)continue;let B=R(x.type,["hls","mp4","m4a","opus"],P.includes(".m3u8")?"hls":"mp4");d.push({url:P,type:B,mimeType:be(typeof x.mimeType=="string"?x.mimeType:void 0),label:b(x.label,48)||void 0})}let o=E(a.provenance)??{},p=Array.isArray(o.splits)?ye(o.splits,{splitState:o.splitState==="complete"||o.splitState==="unallocated"||o.splitState==="dynamic"?o.splitState:void 0,allowLocalDev:i}):{splitState:n==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},h=R(o.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),f=L=>Ae(L)?L:void 0,S=Array.isArray(o.creators)?o.creators.map(L=>{let x=E(L);if(!x)return null;let P=b(x.name,120);return P?{name:P,did:f(x.did),url:s(x.url),role:b(x.role,48)||void 0,itemCount:typeof x.itemCount=="number"?x.itemCount:void 0}:null}).filter(L=>!!L):[],y=E(o.showrunner),w={c2paVerificationState:h,c2paSignerCn:b(o.c2paSignerCn,120)||void 0,c2paClaimGenerator:b(o.c2paClaimGenerator,120)||void 0,contentDid:f(o.contentDid),playlistDid:f(o.playlistDid),broadcasterDid:f(o.broadcasterDid),showrunner:y&&b(y.name,120)?{name:b(y.name,120),did:f(y.did),url:s(y.url),didVerified:!!y.didVerified}:void 0,creators:S,splitState:p.splitState,splits:p.splits},m=E(a.publicMode),k=E(a.epg);return{schemaVersion:1,kind:n,authStrategy:r,status:c,channelNumber:typeof a.channelNumber=="number"?a.channelNumber:void 0,slug:b(a.slug,64)||void 0,title:l,subtitle:b(a.subtitle,200)||void 0,sources:d,posterUrl:Y(a.posterUrl,i)?s(a.posterUrl):void 0,prerollUrl:s(a.prerollUrl),spriteVttUrl:s(a.spriteVttUrl),captions:Array.isArray(a.captions)?a.captions.map(L=>{let x=E(L);if(!x)return null;let P=s(x.src),B=b(x.srclang,16),A=b(x.label,64);return P&&B&&A?{src:P,srclang:B,label:A,default:!!x.default}:null}).filter(L=>L!==null):void 0,peaksUrl:s(a.peaksUrl),telemetryTrackUrl:s(a.telemetryTrackUrl),telemetryFormat:a.telemetryFormat==="ocme-telemetry/v1"||a.telemetryFormat==="ocme-telemetry-v1"||a.telemetryFormat==="gpx"||a.telemetryFormat==="gpmf"?a.telemetryFormat:void 0,publicMode:m?{allowPip:typeof m.allowPip=="boolean"?m.allowPip:!0,disableDownload:!!m.disableDownload,disableStageClickToPlay:!!m.disableStageClickToPlay}:void 0,provenance:w,epg:k?{nowPlaying:k.nowPlaying,upcoming:Array.isArray(k.upcoming)?k.upcoming:[]}:void 0}}var ze=/^#[0-9a-fA-F]{6}$/;function ee(e){if(typeof e!="string")return null;let t=e.trim();if(ze.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let a=t[1],i=t[2],s=t[3];return`#${a}${a}${i}${i}${s}${s}`.toLowerCase()}return null}function we(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function Ue(e,t,a){let i=s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0");return`#${i(e)}${i(t)}${i(a)}`}function K(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function ce(e){let[t,a,i]=we(e);return .2126*K(t)+.7152*K(a)+.0722*K(i)}function de(e,t){let a=ce(e),i=ce(t),s=Math.max(a,i),n=Math.min(a,i);return(s+.05)/(n+.05)}function xe(e,t="#090a10",a=4.5){let i=ee(e)??"#818cf8",s=ee(t)??"#090a10";if(de(i,s)>=a)return i;let[n,r,c]=we(i),l=[244,246,251];for(let u=1;u<=40;u++){let d=u/40,o=Ue(n+(l[0]-n)*d,r+(l[1]-r)*d,c+(l[2]-c)*d);if(de(o,s)>=a)return o}return"#818cf8"}function Q(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function O(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function te(e,t,a,i){return typeof e!="number"||!Number.isFinite(e)?i:Math.max(t,Math.min(a,e))}function I(e,t,a,i){return Math.round(te(e,t,a,i))}var qe=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],He=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,ke=/[\u0000-\u001f\u007f\s]/,Ve=/^[a-zA-Z0-9._/-]+$/;function We(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(a=>a.length===0)||t.every(a=>He.test(a))||/^\d+$/.test(e))}function ue(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||ke.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||We(t))return!1;let a=t.split(".");if(a.length<2)return!1;let i=a[a.length-1]??"";return!(!/^[a-z]{2,}$/.test(i)||qe.some(s=>t===s||t.endsWith(`.${s}`)))}function Se(e,t={}){if(typeof e!="string")return null;let a=e.trim();if(!a||a.length>2048||ke.test(a))return null;let i;try{i=new URL(a)}catch{return null}if(t.allowLocalDev===!0&&(i.protocol==="http:"||i.protocol==="https:")&&(i.hostname==="127.0.0.1"||i.hostname==="localhost")){if(i.username!==""||i.password!=="")return null}else{if(i.protocol!=="https:"||i.username!==""||i.password!==""||i.port!==""&&i.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(a);if(!s)return null;let n=s[1]??"";if(n.includes("@"))return null;let r=n.replace(/:\d+$/,"").toLowerCase();if(!ue(r)||!ue(i.hostname)||i.hostname.endsWith(".ocmeregistry.com")&&(i.pathname.startsWith("/service-binding")||i.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?i.hash!==""||i.search!==""||i.pathname!=="/"&&i.pathname!==""?null:i.origin:i.toString()}function je(e,t=!1){let a=Se(e,{allowLocalDev:t});if(!a)return!1;let i=new URL(a).pathname.toLowerCase();return!(i.endsWith(".svg")||i.endsWith(".svgz"))}function Ge(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!Ve.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var Ke=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),Qe={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},W={light:!1,...Qe};function Z(e,t){return typeof e=="string"&&Ke.has(e.trim())?e.trim():t}function H(e,t){return ee(e)??t}function Ze(e){let t=!!e.light,a=H(e.background,W.background),i=H(e.panelBg,W.panelBg),s=(r,c=4.5)=>t?r:xe(r,i,c),n={light:t};for(let[r,c]of Object.entries(W))r!=="light"&&(n[r]=H(e[r],r==="chassis"?a:c));return n.panelBg=i,n.accent=s(n.accent,4.5),n.secondary=s(n.secondary,3.5),n.muted=s(n.muted,4.5),n.inkMeta=s(n.inkMeta,4.5),n.inkDomain=s(n.inkDomain,4.5),n.accentBright=H(e.accentBright,n.accent),n}function Ce(e,t={}){let a=O(e);if(!a||a.schemaVersion!==2&&a.version!==2)return null;let i=typeof a.id=="string"&&/^[a-z0-9-]{2,48}$/.test(a.id.trim())?a.id.trim():"",s=Q(a.name,80);if(!i||!s)return null;let n=t.enforceSourceKind??(a.sourceKind==="local-package"||a.sourceKind==="remote-https"?a.sourceKind:"remote-https"),r=O(a.core)??{},c=O(r.palette)??{},l=O(r.typography)??{},u=O(r.radii)??{},d=O(r.glass)??{},o;typeof r.logoUrl=="string"&&r.logoUrl.trim()&&(n==="local-package"?Ge(r.logoUrl)&&(o=r.logoUrl.trim()):je(r.logoUrl,t.allowLocalDev===!0)&&(o=Se(r.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let p;return n==="local-package"&&a.extensions&&typeof a.extensions=="object"&&a.extensions.omarchyDesktop&&(p={omarchyDesktop:a.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:n,id:i,name:s,subtitle:Q(a.subtitle,140)||void 0,author:Q(a.author,80)||void 0,core:{palette:Ze(c),typography:{displayFamily:Z(l.displayFamily,"Inter"),bodyFamily:Z(l.bodyFamily,"Inter"),monoFamily:Z(l.monoFamily,"JetBrains Mono")},radii:{panelPx:I(u.panelPx,0,28,16),capsulePx:I(u.capsulePx,0,999,999),buttonPx:I(u.buttonPx,0,24,12)},glass:{blurPx:I(d.blurPx,0,32,18),saturatePct:I(d.saturatePct,100,220,160),panelAlpha:te(d.panelAlpha,.55,.98,.78),specularRimAlpha:te(d.specularRimAlpha,0,.45,.22)},...o?{logoUrl:o}:{}},...p?{extensions:p}:{}}}function F(e,t,a,i,s={}){return Ce({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:a,core:{palette:{...W,...i},typography:{displayFamily:s.displayFamily??"Inter",bodyFamily:s.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:s.panelPx??16,capsulePx:s.capsulePx??999,buttonPx:s.buttonPx??12},glass:{blurPx:s.blurPx??18,saturatePct:s.saturatePct??160,panelAlpha:s.panelAlpha??.78,specularRimAlpha:s.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var z={"ocme-liquid-glass":F("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":F("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":F("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:F("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":F("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function pe(e,t){if(!t)return e;let a=xe(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:a,accentBright:a,inkDomain:a}}}}var Je=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),Xe=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),Ye=new Set(["network","media","auth","manifest","ssrf","unknown"]),et=/^[a-zA-Z0-9._:-]{1,128}$/,tt=/^[a-zA-Z0-9._-]{1,32}$/;function J(e,t,a){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(a,Math.round(e)))}function at(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,a=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","errorCategory"]);for(let i of Object.keys(t))if(!a.has(i))return null;return t.schemaVersion!==1||!Je.has(t.event)||!Xe.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!et.test(t.targetId)||typeof t.playerVersion!="string"||!tt.test(t.playerVersion)||t.errorCategory!==void 0&&!Ye.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:J(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:J(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:J(t.stalledMs,0,6e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function it(e,t={}){let a=C(e,{allowLocalDev:t.allowLocalDev===!0});if(!a)return null;let i={Accept:"application/json"};t.etag&&(i["If-None-Match"]=t.etag);let s=await fetch(a,{headers:i,signal:t.signal});if(s.status===304)return null;if(!s.ok)throw new Error(`Bootstrap HTTP ${s.status}`);let n=await s.json(),r=Array.isArray(n.channels)?n.channels:[],c=Oe(r.map(d=>Re(d,{allowLocalDev:t.allowLocalDev})).filter(d=>!!d)),l=n.config?ve(n.config,{allowLocalDev:t.allowLocalDev}):structuredClone(j),u={};if(n.tvGuideBySlug&&typeof n.tvGuideBySlug=="object")for(let[d,o]of Object.entries(n.tvGuideBySlug)){if(!o||typeof o!="object")continue;let p=o;u[d]={nowPlaying:p.nowPlaying,upcoming:Array.isArray(p.upcoming)?p.upcoming:[]}}return{channels:c,config:l,tvGuideBySlug:u,etag:s.headers.get("ETag")??void 0}}function he(e,t){let a=U(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":a?"live":"offline",channelNumber:e.channelNumber,slug:e.slug,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:a?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function me(e,t={}){let a=C(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!a)return null;let i=await fetch(a,{headers:{Accept:"application/json"},signal:t.signal});if(!i.ok)return null;let s=await i.json(),n=s.currentSlot&&typeof s.currentSlot=="object"?s.currentSlot:null,r=s.nextSlot&&typeof s.nextSlot=="object"?s.nextSlot:null,c=s.currentItem&&typeof s.currentItem=="object"?s.currentItem:null,l=s.attribution&&typeof s.attribution=="object"?s.attribution:null,u=(Array.isArray(s.currentProgram)?s.currentProgram:Array.isArray(l?.programItems)?l.programItems:[])[0],d={title:typeof u?.title=="string"&&u.title||typeof c?.title=="string"&&c.title||typeof n?.broadcastTitle=="string"&&n.broadcastTitle||e.name,creatorName:typeof u?.creatorName=="string"&&u.creatorName||typeof c?.creatorName=="string"&&c.creatorName||void 0,showName:typeof n?.broadcastTitle=="string"?n.broadcastTitle:void 0,startedAt:typeof n?.startTime=="string"?n.startTime:void 0,endsAt:typeof n?.endTime=="string"?n.endTime:void 0,startTimeMs:typeof n?.startTimeMs=="number"?n.startTimeMs:void 0,endTimeMs:typeof n?.endTimeMs=="number"?n.endTimeMs:void 0,durationSeconds:typeof n?.durationSeconds=="number"?n.durationSeconds:void 0,contentDid:typeof u?.contentDid=="string"?u.contentDid:void 0},o=r?[{title:typeof r.broadcastTitle=="string"&&r.broadcastTitle||"Up Next",startedAt:typeof r.startTime=="string"?r.startTime:void 0}]:[],p;if(l){let h=l.showrunner&&typeof l.showrunner=="object"?l.showrunner:null,f=Array.isArray(l.creators)?l.creators:[],S=Array.isArray(u?.splitContributors)?u.splitContributors:[],y=ye(S,{splitState:S.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});p={c2paVerificationState:Ie(u?.c2paStatus,"registry"),contentDid:typeof u?.contentDid=="string"?u.contentDid:void 0,playlistDid:typeof l.playlistDid=="string"?l.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:h&&typeof h.name=="string"?{name:h.name,did:typeof h.showrunnerDid=="string"?h.showrunnerDid:void 0,url:C(h.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!h.showrunnerDid}:void 0,creators:f.map(w=>typeof w.name=="string"?{name:w.name,did:typeof w.creatorDid=="string"?w.creatorDid:void 0,url:C(w.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof w.role=="string"?w.role:void 0,itemCount:typeof w.itemCount=="number"?w.itemCount:void 0}:null).filter(w=>!!w),splitState:y.splitState,splits:y.splits}}return{nowPlaying:d,upcoming:o,provenance:p,channelMode:typeof s.channelMode=="string"?s.channelMode:void 0,isGoLive:!!s.goLive}}function st(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var nt={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}};function rt(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1,a=/^((?!chrome|android).)*safari/i.test(e);return!t&&!a?!1:!!document.createElement("video").canPlayType("application/vnd.apple.mpegurl")}var lt=class{media;callbacks;hls=null;hlsCtor=null;currentOptions=null;recoveryCount=0;retryTimer=null;watchdogTimer=null;retryAttempt=0;codecRecoveryStep=0;lastCodecRecoveryMs=0;pendingBoundaryRecovery=!1;lastProgressTime=0;lastProgressAt=0;disposed=!1;constructor(e,t){this.media=e,this.callbacks=t,this.bindMediaListeners()}bindMediaListeners(){this.media.addEventListener("playing",()=>{this.callbacks.onBuffering(!1),this.callbacks.onPlaying(),this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now()}),this.media.addEventListener("waiting",()=>{this.callbacks.onBuffering(!0),this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0)}),this.media.addEventListener("timeupdate",()=>{this.callbacks.onTimeUpdate(this.media.currentTime||0,Number.isFinite(this.media.duration)?this.media.duration:0),this.media.currentTime!==this.lastProgressTime&&(this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now()),this.emitStats(),this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0)}),this.media.addEventListener("error",()=>{let e=this.media.error?.code;this.callbacks.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)})}async load(e){this.teardownPlayback(),this.currentOptions=e,this.retryAttempt=0,this.codecRecoveryStep=0,this.lastCodecRecoveryMs=0,this.pendingBoundaryRecovery=!1;let t=C(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!t){this.callbacks.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.media.muted=e.muted,this.media.setAttribute("playsinline",""),this.media.setAttribute("webkit-playsinline","true"),this.media.setAttribute("x-webkit-airplay","allow"),e.type!=="hls"){let a=be(e.mimeType);a&&this.media.setAttribute("data-ocme-mime",a),this.media.src=t,this.media.load(),e.autoplay&&await this.tryAutoplay();return}if(rt()){this.media.src=t,this.media.load(),this.startWatchdog(),e.autoplay&&await this.tryAutoplay();return}try{let a=await import("/v1/assets/hls-1cdeb2c8f7.js");if(this.disposed)return;let i=a.default;if(this.hlsCtor=i,!i.isSupported()){this.media.src=t,e.autoplay&&await this.tryAutoplay();return}let s=e.allowLocalDev===!0,n=i.DefaultConfig.loader;class r extends n{load(o,p,h){if(!C(o.url,{allowLocalDev:s})){h.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},o,null,this.stats);return}let f={...h,onSuccess:(S,y,w,m)=>{let k=S.url||w.url;if(k&&!C(k,{allowLocalDev:s})){h.onError({code:403,text:"Blocked unsafe redirected HLS URL"},w,m,y);return}h.onSuccess(S,y,w,m)}};super.load(o,p,f)}}let c=!!(e.workerPath&&(e.workerPath.startsWith("/")||C(e.workerPath,{allowLocalDev:s}))),l=e.hlsOverrides??{},u=new i({autoStartLoad:!1,enableWorker:c,...c&&e.workerPath?{workerPath:e.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:e.isLive,liveSyncDurationCount:l.liveSyncDurationCount??3,liveMaxLatencyDurationCount:l.liveMaxLatencyDurationCount??10,maxBufferLength:l.maxBufferLength??30,maxMaxBufferLength:l.maxMaxBufferLength??60,backBufferLength:l.backBufferLength??30,capLevelToPlayerSize:l.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:l.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:r});this.hls=u,u.attachMedia(this.media),u.loadSource(t),u.on(i.Events.MANIFEST_PARSED,(d,o)=>{let p=o.levels.map((h,f)=>({index:f,height:h.height||1080,bitrate:h.bitrate||0}));this.callbacks.onLevels(p,u.currentLevel),u.startLoad(e.isLive?-1:0),e.autoplay&&this.tryAutoplay()}),u.on(i.Events.LEVEL_SWITCHED,(d,o)=>{let p=u.levels.map((h,f)=>({index:f,height:h.height||1080,bitrate:h.bitrate||0}));this.callbacks.onLevels(p,o.level),this.emitStats()}),u.on(i.Events.ERROR,(d,o)=>{if(o.response?.code===403){this.scheduleManifestRejoin("Segment signature expired (403); refreshing manifest");return}if(o.details==="bufferAppendError"||o.details==="bufferAddCodecError"||o.details==="fragParsingError"){this.pendingBoundaryRecovery=!0;let{ahead:p}=this.getBufferAhead();if(p>.35)return;this.recoverCodecTransition(!0);return}if(o.details==="bufferStalledError"&&this.pendingBoundaryRecovery){this.recoverCodecTransition(!0);return}if(o.fatal){if(o.type===i.ErrorTypes.MEDIA_ERROR){this.recoverCodecTransition();return}if(o.type===i.ErrorTypes.NETWORK_ERROR){this.scheduleManifestRejoin(`Network error (${o.details})`);return}this.callbacks.onError("ERR_HLS_FATAL",`Fatal HLS error: ${o.details}`,!0)}}),this.startWatchdog()}catch(a){this.callbacks.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async tryAutoplay(){try{await this.media.play()}catch(e){if(e?.name==="NotAllowedError"&&!this.media.muted){this.media.muted=!0,this.callbacks.onAutoplayBlocked();try{await this.media.play()}catch{}}}}getBufferAhead(){let e=this.media.currentTime||0;try{let t=this.media.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let i=0;i<t.length;i++)if(e>=t.start(i)-.1&&e<=t.end(i)+.1){let s=t.end(i);return{ahead:Math.max(0,s-e),bufferedEnd:s}}let a=t.end(t.length-1);return{ahead:Math.max(0,a-e),bufferedEnd:a}}catch{return{ahead:0,bufferedEnd:e}}}recoverCodecTransition(e=!1){if(!this.hls||!this.currentOptions)return;let t=Date.now();if(!(!(e&&this.getBufferAhead().ahead<.25)&&t-this.lastCodecRecoveryMs<2500)){if(this.lastCodecRecoveryMs=t,this.recoveryCount++,this.codecRecoveryStep++,this.callbacks.onRecovering("Recovering stream codec boundary"),e&&this.hlsCtor){this.pendingBoundaryRecovery=!1;let{bufferedEnd:a}=this.getBufferAhead(),i=Math.max(this.media.currentTime||0,a)+.15,s=this.hls;s.once(this.hlsCtor.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.hls!==s||this.disposed||(this.media.currentTime=i,s.startLoad(i),this.tryAutoplay())})}),s.recoverMediaError();return}this.codecRecoveryStep===1?this.hls.recoverMediaError():this.codecRecoveryStep===2?(this.hls.swapAudioCodec(),this.hls.recoverMediaError()):this.codecRecoveryStep<=4?this.scheduleManifestRejoin("Resetting pipeline after codec transition"):this.callbacks.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}scheduleManifestRejoin(e){if(this.disposed||!this.currentOptions||this.retryTimer)return;if(this.retryAttempt>=6){this.callbacks.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=Math.min(16e3,1e3*Math.pow(2,this.retryAttempt));this.retryAttempt++,this.recoveryCount++,this.callbacks.onRecovering(e),this.retryTimer=setTimeout(()=>{this.retryTimer=null,!(this.disposed||!this.currentOptions)&&(this.hls?(this.hls.loadSource(this.currentOptions.url),this.hls.startLoad(this.currentOptions.isLive?-1:0)):(this.media.src=this.currentOptions.url,this.media.load()))},t)}startWatchdog(){this.watchdogTimer&&clearInterval(this.watchdogTimer),this.lastProgressAt=Date.now(),this.watchdogTimer=setInterval(()=>{!this.currentOptions?.isLive||this.media.paused||Date.now()-this.lastProgressAt>8e3&&this.hls&&(this.lastProgressAt=Date.now(),this.hls.startLoad(-1))},2e3)}jumpToLiveEdge(){this.hls&&typeof this.hls.liveSyncPosition=="number"&&(this.media.currentTime=this.hls.liveSyncPosition,this.hls.startLoad(-1))}setQualityLevel(e){this.hls&&(this.hls.currentLevel=e)}handleOnline(){this.currentOptions&&(this.retryAttempt=0,this.hls?(this.hls.loadSource(this.currentOptions.url),this.hls.startLoad(this.currentOptions.isLive?-1:0)):this.media.load())}handleVisibilityChange(e){!this.hls||!this.currentOptions?.isLive||e&&!this.media.paused&&this.hls.startLoad(-1)}emitStats(){let e=0;try{let n=this.media.buffered;for(let r=0;r<n.length;r++)if(this.media.currentTime>=n.start(r)&&this.media.currentTime<=n.end(r)){e=Math.max(0,Math.round((n.end(r)-this.media.currentTime)*10)/10);break}}catch{}let t=null;if(this.hls?.playingDate instanceof Date)t=this.hls.playingDate.getTime();else if(typeof this.media.getStartDate=="function"){let n=this.media.getStartDate();n instanceof Date&&!Number.isNaN(n.getTime())&&(t=n.getTime()+this.media.currentTime*1e3)}let a=this.hls&&this.hls.currentLevel>=0?this.hls.levels[this.hls.currentLevel]:void 0,i=this.media,s=i.videoWidth&&i.videoHeight?`${i.videoWidth}x${i.videoHeight}`:a?`${a.width}x${a.height}`:void 0;this.callbacks.onStatsUpdate({codec:a?`${a.videoCodec||"avc1"} / ${a.audioCodec||"mp4a"}`:void 0,resolution:s,bitrateKbps:a?Math.round(a.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.recoveryCount})}teardownPlayback(){this.pendingBoundaryRecovery=!1,this.retryTimer&&(clearTimeout(this.retryTimer),this.retryTimer=null),this.watchdogTimer&&(clearInterval(this.watchdogTimer),this.watchdogTimer=null),this.hls&&(this.hls.destroy(),this.hls=null),this.media.removeAttribute("src"),this.media.load()}dispose(){this.disposed=!0,this.teardownPlayback()}},ot=class{active=null;participants=new Map;register(e){this.participants.set(e.id,e)}unregister(e){this.participants.delete(e),this.active?.id===e&&(this.active=null,this.clearMediaSession())}claimActive(e){let t=this.participants.get(e);t&&(this.active&&this.active.id!==e&&this.active.pauseFromCoordinator(),this.active=t,this.syncMediaSession(t))}updateMetadata(e){this.active?.id===e&&this.syncMediaSession(this.active)}syncMediaSession(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let a=t.mediaSession,i=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:i.title,artist:i.artist,album:i.album??"OCME Broadcast Network",artwork:i.artworkUrl?[{src:i.artworkUrl,sizes:"512x512",type:"image/webp"}]:[]}));try{a.setActionHandler("play",i.onPlay),a.setActionHandler("pause",i.onPause),a.setActionHandler("previoustrack",i.onPrev??null),a.setActionHandler("nexttrack",i.onNext??null),a.setActionHandler("seekbackward",!i.isLive&&i.onSeekBy?()=>i.onSeekBy(-10):null),a.setActionHandler("seekforward",!i.isLive&&i.onSeekBy?()=>i.onSeekBy(10):null)}catch{}}clearMediaSession(){let e=typeof navigator<"u"?navigator:void 0;if(!(!e||!("mediaSession"in e)))try{e.mediaSession.metadata=null}catch{}}},D=new ot,ct=class{endpoint;allowLocalDev;lastEventAt=new Map;constructor(e,t=!1){this.allowLocalDev=t,this.endpoint=e?C(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?C(e,{allowLocalDev:this.allowLocalDev}):null}report(e){if(!this.endpoint||typeof fetch!="function")return;let t=Date.now(),a=`${e.event}:${e.targetId}`,i=this.lastEventAt.get(a)??0;if(e.event==="stall"&&t-i<6e4||e.event==="heartbeat"&&t-i<3e4)return;this.lastEventAt.set(a,t);let s=at({schemaVersion:1,...e});if(!s)return;let n=JSON.stringify(s);n.length>4096||fetch(this.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:n,keepalive:!0}).catch(()=>{})}},dt=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function N(e,t=160){return typeof e!="string"?"":e.replace(dt,"").trim().slice(0,t)}var ut=class{registeredNames=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let a=navigator.modelContext;if(!a||typeof a.registerTool!="function")return;let i=s=>{a.registerTool(s),this.registeredNames.push(s.name)};i({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{isPlaying:s.isPlaying,currentTimeSec:s.currentTimeSec,durationSec:s.durationSec,muted:s.muted,captionsEnabled:s.captionsEnabled,isLive:s.isLive}}}),i({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:N(s.title,160),channelSlug:N(s.channelSlug,64),c2paVerificationState:s.c2paVerificationState}}}),i({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:s.creators.slice(0,16).map(n=>({name:N(n.name,80),role:N(n.role,40)})),splits:s.splits.slice(0,24).map(n=>({name:N(n.name,80),role:N(n.role,40),shareBps:n.shareBps}))}}}),e==="transport"&&i({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:s,value:n})=>(s==="play"?t.play():s==="pause"?t.pause():s==="seek"&&typeof n=="number"?t.seek(n):s==="setMuted"&&typeof n=="boolean"?t.setMuted(n):s==="setCaptions"&&typeof n=="boolean"&&t.setCaptions(n),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.registeredNames=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.registeredNames)try{e.unregisterTool(t)}catch{}this.registeredNames=[]}},ae="0.1.0-beta.1",pt=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;media=null;engine=null;listeners=new Set;telemetry;webmcp=new ut;allowLocalDev;workerPath;zapTimer=null;nowPlayingTimer=null;manifestGen=0;tvGuideBySlug={};onlineHandler=()=>this.engine?.handleOnline();visHandler=()=>{typeof document<"u"&&this.engine?.handleVisibilityChange(document.visibilityState==="visible")};state;constructor(e={}){this.allowLocalDev=!!e.allowLocalDev,this.workerPath=e.workerPath,this.telemetry=new ct(null,this.allowLocalDev);let t=z[e.skinId??"ocme-liquid-glass"]??z["ocme-liquid-glass"];this.state={ready:!1,mode:e.mode??"cinema",locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:e.mode==="hero-ambient"||e.mode==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:e.mode==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(j),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null}}getState(){return this.state}getLabels(){return nt[this.state.locale]}subscribe(e){return this.listeners.add(e),e(this.state),()=>this.listeners.delete(e)}patch(e){this.state={...this.state,...e};for(let t of this.listeners)t(this.state)}attachMedia(e){this.media=e,this.engine?.dispose(),this.engine=new lt(e,{onPlaying:()=>{this.patch({isPlaying:!0,isBuffering:!1,error:null}),e.muted||D.claimActive(this.instanceId),D.updateMetadata(this.instanceId),this.state.manifest&&this.telemetry.report({event:"startup",surfaceMode:this.state.mode,targetType:this.state.manifest.kind==="live-channel"?"channel":"work",targetId:this.state.manifest.slug||this.state.manifest.provenance.contentDid||"unknown",playerVersion:ae})},onBuffering:t=>this.patch({isBuffering:t}),onTimeUpdate:(t,a)=>this.patch({currentTimeSec:t,durationSec:a}),onLevels:(t,a)=>this.patch({levels:t,currentLevel:a}),onAutoplayBlocked:()=>this.patch({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.patch({isBuffering:!0}),onError:(t,a,i)=>{this.patch({error:{code:t,message:a,fatal:i},isBuffering:!1}),this.state.manifest&&this.telemetry.report({event:"error",surfaceMode:this.state.mode,targetType:this.state.manifest.kind==="live-channel"?"channel":"work",targetId:this.state.manifest.slug||this.state.manifest.provenance.contentDid||"unknown",playerVersion:ae,errorCategory:t.includes("SSRF")?"ssrf":t.includes("AUTH")?"auth":"media"})},onStatsUpdate:t=>{let a=st(t.playingDateMs);this.patch({stats:t,liveLagSec:a})}}),D.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",artist:this.state.manifest?.epg?.nowPlaying?.creatorName||this.state.activeChannel?.name||"OCME Network",artworkUrl:this.state.manifest?.posterUrl,isLive:this.state.isLive,onPlay:()=>this.play(),onPause:()=>this.pause(),onPrev:this.state.channels.length>1?()=>void this.prevChannel():void 0,onNext:this.state.channels.length>1?()=>void this.nextChannel():void 0,onSeekBy:t=>this.seek(Math.max(0,this.state.currentTimeSec+t))})}),typeof window<"u"&&(window.addEventListener("online",this.onlineHandler),document.addEventListener("visibilitychange",this.visHandler)),this.patch({ready:!0}),this.state.manifest&&this.loadManifest(this.state.manifest)}setMode(e){this.patch({mode:e,aspectMode:e==="hero-ambient"?"cover":"contain"})}setLocale(e){this.patch({locale:e})}setConfig(e){let t=ve(e,{allowLocalDev:this.allowLocalDev});this.telemetry.setEndpoint(t.telemetryEndpoint),this.patch({config:t}),this.syncWebMcp(t.features.webmcp)}setSkin(e){let t=null;typeof e=="string"?t=z[e]??z["ocme-liquid-glass"]:t=Ce(e,{allowLocalDev:this.allowLocalDev,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.state.activeChannel?.branding.accentColor&&(t=pe(t,this.state.activeChannel.branding.accentColor)),this.patch({skin:t}))}setChannels(e){this.patch({channels:e})}async loadBootstrap(e,t){let a=this.manifestGen,i=await it(e,{allowLocalDev:this.allowLocalDev});if(!i)return this.state.channels;if(this.setConfig(i.config),this.setChannels(i.channels),this.tvGuideBySlug=i.tvGuideBySlug,a===this.manifestGen){if(t)await this.tuneChannel(t);else if(!this.state.activeChannel&&i.channels.length>0){let s=i.channels.find(U)??i.channels[0];await this.tuneChannel(s.slug)}}return i.channels}async tuneChannel(e){let t=this.state.channels.find(r=>typeof e=="number"?r.channelNumber===e:r.slug===e||String(r.channelNumber)===e);if(!t){this.patch({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}if(this.state.config.killSwitch.global||this.state.config.killSwitch.disabledChannels?.includes(t.slug)){this.patch({activeChannel:t,error:{code:"ERR_CHANNEL_DISABLED",message:this.state.config.killSwitch.reason||"Channel temporarily unavailable",fatal:!0}}),this.engine?.teardownPlayback();return}let a=this.tvGuideBySlug[t.slug],i=he(t,a),s=this.state.skin.id==="channel-brand"?pe(z["channel-brand"],t.branding.accentColor):this.state.skin;this.showZapBanner({displayNumber:t.displayNumber,title:t.name,subtitle:a?.nowPlaying?.title||t.tagline,isLive:U(t)}),this.patch({activeChannel:t,peekingChannel:null,peekingManifest:null,skin:s,error:null}),await this.loadManifest(i,{fromChannel:t});let n=this.manifestGen;this.refreshActiveNowPlaying(t,n),this.startNowPlayingPolling(t,n)}async loadManifest(e,t){this.manifestGen++,!t?.fromChannel&&this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);let a=Fe(e,{allowLocalDev:this.allowLocalDev});if(!a){this.patch({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(a.provenance.contentDid&&this.state.config.killSwitch.disabledWorks?.includes(a.provenance.contentDid)){this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,error:{code:"ERR_WORK_DISABLED",message:this.state.config.killSwitch.reason||"Work unavailable",fatal:!0}}),this.engine?.teardownPlayback();return}if(a.authStrategy==="omarchy-sentinel-session"){this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,isLive:a.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let i=a.sources[0],s=a.kind==="live-channel",n=!s&&a.status==="vod",r=this.state.config.autoplayPolicy!=="user-gesture",c=this.state.muted||this.state.config.autoplayPolicy==="muted-autoplay"||this.state.mode==="hero-ambient";if(this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:a,isLive:s,seekable:n,muted:c,error:null,levels:[]}),a.status==="coming_soon"||a.status==="offline"||a.status==="preparing"||!i){this.engine?.teardownPlayback();return}this.engine&&await this.engine.load({url:i.url,type:i.type,mimeType:i.mimeType,isLive:s,autoplay:r,muted:c,workerPath:this.workerPath,allowLocalDev:this.allowLocalDev,hlsOverrides:this.state.config.hlsOverrides})}async peekChannel(e){if(!e){this.patch({peekingChannel:null,peekingManifest:null});return}let t=this.state.channels.find(s=>s.slug===e);if(!t)return;let a=he(t,this.tvGuideBySlug[t.slug]);this.patch({peekingChannel:t,peekingManifest:a});let i=await me(t,{allowLocalDev:this.allowLocalDev}).catch(()=>null);i&&this.state.peekingChannel?.slug===e&&this.patch({peekingManifest:{...a,provenance:i.provenance??a.provenance,epg:{nowPlaying:i.nowPlaying,upcoming:i.upcoming}}})}async refreshActiveNowPlaying(e,t){let a=t??this.manifestGen,i=await me(e,{allowLocalDev:this.allowLocalDev}).catch(()=>null);!i||a!==this.manifestGen||this.state.activeChannel?.slug!==e.slug||!this.state.manifest||(this.patch({manifest:{...this.state.manifest,provenance:i.provenance??this.state.manifest.provenance,epg:{nowPlaying:i.nowPlaying,upcoming:i.upcoming}}}),D.updateMetadata(this.instanceId))}startNowPlayingPolling(e,t){this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=setInterval(()=>{if(t!==this.manifestGen||this.state.activeChannel?.slug!==e.slug){this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.refreshActiveNowPlaying(e,t)},15e3)}showZapBanner(e){this.zapTimer&&clearTimeout(this.zapTimer),this.patch({zapBanner:e}),this.zapTimer=setTimeout(()=>{this.patch({zapBanner:null})},2200)}play(){this.media&&(this.media.muted||D.claimActive(this.instanceId),this.media.play().catch(()=>{this.patch({autoplayBlocked:!0,muted:!0})}))}pause(){this.media?.pause(),this.patch({isPlaying:!1})}togglePlay(){this.media?.paused?this.play():this.pause()}setMuted(e){this.media&&(this.media.muted=e),this.patch({muted:e,autoplayBlocked:e?this.state.autoplayBlocked:!1}),!e&&this.state.isPlaying&&D.claimActive(this.instanceId)}toggleMute(){this.setMuted(!this.state.muted)}setVolume(e){let t=Math.max(0,Math.min(1,e));this.media&&(this.media.volume=t,t>0&&this.media.muted&&(this.media.muted=!1)),this.patch({volume:t,muted:t===0,autoplayBlocked:!1})}seek(e){!this.media||!this.state.seekable||(this.media.currentTime=Math.max(0,Math.min(this.state.durationSec||e,e)))}seekBy(e){this.state.seekable&&this.seek(this.state.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.patch({currentLevel:e})}toggleAspectMode(){this.patch({aspectMode:this.state.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){if(this.media)for(let t=0;t<this.media.textTracks.length;t++){let a=this.media.textTracks[t];a&&(a.kind==="captions"||a.kind==="subtitles")&&(a.mode=e?"showing":"disabled")}this.patch({captionsEnabled:e})}setShortcutsEnabled(e){this.patch({shortcutsEnabled:e})}async nextChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(a=>a.slug===this.state.activeChannel?.slug),t=this.state.channels[(e+1)%this.state.channels.length];await this.tuneChannel(t.slug)}async prevChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(a=>a.slug===this.state.activeChannel?.slug),t=this.state.channels[(e-1+this.state.channels.length)%this.state.channels.length];await this.tuneChannel(t.slug)}syncWebMcp(e){this.webmcp.sync(e,{getStateSnapshot:()=>({isPlaying:this.state.isPlaying,currentTimeSec:this.state.currentTimeSec,durationSec:this.state.durationSec,muted:this.state.muted,captionsEnabled:this.state.captionsEnabled,isLive:this.state.isLive,title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",channelSlug:this.state.activeChannel?.slug,c2paVerificationState:this.state.manifest?.provenance.c2paVerificationState??"none",creators:this.state.manifest?.provenance.creators??[],splits:this.state.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}dispose(){this.zapTimer&&clearTimeout(this.zapTimer),this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),typeof window<"u"&&(window.removeEventListener("online",this.onlineHandler),document.removeEventListener("visibilitychange",this.visHandler)),this.webmcp.unregisterAll(),D.unregister(this.instanceId),this.engine?.dispose(),this.listeners.clear()}};function ht(e){if(!e||typeof Element>"u")return!1;let t=e,a=t.tagName?.toUpperCase();return!!(a==="INPUT"||a==="TEXTAREA"||a==="SELECT"||t.isContentEditable)}function mt(e,t,a){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return a.escape(),!0;if(ht(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),a.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let i=e.key.toLowerCase();return i===" "||i==="k"?(e.preventDefault(),a.togglePlay(),!0):i==="m"?(e.preventDefault(),a.toggleMute(),!0):i==="f"?(e.preventDefault(),a.toggleFullscreen(),!0):i==="c"?(e.preventDefault(),a.toggleCaptions(),!0):i==="i"?(e.preventDefault(),a.toggleStats(),!0):i==="g"?(e.preventDefault(),a.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),a.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),a.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),a.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),a.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),a.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),a.prevChannel(),!0):/^[1-9]$/.test(i)?(e.preventDefault(),a.dialChannel(Number(i)),!0):!1}function ge(e){let t=e.trim().split(":");if(t.length===2){let a=parseFloat(t[0]??"0"),i=parseFloat(t[1]??"0");return a*60+i}if(t.length===3){let a=parseFloat(t[0]??"0"),i=parseFloat(t[1]??"0"),s=parseFloat(t[2]??"0");return a*3600+i*60+s}return 0}function gt(e,t){let a=[],i=e.replace(/\r/g,"").split(`
`),s=0;for(;s<i.length;){let n=(i[s]??"").trim();if(n.includes("-->")){let[r,c]=n.split("-->"),l=ge(r??""),u=ge(c??""),d=(i[s+1]??"").trim(),[o,p]=d.split("#xywh=");if(o&&p){let h=p.split(",").map(f=>parseInt(f,10));if(h.length===4&&h.every(f=>Number.isFinite(f)&&f>=0)){let f=o;try{f=new URL(o,t).toString()}catch{}a.push({startSec:l,endSec:u,imageUrl:f,x:h[0],y:h[1],w:h[2],h:h[3]})}}s+=2;continue}s++}return a}function ft(e,t){for(let a of e)if(t>=a.startSec&&t<a.endSec)return a;return e[e.length-1]??null}function vt(e,t,a,i=8){let s=Math.max(0,Math.min(1,e))*t,n=a/2,r=i,c=Math.max(i,t-a-i);return Math.max(r,Math.min(c,s-n))}var M='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',v={play:`<svg ${M}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${M}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${M}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${M}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${M}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${M}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,guide:`<svg ${M}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${M}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,stats:`<svg ${M}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,captions:`<svg ${M}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${M}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${M}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${M}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${M}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${M}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function bt(e){let t=e.core.palette,a=e.core.typography,i=e.core.radii,s=e.core.glass,n={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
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
  --_skin-font-sans: var(--ocme-font-sans, ${n[a.bodyFamily]??n.Inter});
  --_skin-font-display: var(--ocme-font-display, ${n[a.displayFamily]??n.Inter});
  --_skin-font-mono: var(--ocme-font-mono, ${n[a.monoFamily]??n["JetBrains Mono"]});
  --_skin-radius-panel: ${i.panelPx}px;
  --_skin-radius-capsule: ${i.capsulePx}px;
  --_skin-radius-btn: ${i.buttonPx}px;
  --_skin-glass-blur: ${s.blurPx}px;
  --_skin-glass-sat: ${s.saturatePct}%;
  --_skin-glass-alpha: ${s.panelAlpha};
  --_skin-rim-alpha: ${s.specularRimAlpha};
}`}var yt=`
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
`,wt=globalThis.HTMLElement??class{},V=null;function xt(){return typeof CSSStyleSheet>"u"?null:(V||(V=new CSSStyleSheet,V.replaceSync(yt)),V)}function g(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function $(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),a=Math.floor(t/60),i=t%60;return`${a}:${String(i).padStart(2,"0")}`}var Ee=class extends wt{static get observedAttributes(){return["mode","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;drawerOpen=!1;drawerTab="guide";statsOpen=!1;paletteOpen=!1;paletteQuery="";miniDismissed=!1;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";stageEl;videoEl;zapCanvas;posterImg;tapUnmuteBtn;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;statsHudEl;drawerEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;audioUiEl;qualitySelectEl;captionsBtn;fitBtn;pipBtn;fsBtn;guideBtn;provBtn;statsBtn;goLiveBtn;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}disconnectedCallback(){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}attributeChangedCallback(e,t,a){this.controller&&(e==="mode"&&a?this.controller.setMode(a):e==="skin"&&a?this.controller.setSkin(a):e==="locale"&&(a==="en"||a==="es")?this.controller.setLocale(a):e==="channel"&&a?this.controller.tuneChannel(a):e==="shortcuts"?this.controller.setShortcutsEnabled(a!=="off"&&a!=="false"):e==="webmcp"&&(a==="off"||a==="readonly"||a==="transport")?this.controller.syncWebMcp(a):e==="bootstrap-url"&&a&&this.controller.loadBootstrap(a,this.getAttribute("channel")??void 0))}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){this.ensureController(),this.controller.setSkin(e)}set mode(e){this.ensureController(),this.controller.setMode(e)}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(a=>{let i=a.some(s=>s.isIntersecting);this.controller?.getState().mode==="mini-dock"&&(this.stageEl.style.display=i||this.miniDismissed?"none":"block")}),this.sentinelObserver.observe(t))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("locale")||"en",a=this.getAttribute("skin")||"ocme-liquid-glass",i=this.getAttribute("worker-path")||void 0,s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";this.controller=new pt({mode:e,locale:t,skinId:a,workerPath:i,allowLocalDev:s}),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(n=>this.renderState(n))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:ae},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=xt();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]),e.innerHTML=`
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
              <button type="button" class="btn glass" data-act="fit" aria-label="Fit or Fill">${v.fit}</button>
              <button type="button" class="btn glass desktop-only" data-act="stats" aria-label="Stats for Nerds">${v.stats}</button>
              <button type="button" class="btn glass" data-act="guide" aria-label="Channel Guide">${v.guide}<span class="btn-label">Guide</span></button>
              <button type="button" class="btn glass" data-act="provenance" aria-label="Provenance and Split Sheet">${v.shield}<span class="btn-label">Provenance</span></button>
            </div>
          </div>

          <div class="bottom-zone">
            <div class="unmute-row">
              <button type="button" class="tap-unmute" data-act="unmute" hidden>${v.muted}<span>Tap to Unmute</span></button>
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
                  <button type="button" class="btn" data-act="play" aria-label="Play" aria-pressed="false">${v.play}</button>
                  <button type="button" class="btn" data-act="mute" aria-label="Mute">${v.volume}</button>
                  <input class="volume-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
                  <span class="time-readout">LIVE</span>
                </div>
                <div class="controls-right">
                  <select class="btn desktop-only" data-act="quality" aria-label="Stream quality" hidden></select>
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${v.captions}</button>
                  <button type="button" class="btn desktop-only" data-act="palette" aria-label="Command Palette" hidden>${v.command}</button>
                  <button type="button" class="btn" data-act="pip" aria-label="Picture in Picture">${v.pip}</button>
                  <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen">${v.fullscreen}</button>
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
            <button type="button" class="btn" data-act="prev" aria-label="Previous channel">${v.prev}</button>
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${v.play}</button>
            <button type="button" class="btn" data-act="next" aria-label="Next channel">${v.next}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${v.muted}</button>
            <button type="button" class="btn" data-act="dismiss-mini" aria-label="Dismiss mini player">${v.close}</button>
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
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${v.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${v.volume}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${v.shield}<span class="btn-label">Credits</span></button>
            </div>
          </div>
        </div>

        <aside class="drawer glass" part="drawer" aria-label="Guide and Provenance Drawer">
          <div class="drawer-header">
            <div class="tabs" role="tablist">
              <button type="button" class="btn" role="tab" data-tab="guide" aria-selected="true">Guide</button>
              <button type="button" class="btn" role="tab" data-tab="provenance" aria-selected="false">Provenance</button>
            </div>
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${v.close}</button>
          </div>
          <div class="drawer-body"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette">
          <div class="palette-box glass">
            <div class="drawer-header">
              <strong>Command Palette</strong>
              <button type="button" class="btn" data-act="close-palette" aria-label="Close command palette">${v.close}</button>
            </div>
            <input class="palette-input" type="search" placeholder="Dial channel or run command..." aria-label="Search channels and commands" />
            <div class="drawer-body palette-list"></div>
          </div>
        </div>
      </div>
    `,this.stageEl=e.querySelector(".stage"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.tapUnmuteBtn=e.querySelector('[data-act="unmute"]'),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.statsHudEl=e.querySelector(".stats-hud"),this.drawerEl=e.querySelector(".drawer"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.miniBarEl=e.querySelector(".mini-bar"),this.audioUiEl=e.querySelector(".audio-ui"),this.qualitySelectEl=e.querySelector('[data-act="quality"]'),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.pipBtn=e.querySelector('[data-act="pip"]'),this.fsBtn=e.querySelector('[data-act="fullscreen"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.statsBtn=e.querySelector('[data-act="stats"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.bindUiEvents(e)}bindUiEvents(e){this.stageEl.addEventListener("pointermove",()=>this.wakeHud()),this.stageEl.addEventListener("pointerleave",()=>this.scheduleHudHide(600)),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerdown",t=>{if(t.pointerType==="touch"&&!this.hudVisible&&!t.target?.closest('[data-act="unmute"]')){t.stopPropagation(),this.wakeHud();return}this.wakeHud()}),this.videoEl.addEventListener("click",()=>{this.controller?.getState().manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}),e.addEventListener("click",t=>{let a=t.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd]");if(!a||!this.controller)return;let i=a.dataset.tab;if(i==="guide"||i==="provenance"){this.drawerTab=i,this.renderDrawer(this.controller.getState());return}let s=a.dataset.tune;if(s){this.triggerZapWithCrossfade(s);return}let n=a.dataset.peek;if(n!==void 0){this.controller.peekChannel(n||null);return}let r=a.dataset.cmd;if(r){this.executeCommand(r);return}switch(a.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"unmute":this.controller.setMuted(!1);break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"pip":this.togglePictureInPicture();break;case"fullscreen":this.toggleFullscreen();break;case"stats":this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState());break;case"guide":this.openDrawer("guide",a);break;case"provenance":this.openDrawer("provenance",a);break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(a);break;case"close-palette":this.closePalette();break;case"dismiss-mini":this.miniDismissed=!0,this.stageEl.style.display="none";break;case"retry":this.controller.getState().activeChannel?this.controller.tuneChannel(this.controller.getState().activeChannel.slug):this.controller.getState().manifest&&this.controller.loadManifest(this.controller.getState().manifest);break}}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))}),this.qualitySelectEl.addEventListener("change",()=>{this.controller?.setQualityLevel(parseInt(this.qualitySelectEl.value,10))}),this.scrubWrap.addEventListener("click",t=>{let a=this.controller?.getState();if(!a||!a.seekable||!a.durationSec)return;let i=this.scrubWrap.getBoundingClientRect(),s=Math.max(0,Math.min(1,(t.clientX-i.left)/Math.max(1,i.width)));this.controller?.seek(s*a.durationSec)}),this.scrubWrap.addEventListener("pointermove",t=>{let a=this.controller?.getState();if(!a||!a.seekable||!a.durationSec||this.sprites.length===0){this.spriteTip.classList.remove("visible");return}let i=this.scrubWrap.getBoundingClientRect(),s=Math.max(0,Math.min(1,(t.clientX-i.left)/Math.max(1,i.width))),n=ft(this.sprites,s*a.durationSec);n&&(this.spriteTip.style.left=`${vt(s,i.width,n.w,8)}px`,this.spriteTip.style.width=`${n.w}px`,this.spriteTip.style.height=`${n.h}px`,this.spriteTip.style.backgroundImage=`url("${n.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${n.x}px -${n.y}px`,this.spriteTip.classList.add("visible"))}),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")}),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",t=>{if(!this.controller)return;let a=this.controller.getState();mt(t,{enabled:a.shortcutsEnabled,isCinemaMode:a.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!a.captionsEnabled),toggleStats:()=>{this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())},toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.openDrawer("guide",this.guideBtn)},togglePalette:()=>{this.paletteOpen?this.closePalette():this.openPalette(this.stageEl)},seekBy:i=>this.controller?.seekBy(i),adjustVolume:i=>this.controller?.setVolume(a.volume+i),dialChannel:i=>void this.controller?.tuneChannel(i),prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen?this.closeDrawer():this.statsOpen&&(this.statsOpen=!1,this.renderStats(this.controller.getState()))}})})}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),await this.controller?.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(2600)}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let a=!!this.shadowRoot?.activeElement;!t.isPlaying||this.drawerOpen||this.paletteOpen||t.error||a||t.mode==="mini-dock"||t.mode==="audio-card"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||document.fullscreenElement===this)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.classList.add("open"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.classList.add("open"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-stats"?(this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}async togglePictureInPicture(){if(!this.controller||this.controller.getState().manifest?.publicMode?.allowPip===!1)return;let e=window.documentPictureInPicture;if(window.top===window&&e){if(e.window){e.window.close();return}try{let t=await e.requestWindow({width:420,height:240});if("CSSStyleSheet"in t){let a=new t.CSSStyleSheet;a.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),t.document.adoptedStyleSheets=[a]}t.document.body.append(this.videoEl),t.addEventListener("pagehide",()=>{this.stageEl.prepend(this.videoEl)},{once:!0});return}catch{}}document.pictureInPictureElement?await document.exitPictureInPicture().catch(()=>{}):typeof this.videoEl.requestPictureInPicture=="function"&&await this.videoEl.requestPictureInPicture().catch(()=>{})}async toggleFullscreen(){document.fullscreenElement?await document.exitFullscreen().catch(()=>{}):typeof this.requestFullscreen=="function"&&await this.requestFullscreen().catch(()=>{})}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(bt(e.skin)),this.lastSkinKey=t),this.stageEl.className=`stage mode-${e.mode} ${e.aspectMode==="cover"?"aspect-cover":""} ${this.hudVisible?"hud-visible":""}`,e.mode==="mini-dock"&&!this.miniDismissed&&(this.stageEl.style.display="block"),e.isPlaying&&this.zapCanvas.classList.remove("visible");let a=this.controller.getLabels(),i=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),s=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",n=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=i,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.activeChannel?.shortName||s,this.nowTitleEl.textContent=s,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${n} \xB7 ${e.liveLagSec}s behind edge`:n;let r=e.manifest?.posterUrl||this.getAttribute("poster");r&&!e.isPlaying?(this.posterImg.src=r,this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible"),this.tapUnmuteBtn.hidden=!e.muted||!e.isPlaying&&!e.autoplayBlocked,this.tapUnmuteBtn.innerHTML=`${v.muted}<span>${g(a.tapToUnmute)}</span>`,this.playBtn.innerHTML=e.isPlaying?v.pause:v.play,this.playBtn.setAttribute("aria-label",e.isPlaying?a.pause:a.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying)),this.muteBtn.innerHTML=e.muted?v.muted:v.volume,this.muteBtn.setAttribute("aria-label",e.muted?a.unmute:a.mute),this.volSlider.value=String(e.muted?0:e.volume);let c=this.miniBarEl.querySelector('[data-mini="title"]'),l=this.miniBarEl.querySelector('[data-mini="sub"]'),u=this.miniBarEl.querySelector('[data-act="play"]'),d=this.miniBarEl.querySelector('[data-act="mute"]');c&&(c.textContent=s),l&&(l.textContent=`${i} \xB7 ${e.isLive?a.live:$(e.currentTimeSec)}`),u&&(u.innerHTML=e.isPlaying?v.pause:v.play),d&&(d.innerHTML=e.muted?v.muted:v.volume);let o=this.audioUiEl.querySelector('[data-audio="title"]'),p=this.audioUiEl.querySelector('[data-audio="sub"]'),h=this.audioUiEl.querySelector('[data-audio="time"]'),f=this.audioUiEl.querySelector('[data-act="play"]');if(o&&(o.textContent=s),p&&(p.textContent=n),h&&(h.textContent=`${$(e.currentTimeSec)} / ${$(e.durationSec)}`),f&&(f.innerHTML=e.isPlaying?v.pause:v.play),e.seekable&&e.durationSec>0){let m=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100));this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(m))),this.scrubWrap.setAttribute("aria-valuetext",`${$(e.currentTimeSec)} of ${$(e.durationSec)}`),this.scrubFill.style.width=`${m}%`,this.timeReadout.textContent=`${$(e.currentTimeSec)} / ${$(e.durationSec)}`}else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar");let m=e.manifest?.epg?.nowPlaying,k=100;m?.startTimeMs&&m?.endTimeMs&&m.endTimeMs>m.startTimeMs&&(k=Math.max(0,Math.min(100,(Date.now()-m.startTimeMs)/(m.endTimeMs-m.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(k))),this.scrubFill.style.width=`${k}%`,this.timeReadout.textContent=e.isLive?a.live:"0:00"}if(this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18),this.goLiveBtn.textContent=a.goLive,e.levels.length>1){this.qualitySelectEl.hidden=!1;let m=e.levels.map(k=>`${k.index}:${k.height}`).join(",");this.qualitySelectEl.dataset.key!==m&&(this.qualitySelectEl.dataset.key=m,this.qualitySelectEl.innerHTML='<option value="-1">Auto</option>'+e.levels.map(k=>`<option value="${k.index}">${k.height}p</option>`).join("")),this.qualitySelectEl.value=String(e.currentLevel)}else this.qualitySelectEl.hidden=!0;this.guideBtn.hidden=!e.config.features.channelSwitcher,this.provBtn.hidden=!e.config.features.provenanceDrawer,this.statsBtn.hidden=!e.config.features.statsHud,this.pipBtn.hidden=!e.config.features.pip||e.manifest?.publicMode?.allowPip===!1;let S=this.shadowRoot?.querySelector('[data-act="palette"]');S&&(S.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e),e.zapBanner?(this.zapOsdEl.innerHTML=`
        <div class="zap-head">
          <span class="ch-num">${g(e.zapBanner.displayNumber)}</span>
          ${e.zapBanner.isLive?'<span class="live-badge">LIVE</span>':""}
        </div>
        <strong class="zap-title">${g(e.zapBanner.title)}</strong>
        <span class="zap-sub">${g(e.zapBanner.subtitle)}</span>
      `,this.zapOsdEl.classList.add("visible")):this.zapOsdEl.classList.remove("visible");let y=e.manifest?.status;if(e.error?.fatal||y==="offline"||y==="coming_soon"||y==="preparing"){let m=e.error?.fatal?e.error.message:y==="coming_soon"?a.comingSoonMessage:y==="preparing"?a.preparingMessage:a.offlineMessage;this.statusSlateEl.innerHTML=`
        <span class="ch-num">${g(i)}</span>
        <strong class="slate-title">${g(s)}</strong>
        <p class="slate-msg">${g(m)}</p>
        ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${g(a.retry)}</button>`:""}
      `,this.statusSlateEl.classList.add("visible")}else this.statusSlateEl.classList.remove("visible");this.statsOpen&&this.renderStats(e),this.drawerOpen&&this.renderDrawer(e);let w=`${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}`;w!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=w,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],a=t.map(s=>s.src).join("|");if(a!==this.loadedCaptionsKey){this.loadedCaptionsKey=a,this.videoEl.querySelectorAll("track").forEach(s=>s.remove());for(let s of t){let n=document.createElement("track");n.kind="captions",n.src=s.src,n.srclang=s.srclang,n.label=s.label,s.default&&(n.default=!0),this.videoEl.appendChild(n)}this.captionsBtn.hidden=t.length===0}let i=e.manifest?.spriteVttUrl??"";if(i!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=i,this.sprites=[],i)){let s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",n=C(i,{allowLocalDev:s});n&&fetch(n).then(r=>r.ok?r.text():"").then(r=>{r&&(this.sprites=gt(r,n))}).catch(()=>{})}}renderStats(e){if(!this.statsOpen){this.statsHudEl.classList.remove("visible");return}this.statsHudEl.innerHTML=`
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
               ${U(c)?`<button type="button" class="btn btn-accent" data-tune="${g(c.slug)}">${g(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${g(t.returnToPlaying)}</button>
             </div>
           </div>`:"",d=e.channels.map(o=>{let p=o.slug===e.activeChannel?.slug,h=U(o);return`<div class="ch-row ${p?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${g(o.displayNumber)}${h?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${g(o.name)}</div>
              <div class="ch-tag">${g(o.tagline)}</div>
            </div>
            <div class="ch-btns">
              <button type="button" class="btn" data-peek="${g(o.slug)}">Peek</button>
              ${h?`<button type="button" class="btn btn-accent" data-tune="${g(o.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=u+(d||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,i=a?.c2paVerificationState??"none",s=this.c2paLabel(i),n=a?.splits&&a.splits.length>0?a.splits.map(c=>`<div class="split-row">
                <span>${g(c.name)} (${g(c.role)}${c.rightsSide?` \xB7 ${g(c.rightsSide)}`:""})</span>
                <strong>${(c.shareBps/100).toFixed(2)}% (${c.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${g(a?.splitState??"dynamic")}</div>`,r=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${g(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${g(a.showrunner.name)}</a>`:g(a.showrunner.name)}</div>`:"";this.drawerBodyEl.innerHTML=`
      <div class="trust-panel">
        ${s?`<span class="c2pa-badge c2pa-${g(i)}">${g(s)}</span>`:""}
        ${i==="registry_attested"?'<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>':""}
        ${r}
        <div class="trust-heading">${g(t.splitSheet)}</div>
        ${n}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),a=[...e.channels.map(i=>({label:`${i.displayNumber} \xB7 ${i.name}`,cmd:`tune:${i.slug}`})),{label:"Toggle Stats for Nerds (I)",cmd:"toggle-stats"},{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(i=>!t||i.label.toLowerCase().includes(t));this.paletteListEl.innerHTML=a.map(i=>`<button type="button" class="btn palette-item" data-cmd="${g(i.cmd)}">${g(i.label)}</button>`).join("")}};function ie(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,Ee)}ie();export{Ee as OcmePlayerElement,ie as defineOcmePlayer};
