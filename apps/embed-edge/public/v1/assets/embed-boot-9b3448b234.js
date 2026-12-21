var ut=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],pt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,$e=/[\u0000-\u001f\u007f\s]/;var ht=/^[a-z0-9][a-z0-9-]{0,62}$/;function mt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>pt.test(i))||/^\d+$/.test(e))}function _e(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||$e.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||mt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||ut.some(s=>t===s||t.endsWith(`.${s}`)))}function gt(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||$e.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!_e(n)||!_e(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function xe(e,t=!1){return gt(e,{requireOriginOnly:!0,allowLocalDev:t})}function Be(e){return typeof e=="string"&&ht.test(e)}var Oe={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};var ft=/^[a-z0-9][a-z0-9-]{0,62}$/;function Ie(e){return typeof e=="string"&&ft.test(e)}var z="ocme-player",H=1,bt=16*1024,vt=/^[a-zA-Z0-9_-]{8,64}$/,yt=new Set(["ocme:hello","play","pause","seek","setMuted","setVolume","setCaptions","getState","tuneChannelBySlug"]);function Ne(e){if(!e||typeof e!="object"||Array.isArray(e))return null;try{if(JSON.stringify(e).length>bt)return null}catch{return null}let t=e;if(t.ns!==z||t.v!==H||typeof t.instanceId!="string"||!vt.test(t.instanceId)||t.id!==void 0&&(typeof t.id!="string"||t.id.length>64)||typeof t.type!="string"||!yt.has(t.type))return null;let i=t.payload&&typeof t.payload=="object"?t.payload:{};switch(t.type){case"ocme:hello":return{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"ocme:hello",payload:{allowChannelSwitch:!!i.allowChannelSwitch}};case"play":case"pause":case"getState":return{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:t.type,payload:{}};case"seek":return typeof i.timeSec!="number"||!Number.isFinite(i.timeSec)||i.timeSec<0?null:{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"seek",payload:{timeSec:i.timeSec}};case"setMuted":return typeof i.muted!="boolean"?null:{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setMuted",payload:{muted:i.muted}};case"setVolume":return typeof i.volume!="number"||!Number.isFinite(i.volume)?null:{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setVolume",payload:{volume:Math.max(0,Math.min(1,i.volume))}};case"setCaptions":return typeof i.enabled!="boolean"?null:{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setCaptions",payload:{enabled:i.enabled,...typeof i.srclang=="string"&&/^[a-zA-Z-]{2,16}$/.test(i.srclang)?{srclang:i.srclang}:{}}};case"tuneChannelBySlug":return Ie(i.slug)?{ns:z,v:H,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"tuneChannelBySlug",payload:{slug:i.slug}}:null;default:return null}}var wt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],xt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,Je=/[\u0000-\u001f\u007f\s]/,kt=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,512}$/,St=/^[a-z0-9][a-z0-9-]{0,62}$/;function Et(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>xt.test(i))||/^\d+$/.test(e))}function Re(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||Je.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Et(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||wt.some(s=>t===s||t.endsWith(`.${s}`)))}function E(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||Je.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!Re(n)||!Re(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Ce(e,t=!1){return E(e,{requireOriginOnly:!0,allowLocalDev:t})}function ee(e,t=!1){let i=E(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Qe(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:kt.test(e)}function Ct(e){return typeof e=="string"&&St.test(e)}var Lt=/^#[0-9a-fA-F]{6}$/;function At(e){if(typeof e!="string")return null;let t=e.trim();if(Lt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function b(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function _(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Pt(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function X(e,t,i,a){return Math.round(Pt(e,t,i,a))}function ne(e,t,i){return typeof e=="string"&&t.includes(e)?e:i}function Mt(e){let t=Math.max(1,Math.min(999999,Math.trunc(e)));return`CH ${String(t).padStart(2,"0")}`}function W(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function Dt(e){return[...e].sort((t,i)=>{if(t.sortOrder!==i.sortOrder)return t.sortOrder-i.sortOrder;let a=t.channelNumber>0?t.channelNumber:Number.MAX_SAFE_INTEGER,s=i.channelNumber>0?i.channelNumber:Number.MAX_SAFE_INTEGER;return a!==s?a-s:t.name.localeCompare(i.name)})}function Tt(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:"public"}function _t(e,t={}){let i=_(e);if(!i)return null;let a=t.allowLocalDev===!0,s=g=>E(g,{allowLocalDev:a}),r=g=>Ce(g,a),n=Tt(i.directoryVisibility),c=n==="coming_soon",o=b(i.id,128),d=b(i.name,160),l=b(i.slug,80).toLowerCase();if(l&&!Ct(l))return null;let p=l||(c?null:"");if(!o||!d||!p&&!c)return null;let h=r(i.publicOrigin)??r(i.url);if(!h&&!c)return null;let m=_(i.branding)??{},u=_(m.streamOverrides)??{},S=s(i.hlsMasterUrl)??s(u.hlsMasterUrl)??s(i.hlsUrl)??s(u.hlsUrl)??(h?`${h}/api/hls/channel/master.m3u8`:""),k=s(i.hlsUrl)??s(u.hlsUrl)??S,D=s(i.nowPlayingUrl)??s(u.nowPlayingUrl)??(h?`${h}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`:""),w=s(i.tvGuideUrl)??s(u.tvGuideUrl)??(h?`${h}/tv-guide`:""),L=typeof i.channelNumber=="number"&&Number.isInteger(i.channelNumber)&&i.channelNumber>=1&&i.channelNumber<=999999?i.channelNumber:0,y=typeof i.sortOrder=="number"&&Number.isInteger(i.sortOrder)?i.sortOrder:100,x=Array.isArray(m.originAliases)?m.originAliases.map(r).filter(g=>!!g).slice(0,10):void 0,P=Array.isArray(m.socialLinks)?m.socialLinks.map(g=>{let C=_(g);if(!C)return null;let Y=b(C.platform,32),Z=s(C.url);return Y&&Z?{platform:Y,url:Z}:null}).filter(g=>!!g).slice(0,12):void 0,A=ee(m.logoUrl,a)?s(m.logoUrl):null,R=ee(m.posterUrl,a)?s(m.posterUrl):null,we=At(m.accentColor),pe=!!(i.isFeatured??m.isFeatured),F=i.featuredRank??m.featuredRank,te=typeof F=="number"&&Number.isInteger(F)&&F>=1&&F<=3?F:null,I={displayName:b(m.displayName,160)||d,shortName:b(m.shortName,40)||b(i.shortName,40)||d,tagline:b(m.tagline,200)||b(i.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:pe,featuredRank:te,featuredBadge:b(i.featuredBadge??m.featuredBadge,40)||null,logoUrl:A,posterUrl:R,accentColor:we,originAliases:x,socialLinks:P,placeholder:!!m.placeholder},ie=i.category===null?null:b(i.category,64)||void 0,ae=Array.isArray(i.tags)?i.tags.map(g=>b(g,40)).filter(g=>!!g).slice(0,24):void 0,se=i.language===null?null:b(i.language,16)||void 0,O=_(i.liveState),re=O?{...typeof O.isLive=="boolean"?{isLive:O.isLive}:{},...b(O.channelMode,32)?{channelMode:b(O.channelMode,32)}:{},...O.lastHeartbeatAt===null?{lastHeartbeatAt:null}:b(O.lastHeartbeatAt,64)?{lastHeartbeatAt:b(O.lastHeartbeatAt,64)}:{}}:void 0;return{id:o,name:d,shortName:I.shortName,slug:p,tagline:I.tagline,description:b(i.description,500)||void 0,channelNumber:L,displayNumber:b(i.displayNumber,24)||(L>0?Mt(L):"CH --"),sortOrder:y,directoryVisibility:n,status:b(i.status,32)||void 0,...ie!==void 0?{category:ie}:{},...ae?{tags:ae}:{},...se!==void 0?{language:se}:{},...re?{liveState:re}:{},url:s(i.url)??h??"",publicOrigin:h,broadcasterDid:b(i.broadcasterDid,512),hlsUrl:k,hlsMasterUrl:S,nowPlayingUrl:D,tvGuideUrl:w,isFeatured:pe,featuredRank:te,featuredBadge:I.featuredBadge??null,branding:I,version:typeof i.version=="number"&&Number.isInteger(i.version)?i.version:1,updatedAt:b(i.updatedAt,64)||void 0}}var ve={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};function Ue(e,t=64,i=256){if(!Array.isArray(e))return[];let a=[];for(let s of e){let r=b(s,i);if(r&&a.push(r),a.length>=t)break}return a}function et(e,t={}){let i=_(e);if(!i)return structuredClone(ve);let a=t.allowLocalDev===!0,s=ve,r=s.features,n=s.hlsOverrides,c=i.autoplayPolicy==="user-gesture"||i.autoplayPolicy==="muted-autoplay"?i.autoplayPolicy:s.autoplayPolicy,o=typeof i.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(i.defaultSkinId.trim())?i.defaultSkinId.trim():s.defaultSkinId,d=Array.isArray(i.allowedEmbedOrigins)?i.allowedEmbedOrigins.map(y=>Ce(y,a)).filter(y=>!!y).slice(0,128):[],l=_(i.killSwitch)??{},p=Array.isArray(l.blockedEmbedOrigins)?l.blockedEmbedOrigins.map(y=>Ce(y,a)).filter(y=>!!y).slice(0,128):[],h=_(i.features)??{},m=h.webmcp==="readonly"||h.webmcp==="transport"?h.webmcp:"off",u=_(i.hlsOverrides)??{},S=(y,x)=>typeof y=="boolean"?y:x,k={liveSyncDurationCount:X(u.liveSyncDurationCount,2,8,n.liveSyncDurationCount),liveMaxLatencyDurationCount:X(u.liveMaxLatencyDurationCount,4,16,n.liveMaxLatencyDurationCount),maxBufferLength:X(u.maxBufferLength,10,60,n.maxBufferLength),maxMaxBufferLength:X(u.maxMaxBufferLength,20,120,n.maxMaxBufferLength),backBufferLength:X(u.backBufferLength,0,90,n.backBufferLength),capLevelToPlayerSize:S(u.capLevelToPlayerSize,n.capLevelToPlayerSize),abrEwmaDefaultEstimate:X(u.abrEwmaDefaultEstimate,25e4,15e6,n.abrEwmaDefaultEstimate)},D=i.telemetryEndpoint==null?null:E(i.telemetryEndpoint,{allowLocalDev:a}),w=typeof i.castReceiverAppId=="string"?i.castReceiverAppId.trim().toUpperCase():"",L=/^[A-F0-9]{8}$/.test(w)?w:void 0;return{schemaVersion:1,autoplayPolicy:c,defaultSkinId:o,...L?{castReceiverAppId:L}:{},allowedEmbedOrigins:d,killSwitch:{global:!!l.global,reason:b(l.reason,200)||void 0,disabledChannels:Ue(l.disabledChannels,1e3,80),disabledWorks:Ue(l.disabledWorks,256,512),blockedEmbedOrigins:p},features:{channelSwitcher:S(h.channelSwitcher,r.channelSwitcher),pip:S(h.pip,r.pip),airplay:S(h.airplay,r.airplay),cast:S(h.cast,r.cast),provenanceDrawer:S(h.provenanceDrawer,r.provenanceDrawer),statsHud:S(h.statsHud,r.statsHud),commandPalette:S(h.commandPalette,r.commandPalette),webmcp:m},hlsOverrides:k,telemetryEndpoint:D}}function tt(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function $t(e,t="registry"){if(typeof e!="string")return"none";let i=e.trim().toLowerCase();return i==="failed"||i==="invalid"?"failed":i==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":i==="registry_attested"||i==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":i==="self_asserted"||i==="self_asserted_unverified"||i==="detected"?"self_asserted_unverified":"none"}function it(e,t={}){let i=t.shareScale===100?100:1e4,a=t.allowLocalDev===!0,s=[];for(let c of e){let o=_(c);if(!o)continue;let d=b(o.name??o.creatorName,120);if(!d)continue;let l=b(o.role,48)||"contributor",p=o.rightsSide==="master"||o.rightsSide==="composition"||o.rightsSide==="performance"||o.rightsSide==="unclassified"?o.rightsSide:void 0,h=0;if(typeof o.shareBps=="number"&&Number.isFinite(o.shareBps)?h=Math.round(o.shareBps):typeof o.shares=="number"&&Number.isFinite(o.shares)?h=Math.round(i===100?o.shares*100:o.shares):typeof o.sharePercent=="number"&&Number.isFinite(o.sharePercent)&&(h=Math.round(o.sharePercent*100)),h<0||h>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let m=E(o.cubiUrl??o.creatorCubiUrl,{allowLocalDev:a})??void 0;s.push({name:d,role:l,...p?{rightsSide:p}:{},shareBps:h,...m?{cubiUrl:m}:{}})}let r=t.splitState??(s.length>0?"complete":"unallocated");if(r!=="complete")return{splitState:r,splits:s,valid:!0};if(s.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let n=new Map;for(let c of s){let o=c.rightsSide??"default";n.set(o,(n.get(o)??0)+c.shareBps)}for(let[c,o]of n)if(o!==1e4)return{splitState:"unallocated",splits:s,valid:!1,reason:`split_pool_${c}_sum_${o}_expected_10000`};return{splitState:"complete",splits:s,valid:!0}}function Bt(e,t={}){let i=_(e);if(!i)return null;let a=t.allowLocalDev===!0,s=y=>E(y,{allowLocalDev:a})??void 0,r=ne(i.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),n=ne(i.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),c=ne(i.status,["live","vod","offline","coming_soon","preparing"],r==="live-channel"?"live":"vod"),o=b(i.title,200);if(!o)return null;let d=Array.isArray(i.sources)?i.sources:[],l=[];for(let y of d){let x=_(y);if(!x)continue;let P=E(x.url,{allowLocalDev:a});if(!P)continue;let A=ne(x.type,["hls","mp4","m4a","opus"],P.includes(".m3u8")?"hls":"mp4");l.push({url:P,type:A,mimeType:tt(typeof x.mimeType=="string"?x.mimeType:void 0),label:b(x.label,48)||void 0})}let p=_(i.provenance)??{},h=Array.isArray(p.splits)?it(p.splits,{splitState:p.splitState==="complete"||p.splitState==="unallocated"||p.splitState==="dynamic"?p.splitState:void 0,allowLocalDev:a}):{splitState:r==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},m=ne(p.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),u=y=>Qe(y)?y:void 0,S=Array.isArray(p.creators)?p.creators.map(y=>{let x=_(y);if(!x)return null;let P=b(x.name,120);return P?{name:P,did:u(x.did),url:s(x.url),role:b(x.role,48)||void 0,itemCount:typeof x.itemCount=="number"?x.itemCount:void 0}:null}).filter(y=>!!y):[],k=_(p.showrunner),D={c2paVerificationState:m,c2paSignerCn:b(p.c2paSignerCn,120)||void 0,c2paClaimGenerator:b(p.c2paClaimGenerator,120)||void 0,contentDid:u(p.contentDid),playlistDid:u(p.playlistDid),broadcasterDid:u(p.broadcasterDid),showrunner:k&&b(k.name,120)?{name:b(k.name,120),did:u(k.did),url:s(k.url),didVerified:!!k.didVerified}:void 0,creators:S,splitState:h.splitState,splits:h.splits},w=_(i.publicMode),L=_(i.epg);return{schemaVersion:1,kind:r,authStrategy:n,status:c,channelNumber:typeof i.channelNumber=="number"?i.channelNumber:void 0,slug:b(i.slug,64)||void 0,title:o,subtitle:b(i.subtitle,200)||void 0,sources:l,posterUrl:ee(i.posterUrl,a)?s(i.posterUrl):void 0,artwork:Array.isArray(i.artwork)?i.artwork.map(y=>{let x=_(y);if(!x)return null;let P=ee(x.src,a)?s(x.src):void 0;if(!P)return null;let A=b(x.sizes,32)||void 0,R=b(x.type,48)||void 0;return{src:P,...A?{sizes:A}:{},...R?{type:R}:{}}}).filter(y=>y!==null).slice(0,12):void 0,prerollUrl:s(i.prerollUrl),spriteVttUrl:s(i.spriteVttUrl),captions:Array.isArray(i.captions)?i.captions.map(y=>{let x=_(y);if(!x)return null;let P=s(x.src),A=b(x.srclang,16),R=b(x.label,64);return P&&A&&R?{src:P,srclang:A,label:R,default:!!x.default}:null}).filter(y=>y!==null):void 0,peaksUrl:s(i.peaksUrl),telemetryTrackUrl:s(i.telemetryTrackUrl),telemetryFormat:i.telemetryFormat==="ocme-telemetry/v1"||i.telemetryFormat==="ocme-telemetry-v1"||i.telemetryFormat==="gpx"||i.telemetryFormat==="gpmf"?i.telemetryFormat:void 0,publicMode:w?{allowPip:typeof w.allowPip=="boolean"?w.allowPip:!0,disableDownload:!!w.disableDownload,disableStageClickToPlay:!!w.disableStageClickToPlay}:void 0,provenance:D,epg:L?{nowPlaying:L.nowPlaying,upcoming:Array.isArray(L.upcoming)?L.upcoming:[]}:void 0}}var Ot=/^#[0-9a-fA-F]{6}$/;function Le(e){if(typeof e!="string")return null;let t=e.trim();if(Ot.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function at(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function It(e,t,i){let a=s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0");return`#${a(e)}${a(t)}${a(i)}`}function ke(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function Fe(e){let[t,i,a]=at(e);return .2126*ke(t)+.7152*ke(i)+.0722*ke(a)}function ze(e,t){let i=Fe(e),a=Fe(t),s=Math.max(i,a),r=Math.min(i,a);return(s+.05)/(r+.05)}function st(e,t="#090a10",i=4.5){let a=Le(e)??"#818cf8",s=Le(t)??"#090a10";if(ze(a,s)>=i)return a;let[r,n,c]=at(a),o=[244,246,251];for(let d=1;d<=40;d++){let l=d/40,p=It(r+(o[0]-r)*l,n+(o[1]-n)*l,c+(o[2]-c)*l);if(ze(p,s)>=i)return p}return"#818cf8"}function Se(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function J(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Ae(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function le(e,t,i,a){return Math.round(Ae(e,t,i,a))}var Nt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],Rt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,rt=/[\u0000-\u001f\u007f\s]/,Ut=/^[a-zA-Z0-9._/-]+$/;function Ft(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>Rt.test(i))||/^\d+$/.test(e))}function He(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||rt.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||Ft(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||Nt.some(s=>t===s||t.endsWith(`.${s}`)))}function nt(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||rt.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!He(n)||!He(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function zt(e,t=!1){let i=nt(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Ht(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!Ut.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var Vt=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),qt={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},be={light:!1,...qt};function Ee(e,t){return typeof e=="string"&&Vt.has(e.trim())?e.trim():t}function he(e,t){return Le(e)??t}function Wt(e){let t=!!e.light,i=he(e.background,be.background),a=he(e.panelBg,be.panelBg),s=(n,c=4.5)=>t?n:st(n,a,c),r={light:t};for(let[n,c]of Object.entries(be))n!=="light"&&(r[n]=he(e[n],n==="chassis"?i:c));return r.panelBg=a,r.accent=s(r.accent,4.5),r.secondary=s(r.secondary,3.5),r.muted=s(r.muted,4.5),r.inkMeta=s(r.inkMeta,4.5),r.inkDomain=s(r.inkDomain,4.5),r.accentBright=he(e.accentBright,r.accent),r}function lt(e,t={}){let i=J(e);if(!i||i.schemaVersion!==2&&i.version!==2)return null;let a=typeof i.id=="string"&&/^[a-z0-9-]{2,48}$/.test(i.id.trim())?i.id.trim():"",s=Se(i.name,80);if(!a||!s)return null;let r=t.enforceSourceKind??(i.sourceKind==="local-package"||i.sourceKind==="remote-https"?i.sourceKind:"remote-https"),n=J(i.core)??{},c=J(n.palette)??{},o=J(n.typography)??{},d=J(n.radii)??{},l=J(n.glass)??{},p;typeof n.logoUrl=="string"&&n.logoUrl.trim()&&(r==="local-package"?Ht(n.logoUrl)&&(p=n.logoUrl.trim()):zt(n.logoUrl,t.allowLocalDev===!0)&&(p=nt(n.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let h;return r==="local-package"&&i.extensions&&typeof i.extensions=="object"&&i.extensions.omarchyDesktop&&(h={omarchyDesktop:i.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:r,id:a,name:s,subtitle:Se(i.subtitle,140)||void 0,author:Se(i.author,80)||void 0,core:{palette:Wt(c),typography:{displayFamily:Ee(o.displayFamily,"Inter"),bodyFamily:Ee(o.bodyFamily,"Inter"),monoFamily:Ee(o.monoFamily,"JetBrains Mono")},radii:{panelPx:le(d.panelPx,0,28,16),capsulePx:le(d.capsulePx,0,999,999),buttonPx:le(d.buttonPx,0,24,12)},glass:{blurPx:le(l.blurPx,0,32,18),saturatePct:le(l.saturatePct,100,220,160),panelAlpha:Ae(l.panelAlpha,.55,.98,.78),specularRimAlpha:Ae(l.specularRimAlpha,0,.45,.22)},...p?{logoUrl:p}:{}},...h?{extensions:h}:{}}}function oe(e,t,i,a,s={}){return lt({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:i,core:{palette:{...be,...a},typography:{displayFamily:s.displayFamily??"Inter",bodyFamily:s.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:s.panelPx??16,capsulePx:s.capsulePx??999,buttonPx:s.buttonPx??12},glass:{blurPx:s.blurPx??18,saturatePct:s.saturatePct??160,panelAlpha:s.panelAlpha??.78,specularRimAlpha:s.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var ce={"ocme-liquid-glass":oe("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":oe("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":oe("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:oe("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":oe("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function Ve(e,t){if(!t)return e;let i=st(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:i,accentBright:i,inkDomain:i}}}}var Kt=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),jt=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),Gt=new Set(["network","media","auth","manifest","ssrf","unknown"]),Yt=/^[a-zA-Z0-9._:-]{1,128}$/,Zt=/^[a-zA-Z0-9._-]{1,32}$/;function me(e,t,i){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(i,Math.round(e)))}function Xt(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,i=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","bitrateKbps","errorCategory"]);for(let a of Object.keys(t))if(!i.has(a))return null;return t.schemaVersion!==1||!Kt.has(t.event)||!jt.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!Yt.test(t.targetId)||typeof t.playerVersion!="string"||!Zt.test(t.playerVersion)||t.errorCategory!==void 0&&!Gt.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:me(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:me(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:me(t.stalledMs,0,6e5)}:{},...t.bitrateKbps!==void 0?{bitrateKbps:me(t.bitrateKbps,0,1e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function Jt(e,t={}){let i=E(e,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a={Accept:"application/json"};t.etag&&(a["If-None-Match"]=t.etag);let s=await fetch(i,{headers:a,signal:t.signal});if(s.status===304)return null;if(!s.ok)throw new Error(`Bootstrap HTTP ${s.status}`);let r=await s.json(),n=Array.isArray(r.channels)?r.channels:[],c=Dt(n.map(l=>_t(l,{allowLocalDev:t.allowLocalDev})).filter(l=>!!l)),o=r.config?et(r.config,{allowLocalDev:t.allowLocalDev}):structuredClone(ve),d={};if(r.tvGuideBySlug&&typeof r.tvGuideBySlug=="object")for(let[l,p]of Object.entries(r.tvGuideBySlug)){if(!p||typeof p!="object")continue;let h=p;d[l]={nowPlaying:h.nowPlaying,upcoming:Array.isArray(h.upcoming)?h.upcoming:[]}}return{channels:c,config:o,tvGuideBySlug:d,etag:s.headers.get("ETag")??void 0}}function qe(e,t){let i=W(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":i?"live":"offline",channelNumber:e.channelNumber,slug:e.slug??void 0,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:i&&e.hlsMasterUrl?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",contentDid:t?.nowPlaying?.contentDid||void 0,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function We(e,t={}){let i=E(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a=await fetch(i,{headers:{Accept:"application/json"},signal:t.signal});if(!a.ok)return null;let s=await a.json(),r=s.currentSlot&&typeof s.currentSlot=="object"?s.currentSlot:null,n=s.nextSlot&&typeof s.nextSlot=="object"?s.nextSlot:null,c=s.currentItem&&typeof s.currentItem=="object"?s.currentItem:null,o=s.attribution&&typeof s.attribution=="object"?s.attribution:null,d=(Array.isArray(s.currentProgram)?s.currentProgram:Array.isArray(o?.programItems)?o.programItems:[])[0],l=typeof d?.contentDid=="string"&&d.contentDid||typeof c?.contentDid=="string"&&c.contentDid||typeof c?.mediaDid=="string"&&c.mediaDid||void 0,p={title:typeof d?.title=="string"&&d.title||typeof c?.title=="string"&&c.title||typeof r?.broadcastTitle=="string"&&r.broadcastTitle||e.name,creatorName:typeof d?.creatorName=="string"&&d.creatorName||typeof c?.creatorName=="string"&&c.creatorName||void 0,showName:typeof r?.broadcastTitle=="string"?r.broadcastTitle:void 0,startedAt:typeof r?.startTime=="string"?r.startTime:void 0,endsAt:typeof r?.endTime=="string"?r.endTime:void 0,startTimeMs:typeof r?.startTimeMs=="number"?r.startTimeMs:void 0,endTimeMs:typeof r?.endTimeMs=="number"?r.endTimeMs:void 0,durationSeconds:typeof r?.durationSeconds=="number"?r.durationSeconds:void 0,contentDid:l},h=n?[{title:typeof n.broadcastTitle=="string"&&n.broadcastTitle||"Up Next",startedAt:typeof n.startTime=="string"?n.startTime:void 0}]:[],m;if(o){let u=o.showrunner&&typeof o.showrunner=="object"?o.showrunner:null,S=Array.isArray(o.creators)?o.creators:[],k=Array.isArray(d?.splitContributors)?d.splitContributors:[],D=it(k,{splitState:k.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});m={c2paVerificationState:$t(d?.c2paStatus,"registry"),contentDid:l,playlistDid:typeof o.playlistDid=="string"?o.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:u&&typeof u.name=="string"?{name:u.name,did:typeof u.showrunnerDid=="string"?u.showrunnerDid:void 0,url:E(u.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!u.showrunnerDid}:void 0,creators:S.map(w=>typeof w.name=="string"?{name:w.name,did:typeof w.creatorDid=="string"?w.creatorDid:void 0,url:E(w.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof w.role=="string"?w.role:void 0,itemCount:typeof w.itemCount=="number"?w.itemCount:void 0}:null).filter(w=>!!w),splitState:D.splitState,splits:D.splits}}else l&&(m={c2paVerificationState:"none",contentDid:l,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]});return{nowPlaying:p,upcoming:h,provenance:m,channelMode:typeof s.channelMode=="string"?s.channelMode:void 0,isGoLive:!!s.goLive}}function Qt(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var ei={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",airplay:"AirPlay",cast:"Cast to TV",playingOnAirplay:"Playing via AirPlay",playingOnCast:"Playing on TV",switchDevice:"Switch Device",expandMini:"Expand player",dismissMini:"Dismiss mini player",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",airplay:"AirPlay",cast:"Transmitir a TV",playingOnAirplay:"Reproduciendo por AirPlay",playingOnCast:"Reproduciendo en TV",switchDevice:"Cambiar dispositivo",expandMini:"Expandir reproductor",dismissMini:"Cerrar minirreproductor",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}},ti=new TextEncoder;function ot(e,t,i){if(!e||typeof fetch!="function"||ti.encode(t).byteLength>i)return!1;try{fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:t,keepalive:!0}).catch(()=>{})}catch{}return!0}var ii=class{#t;#s;#i=new Map;constructor(e,t=!1){this.#s=t,this.#t=e?E(e,{allowLocalDev:t}):null}setEndpoint(e){this.#t=e?E(e,{allowLocalDev:this.#s}):null}report(e){if(!this.#t||typeof fetch!="function")return;let t=Date.now(),i=`${e.event}:${e.targetId}`,a=this.#i.get(i)??0;if(e.event==="stall"&&t-a<6e4||e.event==="heartbeat"&&t-a<3e4)return;this.#i.set(i,t);let s=Xt({schemaVersion:1,...e});s&&ot(this.#t,JSON.stringify(s),4096)}},ai="org.ocme.sponsor.cue.v1",si=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/,ri=[["impression_start",0],["quartile_25",.25],["quartile_50",.5],["quartile_75",.75],["complete",.95]],U=(e,t=160)=>{if(typeof e!="string"||si.test(e))return"";let i=e.trim();return i.length<=t?i:""},Ke=(e,t)=>e!==void 0?Date.parse(U(e,64)):t instanceof Date?t.getTime():NaN,je=e=>{let t=new Uint8Array(e);if(typeof globalThis.crypto?.getRandomValues=="function")globalThis.crypto.getRandomValues(t);else for(let i=0;i<e;i++)t[i]=Math.random()*256|0;return Array.from(t,i=>(i+256).toString(16).slice(1)).join("")};function ni(e){if(!e||typeof e!="object")return[];let t=[],i=new Set,a=e instanceof Map?e.values():Object.values(e);for(let s of a){if(t.length>=64)break;if(!s||typeof s!="object")continue;let r=s,n=r.attr&&typeof r.attr=="object"?r.attr:r;if((n.CLASS??r.class)!==ai)continue;let c=U(n.ID??r.id),o=U(n["X-OCME-PLACEMENT-ID"]),d=U(n["X-OCME-COMMERCIAL-CLASS"]),l=U(n["X-OCME-SLOT-CODE"]),p=U(n["X-OCME-CHANNEL-ID"]);if(!c||!o||!d||!l||!p||i.has(c))continue;let h=n["X-OCME-AD-ORDER-ID"],m=h===void 0?void 0:U(h);if(h!==void 0&&!m)continue;let u=n["X-OCME-AD-CREATIVE-ID"],S=u===void 0?void 0:U(u);if(u!==void 0&&!S)continue;let k=Ke(n["START-DATE"],r.startDate);if(!Number.isFinite(k))continue;let D=n["PLANNED-DURATION"]??n.DURATION??r.plannedDuration??r.duration,w=NaN;if(D!=null&&(typeof D!="number"&&(typeof D!="string"||!U(D,32))||(w=Number(D),!Number.isFinite(w)||w<=0||w>86400)))continue;let L=n["END-DATE"]!==void 0||r.endDate instanceof Date?Ke(n["END-DATE"],r.endDate):k+Math.round(w*1e3);!Number.isFinite(L)||L<=k||L-k>864e5||(i.add(c),t.push({id:c,startDateMs:k,endDateMs:L,plannedDurationSec:Number.isFinite(w)?w:(L-k)/1e3,placementId:o,commercialClass:d,slotCode:l,channelId:p,...m?{adOrderId:m}:{},...S?{adCreativeId:S}:{}}))}return t.sort((s,r)=>s.startDateMs-r.startDateMs||(s.id<r.id?-1:1))}function li(e,t){return typeof t=="number"&&Number.isFinite(t)?e.find(i=>t>=i.startDateMs&&t<i.endDateMs)??null:null}var oi=class{endpoint;viewerSessionHash=`ocme_vsh_${je(16)}`;#t;#s=new Set;constructor(e=null,t=!1){this.#t=t,this.endpoint=e?E(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?E(e,{allowLocalDev:this.#t}):null}trackPlayback(e,t){if(!this.endpoint||!e||!Number.isFinite(t))return;let i=e.endDateMs-e.startDateMs,a=t-e.startDateMs;if(!Number.isFinite(i)||i<=0||a<0||a>i)return;let s=a/i;for(let[r,n]of ri){if(s<n)break;let c=`${e.id}:${r}`;if(this.#s.has(c))continue;let o=JSON.stringify({contractVersion:"sponsor-commerce/v1",schemaVersion:"ocme_ad_telemetry/v1",eventId:`ocme_ad_${je(12)}`,eventType:r,placementId:e.placementId,adOrderId:e.adOrderId??e.placementId,adCreativeId:e.adCreativeId??e.id,targetChannelId:e.channelId,viewerSessionHash:this.viewerSessionHash,playheadMs:Math.round(a),deliveryMode:"sgai_daterange",writesToPlayRecords:!1,occurredAt:new Date().toISOString()});ot(this.endpoint,o,2048)&&(this.#s.size>=512&&this.#s.delete(this.#s.values().next().value),this.#s.add(c))}}};function Pe(e){return!!(e&&typeof e=="object"&&e.name==="AbortError")}var Ge=null;function ci(){return Ge??=import("/v1/assets/hls-1cdeb2c8f7.js").catch(e=>{throw Ge=null,e})}function di(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=typeof window<"u"&&!!window.MSStream,i=(/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)&&!t,a=/^((?!chrome|android).)*safari/i.test(e);return!i&&!a?!1:document.createElement("video").canPlayType("application/vnd.apple.mpegurl")!==""}var ui=class{#t;#s;#i=null;#v=null;currentOptions=null;#y=0;#g=null;#k=null;#l=0;#f=0;#d=0;#b=!1;#o=0;#u=0;#S=!1;#p=0;#h=!1;#n=!1;#w=0;#m=!1;#c=!1;#r=!1;#L=()=>{this.#r||(this.#n=!1,this.#w=0,this.#l=0,this.#f=0,this.#s.onBuffering(!1),this.#s.onPlaying(),this.#o=this.#t.currentTime,this.#u=Date.now())};#A=()=>{this.#r||this.#m||this.#c||!this.currentOptions||(this.#t.ended||(this.#n=!0,this.#w=Date.now()),this.#s.onPaused?.())};#T=()=>{this.#r||(this.#s.onBuffering(!0),!this.#n&&this.#b&&this.#a().ahead<.15&&this.#P(!0))};#B=()=>{this.#r||(this.#s.onTimeUpdate(this.#t.currentTime||0,Number.isFinite(this.#t.duration)?this.#t.duration:0),this.#t.currentTime!==this.#o&&(this.#o=this.#t.currentTime,this.#u=Date.now()),this.#C(),!this.#n&&this.#b&&this.#a().ahead<.15&&this.#P(!0))};#_=()=>{if(this.#r||this.#c)return;let e=this.#t.error?.code;this.#s.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)};constructor(e,t){this.#t=e,this.#s=t,this.#D(!0)}#D(e){let t=e?"addEventListener":"removeEventListener";for(let[i,a]of[["playing",this.#L],["pause",this.#A],["waiting",this.#T],["timeupdate",this.#B],["error",this.#_]])this.#t[t](i,a)}isUserPaused(){return this.#n}setUserPaused(e){this.#n=e,this.#w=e?Date.now():0}prepareResume(){let e=this.#n||this.#w>0;if(this.#n=!1,this.#w=0,this.#i){let t=!!this.currentOptions?.isLive;if((!this.#h||e&&t)&&(this.#h=!0,this.#i.startLoad(t?-1:0)),e&&t){let i=this.#i.liveSyncPosition;typeof i=="number"&&Number.isFinite(i)&&i>(this.#t.currentTime||0)+1.5&&(this.#t.currentTime=i)}return}if(e&&this.currentOptions?.isLive&&this.currentOptions.type==="hls"){let t=this.resolveSafeReloadUrl();t&&this.#E(t)}}#E(e){this.#m=!0;try{this.#t.src=e,this.#t.load()}finally{this.#m=!1}}async load(e){this.teardownPlayback();let t=this.#p;this.#n=!1,this.#w=0,this.#l=0,this.#f=0,this.#d=0,this.#b=!1;let i=E(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!i){this.#s.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.currentOptions={...e,url:i},this.#t.muted=e.muted,this.#t.removeAttribute("disableremoteplayback"),"disableRemotePlayback"in this.#t&&(this.#t.disableRemotePlayback=!1),this.#t.setAttribute("playsinline",""),this.#t.setAttribute("webkit-playsinline","true"),this.#t.setAttribute("x-webkit-airplay","allow"),e.type!=="hls"){let a=tt(e.mimeType);a&&this.#t.setAttribute("data-ocme-mime",a),this.#E(i),e.autoplay&&await this.#e(t);return}if(di()){this.#E(i),e.autoplay&&await this.#e(t);return}try{let a=await ci();if(this.#r||t!==this.#p)return;let s=a.default;if(this.#v=s,!s.isSupported()){this.#E(i),e.autoplay&&await this.#e(t);return}let r=e.allowLocalDev===!0,n=s.DefaultConfig.loader;class c extends n{load(u,S,k){if(!E(u.url,{allowLocalDev:r})){k.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},u,null,this.stats);return}let D={...k,onSuccess:(w,L,y,x)=>{let P=w.url||y.url;if(P&&!E(P,{allowLocalDev:r})){k.onError({code:403,text:"Blocked unsafe redirected HLS URL"},y,x,L);return}k.onSuccess(w,L,y,x)}};super.load(u,S,D)}}let o=!!(e.workerPath&&(e.workerPath.startsWith("/")||E(e.workerPath,{allowLocalDev:r}))),d=e.hlsOverrides??{},l=new s({autoStartLoad:!1,enableWorker:o,...o&&e.workerPath?{workerPath:e.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:e.isLive,liveSyncDurationCount:d.liveSyncDurationCount??3,liveMaxLatencyDurationCount:d.liveMaxLatencyDurationCount??10,maxBufferLength:d.maxBufferLength??30,maxMaxBufferLength:d.maxMaxBufferLength??60,backBufferLength:d.backBufferLength??30,capLevelToPlayerSize:d.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:d.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:c});this.#i=l,l.attachMedia(this.#t),l.loadSource(i);let p=()=>this.#r||t!==this.#p||this.#i!==l,h=m=>m.map((u,S)=>({index:S,height:u.height||1080,bitrate:u.bitrate||0}));l.on(s.Events.MANIFEST_PARSED,(m,u)=>{p()||(this.#s.onLevels(h(u.levels),l.currentLevel),this.#n||(this.#h=!0,l.startLoad(e.isLive?-1:0),e.autoplay&&this.#e(t)))}),l.on(s.Events.LEVEL_SWITCHED,(m,u)=>{p()||(this.#s.onLevels(h(l.levels),u.level),this.#C())}),s.Events?.LEVEL_UPDATED&&l.on(s.Events.LEVEL_UPDATED,(m,u)=>{p()||this.#s.onSponsorDateRanges?.(ni(u?.details?.dateRanges))}),l.on(s.Events.FRAG_LOADED,()=>{p()||!this.#t.paused&&!this.#n&&(this.#l=0,this.#f=0)}),l.on(s.Events.ERROR,(m,u)=>{if(!p()){if(u.response?.code===403){this.#x("Segment signature expired (403); refreshing manifest");return}if(u.details==="bufferAppendError"||u.details==="bufferAddCodecError"||u.details==="fragParsingError"){this.#b=!0;let{ahead:S}=this.#a();if(S>.35)return;this.#P(!0);return}if(u.details==="bufferStalledError"&&this.#b){this.#P(!0);return}if(u.fatal){if(u.type===s.ErrorTypes.MEDIA_ERROR){this.#P();return}if(u.type===s.ErrorTypes.NETWORK_ERROR){this.#x(`Network error (${u.details})`);return}this.#s.onError("ERR_HLS_FATAL",`Fatal HLS error: ${u.details}`,!0)}}}),this.#M()}catch(a){if(this.#r||t!==this.#p)return;this.#s.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async#e(e=this.#p){if(!(this.#r||this.#n||e!==this.#p))try{await this.#t.play()}catch(t){if(this.#r||e!==this.#p||Pe(t))return;if(t?.name==="NotAllowedError"&&!this.#t.muted){this.#t.muted=!0,this.#s.onAutoplayBlocked();try{if(this.#r||this.#n||e!==this.#p)return;await this.#t.play()}catch(i){if(Pe(i))return}}}}#a(){let e=this.#t.currentTime||0;try{let t=this.#t.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let a=0;a<t.length;a++)if(e>=t.start(a)-.1&&e<=t.end(a)+.1){let s=t.end(a);return{ahead:Math.max(0,s-e),bufferedEnd:s}}let i=t.end(t.length-1);return{ahead:Math.max(0,i-e),bufferedEnd:i}}catch{return{ahead:0,bufferedEnd:e}}}#P(e=!1){if(!this.#i||!this.currentOptions||this.#r||this.#n)return;let t=Date.now();if(!(!(e&&this.#a().ahead<.25)&&t-this.#d<2500)){if(this.#d=t,this.#y++,this.#f++,this.#s.onRecovering("Recovering stream codec boundary"),e&&this.#v){this.#b=!1;let{bufferedEnd:i}=this.#a(),a=Math.max(this.#t.currentTime||0,i)+.15,s=this.#i,r=this.#p;s.once(this.#v.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.#i!==s||this.#r||r!==this.#p||this.#n||(this.#t.currentTime=a,this.#h=!0,s.startLoad(a),this.#e(r))})}),s.recoverMediaError();return}this.#f===1?this.#i.recoverMediaError():this.#f===2?(this.#i.swapAudioCodec(),this.#i.recoverMediaError()):this.#f<=4?this.#x("Resetting pipeline after codec transition"):this.#s.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}setAirPlaying(e){if(this.#S=e,e&&!this.#n){let t=this.#p;this.#i&&!this.#t.paused&&(this.#h=!0,this.#i.startLoad(this.currentOptions?.isLive?-1:0)),this.#t.paused||setTimeout(()=>{!this.#r&&!this.#t.paused&&!this.#n&&t===this.#p&&this.#e(t)},300)}}resolveSafeReloadUrl(){if(!this.currentOptions)return null;let e=this.currentOptions.allowLocalDev===!0,t=E(this.currentOptions.url,{allowLocalDev:e});if(!t)return null;if(!this.#i&&this.currentOptions.isLive)try{let i=new URL(t);return i.searchParams.set("_live",String(Date.now())),E(i.toString(),{allowLocalDev:e})}catch{return null}return t}#x(e){if(this.#r||!this.currentOptions||this.#n||this.#g)return;if(this.#l>=6){this.#s.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=this.#S?2e3:1e3,i=Math.max(t,Math.min(16e3,1e3*Math.pow(2,this.#l)));this.#l++,this.#y++,this.#s.onRecovering(e);let a=this.#p;this.#g=setTimeout(()=>{if(this.#g=null,this.#r||!this.currentOptions||a!==this.#p||this.#n)return;let s=this.resolveSafeReloadUrl();s&&(this.#i?(this.#i.loadSource(s),this.#h=!0,this.#i.startLoad(this.currentOptions.isLive?-1:0)):(this.#E(s),this.#n||this.#e(a)))},i)}#M(){this.#i&&(this.#k&&clearInterval(this.#k),this.#u=Date.now(),this.#k=setInterval(()=>{!this.currentOptions?.isLive||this.#t.paused||this.#n||Date.now()-this.#u>8e3&&this.#i&&(this.#u=Date.now(),this.#h=!0,this.#i.startLoad(-1))},2e3))}jumpToLiveEdge(){this.#i&&typeof this.#i.liveSyncPosition=="number"&&(this.#t.currentTime=this.#i.liveSyncPosition,this.#h=!0,this.#i.startLoad(-1))}setQualityLevel(e){this.#i&&(this.#i.currentLevel=e)}handleOnline(){if(this.#r||!this.currentOptions||(this.#l=0,this.#n))return;let e=this.#p,t=this.resolveSafeReloadUrl();t&&(this.#i?(this.#i.loadSource(t),this.#h=!0,this.#i.startLoad(this.currentOptions.isLive?-1:0),this.#t.paused&&!this.#n&&this.#e(e)):(this.#E(t),this.#n||this.#e(e)))}handleVisibilityChange(e){!this.#i||!this.currentOptions?.isLive||this.#n||e&&!this.#t.paused&&(this.#h=!0,this.#i.startLoad(-1))}#C(){let e=0;try{let r=this.#t.buffered;for(let n=0;n<r.length;n++)if(this.#t.currentTime>=r.start(n)&&this.#t.currentTime<=r.end(n)){e=Math.max(0,Math.round((r.end(n)-this.#t.currentTime)*10)/10);break}}catch{}let t=null;if(this.#i?.playingDate instanceof Date)t=this.#i.playingDate.getTime();else if(typeof this.#t.getStartDate=="function"){let r=this.#t.getStartDate();r instanceof Date&&!Number.isNaN(r.getTime())&&(t=r.getTime()+this.#t.currentTime*1e3)}let i=this.#i&&this.#i.currentLevel>=0?this.#i.levels[this.#i.currentLevel]:void 0,a=this.#t,s=a.videoWidth&&a.videoHeight?`${a.videoWidth}x${a.videoHeight}`:i?`${i.width}x${i.height}`:void 0;this.#s.onStatsUpdate({codec:i?`${i.videoCodec||"avc1"} / ${i.audioCodec||"mp4a"}`:void 0,resolution:s,bitrateKbps:i?Math.round(i.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.#y})}teardownPlayback(){this.#p++,this.#h=!1,this.currentOptions=null,this.#b=!1,this.#c=!0,this.#m=!0;try{this.#g&&(clearTimeout(this.#g),this.#g=null),this.#k&&(clearInterval(this.#k),this.#k=null),this.#i&&(this.#i.destroy(),this.#i=null),this.#t.removeAttribute("src"),this.#t.load()}finally{this.#c=!1,this.#m=!1}}dispose(){this.#r=!0,this.#D(!1),this.teardownPlayback()}},pi=["96x96","128x128","192x192","256x256","384x384","512x512"];function hi(e){let t=e.split(/[?#]/)[0]?.toLowerCase()??"";if(t.endsWith(".webp"))return"image/webp";if(t.endsWith(".png"))return"image/png";if(t.endsWith(".jpg")||t.endsWith(".jpeg"))return"image/jpeg";if(t.endsWith(".avif"))return"image/avif"}function mi(e,t){if(t&&t.length>0)return t.slice(0,12);if(!e)return[];let i=hi(e);return pi.map(a=>({src:e,sizes:a,...i?{type:i}:{}}))}var gi=class{#t=null;#s=new Map;#i=0;register(e){this.#s.set(e.id,e)}unregister(e){this.#s.delete(e),this.#t?.id===e&&(this.#t=null,this.#g())}claimActive(e){let t=this.#s.get(e);t&&(this.#t&&this.#t.id!==e&&this.#t.pauseFromCoordinator(),this.#t=t,this.#y(t,!0))}updateMetadata(e){this.#t?.id===e&&this.#y(this.#t,!0)}updatePosition(e,t=!1){if(this.#t?.id!==e)return;let i=Date.now();!t&&i-this.#i<2e3||(this.#i=i,this.#v(this.#t.getMediaSessionPayload()))}#v(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let i=t.mediaSession;try{if(i.playbackState=e.isPlaying?"playing":"paused",!i.setPositionState)return;if(e.isLive){i.setPositionState();return}let a=e.durationSec??0,s=e.currentTimeSec??0;Number.isFinite(a)&&a>0&&Number.isFinite(s)&&s>=0&&i.setPositionState({duration:a,playbackRate:e.playbackRate&&e.playbackRate>0?e.playbackRate:1,position:Math.min(s,a)})}catch{}}#y(e,t){let i=typeof navigator<"u"?navigator:void 0;if(!i||!("mediaSession"in i))return;let a=i.mediaSession,s=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:s.title,artist:s.artist,album:s.album??"OCME Broadcast Network",artwork:mi(s.artworkUrl,s.artwork)}));try{a.setActionHandler("play",s.onPlay),a.setActionHandler("pause",s.onPause),a.setActionHandler("stop",s.onStop??s.onPause),a.setActionHandler("previoustrack",s.onPrev??null),a.setActionHandler("nexttrack",s.onNext??null),a.setActionHandler("seekto",!s.isLive&&s.onSeekTo?r=>{typeof r.seekTime=="number"&&Number.isFinite(r.seekTime)&&s.onSeekTo(r.seekTime)}:null),a.setActionHandler("seekbackward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(-(r.seekOffset&&r.seekOffset>0?r.seekOffset:10)):null),a.setActionHandler("seekforward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(r.seekOffset&&r.seekOffset>0?r.seekOffset:10):null)}catch{}t&&(this.#i=Date.now(),this.#v(s))}#g(){let e=typeof navigator<"u"?navigator:void 0;if(!e||!("mediaSession"in e))return;let t=e.mediaSession;try{t.metadata=null,t.playbackState="none";for(let i of["play","pause","stop","previoustrack","nexttrack","seekto","seekbackward","seekforward"])try{t.setActionHandler(i,null)}catch{}}catch{}}},fi=class{#t=null;#s=!1;async sync(e){if(!e){await this.release();return}if(this.#t||this.#s)return;let t=typeof navigator<"u"?navigator:void 0;if(t?.wakeLock&&!(typeof document<"u"&&document.visibilityState!=="visible")){this.#s=!0;try{this.#t=await t.wakeLock.request("screen")}catch{}finally{this.#s=!1}}}async release(){let e=this.#t;if(this.#t=null,e)try{await e.release()}catch{}}},$=new gi,bi=class{#t=null;#s;#i;#v;#y=null;#g=!1;#k=!1;#l=!1;#f=!1;#d=null;#b=null;#o={airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none"};#u=e=>{let t=e.availability==="available";this.#c({airplayAvailable:t})};#S=()=>{let e=!!this.#t?.webkitCurrentPlaybackTargetIsWireless;this.#s.onAirPlayWirelessChange(e),this.#c({castState:e?"connected":this.#o.airplayAvailable||this.#o.remoteAvailable?"available":"unavailable",remoteTargetKind:e?"airplay":"none",remoteDeviceName:e?"AirPlay":void 0})};#p=()=>{this.#c({castState:"connecting",remoteTargetKind:"remote-playback"})};#h=()=>{this.#c({castState:"connected",remoteTargetKind:"remote-playback",remoteDeviceName:"TV"})};#n=()=>{this.#c({castState:this.#o.remoteAvailable?"available":"unavailable",remoteTargetKind:"none",remoteDeviceName:void 0})};constructor(e,t={}){this.#s=e,this.#i=!!t.allowLocalDev,this.#v=t.castReceiverAppId}setReceiverAppId(e){this.#v=e}getSnapshot(){return this.#o}bindMedia(e){if(this.#r(),this.#f)return;let t=e;this.#t=t,t.removeAttribute("disableremoteplayback"),"disableRemotePlayback"in t&&(t.disableRemotePlayback=!1),t.setAttribute("x-webkit-airplay","allow");let i=typeof window<"u"&&("WebKitPlaybackTargetAvailabilityEvent"in window||typeof t.webkitShowPlaybackTargetPicker=="function");if(i&&(t.addEventListener("webkitplaybacktargetavailabilitychanged",this.#u),t.addEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#S),typeof t.webkitShowPlaybackTargetPicker=="function"&&this.#c({airplayAvailable:!0})),!i&&t.remote){t.remote.addEventListener("connecting",this.#p),t.remote.addEventListener("connect",this.#h),t.remote.addEventListener("disconnect",this.#n);try{t.remote.watchAvailability(a=>{this.#f||(this.#k=!!a,this.#w())}).then(a=>{if(this.#f){t.remote?.cancelWatchAvailability(a).catch(()=>{});return}this.#y=a}).catch(()=>{})}catch{}}this.#m()}#w(){let e=this.#k||this.#l,t=this.#o.castState==="connected"||this.#o.castState==="connecting";this.#c({remoteAvailable:e,castState:t?this.#o.castState:e?"available":"unavailable"})}#m(){if(this.#g||typeof window>"u")return;let e=window,t=()=>{if(this.#f||this.#g)return;let a=e.cast?.framework,s=e.chrome?.cast;if(!(!a?.CastContext||!s?.media)){this.#g=!0;try{let r=a.CastContext.getInstance();r.setOptions({receiverApplicationId:this.#v||s.media.DEFAULT_MEDIA_RECEIVER_APP_ID||"CC1AD845",autoJoinPolicy:s.AutoJoinPolicy?.ORIGIN_SCOPED||"origin_scoped"});let n=p=>{let h=p||r.getCastState();if(h==="CONNECTED"){let m=r.getCurrentSession()?.getCastDevice?.()?.friendlyName;this.#l=!0,this.#c({remoteAvailable:!0,castState:"connected",remoteTargetKind:"chromecast",remoteDeviceName:m||"Chromecast"})}else h==="CONNECTING"?(this.#l=!0,this.#c({remoteAvailable:!0,castState:"connecting",remoteTargetKind:"chromecast"})):h==="NOT_CONNECTED"?(this.#l=!0,this.#c({remoteAvailable:!0,castState:"available",remoteTargetKind:"none",remoteDeviceName:void 0})):(this.#l=!1,this.#o.remoteTargetKind==="chromecast"&&this.#c({remoteTargetKind:"none",remoteDeviceName:void 0}),this.#w())};n();let c=a.CastContextEventType?.CAST_STATE_CHANGED||"caststatechanged";r.addEventListener(c,p=>n(p?.castState));let o=new a.RemotePlayer,d=new a.RemotePlayerController(o);this.#d=o,this.#b=d;let l=a.RemotePlayerEventType;l&&(d.addEventListener(l.IS_CONNECTED_CHANGED,()=>{this.#s.onCafRemoteControl?.({connected:o.isConnected,isPaused:o.isPaused,currentTimeSec:o.currentTime,deviceName:this.#o.remoteDeviceName})}),d.addEventListener(l.IS_PAUSED_CHANGED,()=>{o.isConnected&&this.#s.onCafRemoteControl?.({connected:!0,isPaused:o.isPaused})}),d.addEventListener(l.CURRENT_TIME_CHANGED,()=>{o.isConnected&&this.#s.onCafRemoteControl?.({connected:!0,currentTimeSec:o.currentTime})}))}catch{}}};if(e.cast?.framework?.CastContext&&e.chrome?.cast?.media){t();return}let i=e.__onGCastApiAvailable;e.__onGCastApiAvailable=a=>{try{i?.(a)}finally{a&&t()}}}promptAirPlay(){try{this.#t?.webkitShowPlaybackTargetPicker?.()}catch{}}async promptRemotePlayback(e){let t=typeof window<"u"?window:void 0,i=t?.cast?.framework,a=t?.chrome?.cast;if(this.#g&&i?.CastContext&&a?.media&&this.#l)try{let s=i.CastContext.getInstance();await s.requestSession();let r=s.getCurrentSession();if(r&&e){let n=E(e.url,{allowLocalDev:this.#i});if(n){let c=e.type==="hls"?"application/x-mpegurl":e.type==="mp4"?"video/mp4":e.type==="m4a"?"audio/mp4":"audio/ogg",o=new a.media.MediaInfo(n,c);o.streamType=e.isLive?a.media.StreamType?.LIVE||"LIVE":a.media.StreamType?.BUFFERED||"BUFFERED";let d=new a.media.GenericMediaMetadata;d.title=e.title,d.subtitle=e.subtitle||"OCME Broadcast Network";let l=e.artworkUrl?E(e.artworkUrl,{allowLocalDev:this.#i}):null;l&&a.Image&&(d.images=[new a.Image(l)]),o.metadata=d;let p=new a.media.LoadRequest(o);p.autoplay=!0,p.currentTime=e.isLive?0:Math.max(0,e.currentTimeSec),await r.loadMedia(p),this.#t?.pause()}}return}catch{}if(this.#t?.remote)try{await this.#t.remote.prompt()}catch{}}isCafConnected(){return!!this.#d?.isConnected}toggleCafPlayPause(){this.#d?.isConnected&&this.#b?.playOrPause()}seekCaf(e){this.#d?.isConnected&&this.#b&&(this.#d.currentTime=e,this.#b.seek())}#c(e){let t={...this.#o,...e};t.airplayAvailable===this.#o.airplayAvailable&&t.remoteAvailable===this.#o.remoteAvailable&&t.castState===this.#o.castState&&t.remoteTargetKind===this.#o.remoteTargetKind&&t.remoteDeviceName===this.#o.remoteDeviceName||(this.#o=t,this.#s.onStateChange(t))}#r(){let e=this.#t;e&&(e.removeEventListener("webkitplaybacktargetavailabilitychanged",this.#u),e.removeEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.#S),e.remote&&(e.remote.removeEventListener("connecting",this.#p),e.remote.removeEventListener("connect",this.#h),e.remote.removeEventListener("disconnect",this.#n),this.#y!==null&&e.remote.cancelWatchAvailability(this.#y).catch(()=>{})),this.#y=null,this.#t=null)}dispose(){this.#f=!0,this.#r()}},vi=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function Q(e,t=160){return typeof e!="string"?"":e.replace(vi,"").trim().slice(0,t)}var yi=class{#t=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let i=navigator.modelContext;if(!i||typeof i.registerTool!="function")return;let a=s=>{i.registerTool(s),this.#t.push(s.name)};a({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{isPlaying:s.isPlaying,currentTimeSec:s.currentTimeSec,durationSec:s.durationSec,muted:s.muted,captionsEnabled:s.captionsEnabled,isLive:s.isLive}}}),a({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:Q(s.title,160),channelSlug:Q(s.channelSlug,64),c2paVerificationState:s.c2paVerificationState}}}),a({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:s.creators.slice(0,16).map(r=>({name:Q(r.name,80),role:Q(r.role,40)})),splits:s.splits.slice(0,24).map(r=>({name:Q(r.name,80),role:Q(r.role,40),shareBps:r.shareBps}))}}}),e==="transport"&&a({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:s,value:r})=>(s==="play"?t.play():s==="pause"?t.pause():s==="seek"&&typeof r=="number"?t.seek(r):s==="setMuted"&&typeof r=="boolean"?t.setMuted(r):s==="setCaptions"&&typeof r=="boolean"&&t.setCaptions(r),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.#t=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.#t)try{e.unregisterTool(t)}catch{}this.#t=[]}},wi=/^z?[1-9A-HJ-NP-Za-km-z]{44,48}$/,Ye=/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;function Ze(e){if(!e||/[\u0000-\u0020\u007f\s]/.test(e))return null;let t=e.split(":");if(t.length<5||t[0]!=="did"||t[1]!=="webvh")return null;let i,a,s;if(t.length>=6&&wi.test(t[2]??"")&&(t[3]?.includes(".")??!1)&&Ye.test((t[3]??"").toLowerCase()))i=t[3].toLowerCase(),a=(t[4]??"").toLowerCase(),s=t.slice(5);else if((t[2]?.includes(".")??!1)&&Ye.test((t[2]??"").toLowerCase()))i=t[2].toLowerCase(),a=(t[3]??"").toLowerCase(),s=t.slice(4);else return null;if(a==="split-sheet"&&(a="splitsheet"),!a||s.length===0||s.some(n=>n.length===0))return null;let r=a==="showrunner"&&s.length===3&&s[1].toLowerCase()==="site";return s.length!==1&&!r?null:(r&&(s=[s[0],"site",s[2]]),{envBucket:i==="prod.ocmeregistry.com"||i==="did.ocmeregistry.com"?"prod":i==="dev.ocmeregistry.com"?"dev":i==="local-did.ocmeregistry.com"?"local":`host:${i}`,kind:a,canonicalId:s.join(":")})}function xi(e,t){let i=e.trim();if(!i||!t||t.length===0)return!1;let a=Ze(i);for(let s of t){let r=typeof s=="string"?s.trim():"";if(r){if(r===i)return!0;if(a){let n=Ze(r);if(n&&n.kind===a.kind&&n.envBucket===a.envBucket&&n.canonicalId===a.canonicalId)return!0}}}return!1}var Me="0.3.2",ki=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;#t=null;engine=null;#s=new Set;#i;#v;#y;#g=new yi;#k=new fi;#l;#f;#d;#b;#o=null;#u=null;#S=null;#p=0;#h=!1;#n=0;#w=0;#m=0;#c=!1;#r=null;#L;#A;#T={};#B=()=>this.engine?.handleOnline();#_=()=>{this.#a({isInPip:!0})};#D=()=>{this.#a({isInPip:!1})};#E=()=>{if(typeof document<"u"){let e=document.visibilityState==="visible";this.engine?.handleVisibilityChange(e),!e&&this.#e.mode==="hero-ambient"&&this.#e.muted&&this.#e.isPlaying&&this.#t?.pause(),this.#x()}};#e;constructor(e={}){this.#d=!!e.allowLocalDev,this.#b=e.workerPath,this.#i=new ii(null,this.#d),this.#v=new oi(e.adTelemetryEndpoint??null,this.#d),this.#y=e.onSponsorCueChange;let t=ce[e.skinId??"ocme-liquid-glass"]??ce["ocme-liquid-glass"];this.#l=new bi({onStateChange:a=>{this.#a({airplayAvailable:a.airplayAvailable,remoteAvailable:a.remoteAvailable,castState:a.castState,remoteTargetKind:a.remoteTargetKind,remoteDeviceName:a.remoteDeviceName})},onAirPlayWirelessChange:a=>{this.engine?.setAirPlaying(a)},onCafRemoteControl:a=>{a.connected&&(this.#a({...typeof a.isPaused=="boolean"?{isPlaying:!a.isPaused}:{},...typeof a.currentTimeSec=="number"?{currentTimeSec:a.currentTimeSec}:{}}),$.updatePosition(this.instanceId,!0))}},{allowLocalDev:this.#d});let i=e.mode??"cinema";this.#e={ready:!1,mode:i,collapsed:i==="mini-dock"?e.collapsed??!0:!1,locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:i==="hero-ambient"||i==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:i==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none",isFullscreen:!1,pipSupported:!1,isInPip:!1,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(ve),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null,activeSponsorCue:null,sponsorCues:[]}}getState(){return this.#e}get activeSponsorCue(){return this.#e.activeSponsorCue}getAdTelemetryEndpoint(){return this.#v.endpoint}setAdTelemetryEndpoint(e){this.#v.setEndpoint(e)}isUserPaused(){return this.engine?this.engine.isUserPaused():this.#c}getLabels(){return ei[this.#e.locale]}subscribe(e){return this.#s.add(e),e(this.#e),()=>this.#s.delete(e)}#a(e){this.#e={...this.#e,...e};for(let t of this.#s)t(this.#e)}#P(e){if(typeof document>"u"||typeof window>"u"||!(typeof HTMLVideoElement<"u"?e instanceof HTMLVideoElement:e.tagName?.toUpperCase()==="VIDEO"))return!1;let t=e;if(t.disablePictureInPicture)return!1;let i=!!(window.top===window&&window.documentPictureInPicture?.requestWindow),a=!!(document.pictureInPictureEnabled&&typeof t.requestPictureInPicture=="function"),s=!!(typeof t.webkitSupportsPresentationMode=="function"&&t.webkitSupportsPresentationMode("picture-in-picture"));return i||a||s}attachMedia(e){this.#t&&this.#t!==e&&(this.#t.removeEventListener("enterpictureinpicture",this.#_),this.#t.removeEventListener("leavepictureinpicture",this.#D)),this.#t=e,this.engine?.dispose(),this.engine=new ui(e,{onPlaying:()=>{if(this.#c=!1,this.#a({isPlaying:!0,isBuffering:!1,error:null}),this.#x(),e.muted||$.claimActive(this.instanceId),$.updateMetadata(this.instanceId),this.#N(),!this.#h){this.#h=!0;let a=this.#p>0?Math.max(0,Date.now()-this.#p):void 0;this.#$("startup",{startupMs:a})}this.#z()},onPaused:()=>{this.#c=this.engine?.isUserPaused()??!0,this.#a({isPlaying:!1,isBuffering:!1}),this.#R(),this.#x(),$.updateMetadata(this.instanceId)},onBuffering:a=>{this.#a({isBuffering:a}),a&&this.#h&&this.#n===0?(this.#n=Date.now(),this.#w+=1,this.#$("rebuffer",{rebufferCount:this.#w})):a||this.#N()},onTimeUpdate:(a,s)=>{this.#a({currentTimeSec:a,durationSec:s}),$.updatePosition(this.instanceId)},onLevels:(a,s)=>this.#a({levels:a,currentLevel:s}),onAutoplayBlocked:()=>this.#a({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.#a({isBuffering:!0}),onError:(a,s,r)=>{this.#a({error:{code:a,message:s,fatal:r},isBuffering:!1}),this.#x(),this.#$("error",{errorCategory:a.includes("SSRF")?"ssrf":a.includes("AUTH")?"auth":"media",includeBitrate:!1})},onStatsUpdate:a=>{let s=Qt(a.playingDateMs);this.#a({stats:a,liveLagSec:s}),this.#M(a.playingDateMs)},onSponsorDateRanges:a=>{this.#M(this.#e.stats.playingDateMs,a)}}),e.addEventListener("enterpictureinpicture",this.#_),e.addEventListener("leavepictureinpicture",this.#D);let t=this.#P(e),i=typeof document<"u"&&document.pictureInPictureElement===e;this.#l.bindMedia(e),$.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",artist:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#r?.channelName||"OCME Network",album:this.#r?this.#r.channelCode?`${this.#r.channelCode} \xB7 ${this.#r.channelName}`:this.#r.channelName:this.#e.activeChannel?.name||"OCME Broadcast Network",artworkUrl:this.#e.manifest?.posterUrl,artwork:this.#e.manifest?.artwork,isLive:this.#e.isLive,isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,playbackRate:this.#t?.playbackRate||1,onPlay:()=>this.play(),onPause:()=>this.pause(),onStop:()=>{this.pause(),!this.#e.isLive&&this.#e.seekable&&this.seek(0)},onPrev:this.#L??(this.#e.channels.length>1?()=>void this.prevChannel():void 0),onNext:this.#A??(this.#e.channels.length>1?()=>void this.nextChannel():void 0),onSeekTo:a=>this.seek(Math.max(0,a)),onSeekBy:a=>this.seek(Math.max(0,this.#e.currentTimeSec+a))})}),typeof window<"u"&&(window.addEventListener("online",this.#B),document.addEventListener("visibilitychange",this.#E)),this.#a({ready:!0,pipSupported:t,isInPip:i}),this.#r?this.loadDirectStream(this.#r):this.#e.manifest&&this.loadManifest(this.#e.manifest)}setMode(e){this.#a({mode:e,...e!=="mini-dock"?{collapsed:!1}:{},aspectMode:e==="hero-ambient"?"cover":"contain"}),this.#x()}setCollapsed(e){if(this.#e.collapsed!==e&&(this.#a({collapsed:e}),!e))if(this.#e.channels.length>0&&!this.#e.manifest){let t=this.#e.channels.find(W)??this.#e.channels[0],i=this.#f||t.slug||t.channelNumber;this.tuneChannel(i)}else this.#e.manifest&&!this.#e.isPlaying&&this.play()}setFullscreenState(e){this.#e.isFullscreen!==e&&this.#a({isFullscreen:e})}setPipState(e){this.#e.isInPip!==e&&this.#a({isInPip:e})}async togglePictureInPicture(){if(typeof document>"u"||!this.#t||this.#e.manifest?.publicMode?.allowPip===!1)return!1;let e=this.#t;try{if(document.pictureInPictureElement)return await document.exitPictureInPicture(),this.#a({isInPip:!1}),!1;if(typeof e.requestPictureInPicture=="function"&&document.pictureInPictureEnabled!==!1)return await e.requestPictureInPicture(),this.#a({isInPip:!0}),!0;if(typeof e.webkitSupportsPresentationMode=="function"&&typeof e.webkitSetPresentationMode=="function"&&e.webkitSupportsPresentationMode("picture-in-picture")){let t=e.webkitPresentationMode!=="picture-in-picture";return e.webkitSetPresentationMode(t?"picture-in-picture":"inline"),this.#a({isInPip:t}),t}}catch{}return this.#e.isInPip}promptAirPlay(){this.#l.promptAirPlay()}async promptRemotePlayback(){let e=this.#e.manifest?.sources[0];await this.#l.promptRemotePlayback(e?{url:e.url,type:e.type,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",subtitle:this.#e.manifest?.epg?.nowPlaying?.creatorName||this.#e.activeChannel?.name||this.#e.manifest?.subtitle,artworkUrl:this.#e.manifest?.posterUrl,isLive:this.#e.isLive,currentTimeSec:this.#e.currentTimeSec}:void 0)}#x(){let e=(typeof document>"u"||document.visibilityState==="visible")&&this.#e.isPlaying&&!this.#e.muted&&this.#e.mode!=="audio-card"&&this.#e.mode!=="hero-ambient";this.#k.sync(e)}setLocale(e){this.#a({locale:e})}setConfig(e){let t=et(e,{allowLocalDev:this.#d});this.#i.setEndpoint(t.telemetryEndpoint),this.#l.setReceiverAppId(t.castReceiverAppId),this.#a({config:t}),this.syncWebMcp(t.features.webmcp)}setSkin(e){let t=null;typeof e=="string"?t=ce[e]??ce["ocme-liquid-glass"]:t=lt(e,{allowLocalDev:this.#d,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.#e.activeChannel?.branding.accentColor&&(t=Ve(t,this.#e.activeChannel.branding.accentColor)),this.#a({skin:t}))}setChannels(e){this.#a({channels:e})}async loadBootstrap(e,t){let i=this.#m;t&&(this.#f=t);let a=await Jt(e,{allowLocalDev:this.#d});if(!a)return this.#e.channels;if(this.setConfig(a.config),this.setChannels(a.channels),this.#T=a.tvGuideBySlug,this.#e.mode==="mini-dock"&&this.#e.collapsed){let s=(t?a.channels.find(r=>r.slug===t||String(r.channelNumber)===t):void 0)??a.channels.find(W)??a.channels[0]??null;return s&&this.#a({activeChannel:s}),a.channels}if(i===this.#m){if(t)await this.tuneChannel(t);else if(!this.#e.activeChannel&&a.channels.length>0){let s=a.channels.find(W)??a.channels[0];await this.tuneChannel(s.slug??s.channelNumber)}}return a.channels}#M(e,t=this.#e.sponsorCues){let i=this.#e.activeSponsorCue,a=li(t,e);a&&e!==null&&this.#v.trackPlayback(a,e);let s=i?.id!==a?.id||i?.startDateMs!==a?.startDateMs||i?.endDateMs!==a?.endDateMs;(s||t!==this.#e.sponsorCues)&&this.#a({activeSponsorCue:a,sponsorCues:t}),s&&this.#y?.(a,t)}#C(e={}){this.engine?.teardownPlayback(),this.#M(null,[]),this.#a({isPlaying:!1,isBuffering:!1,...e}),this.#x(),$.updateMetadata(this.instanceId)}async tuneChannel(e){this.#r=null,this.#L=void 0,this.#A=void 0,this.#c=!1;let t=this.#e.channels.find(c=>typeof e=="number"?c.channelNumber===e:c.slug!==null&&c.slug===e||String(c.channelNumber)===e);if(!t){this.#a({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}if(this.#e.config.killSwitch.global||t.slug!==null&&this.#e.config.killSwitch.disabledChannels?.includes(t.slug)){this.#C({activeChannel:t,error:{code:"ERR_CHANNEL_DISABLED",message:this.#e.config.killSwitch.reason||"Channel temporarily unavailable",fatal:!0}});return}let i=t.slug?this.#T[t.slug]:void 0,a=qe(t,i),s=this.#e.skin.id==="channel-brand"?Ve(ce["channel-brand"],t.branding.accentColor):this.#e.skin;this.#F({displayNumber:t.displayNumber,title:t.name,subtitle:i?.nowPlaying?.title||t.tagline,isLive:W(t)});let r=!!(this.#e.activeChannel&&this.#e.activeChannel.id!==t.id);this.#p=Date.now(),this.#h=!1,this.#n=0,this.#w=0,r&&this.#i.report({event:"zap",surfaceMode:this.#e.mode,targetType:"channel",targetId:t.slug||String(t.channelNumber)||"unknown",playerVersion:Me}),this.#a({activeChannel:t,collapsed:!1,peekingChannel:null,peekingManifest:null,skin:s,error:null});let n=++this.#m;await this.loadManifest(a,{fromChannel:t,preAllocatedGen:n}),n===this.#m&&this.#e.activeChannel?.id===t.id&&(this.#I(t,n),this.#U(t,n))}#O(e){let t=r=>r&&ee(r,this.#d)?E(r,{allowLocalDev:this.#d})??void 0:void 0,i=t(e.posterUrl),a=t(e.artworkUrl),s=e.artwork?.map(r=>{let n=t(r.src);return n?{src:n,...r.sizes?{sizes:r.sizes}:{},...r.type?{type:r.type}:{}}:null}).filter(r=>r!==null).slice(0,12);return{safePoster:i,safeArtworkUrl:a,safeArtwork:s}}async loadDirectStream(e){this.#m++,this.#u&&(clearInterval(this.#u),this.#u=null),this.#c=!1,this.#r={...e},this.#L=e.onPrevChannel,this.#A=e.onNextChannel;let t=E(e.hlsUrl,{allowLocalDev:this.#d});if(!t){this.#C({activeChannel:null,error:{code:"ERR_SSRF_BLOCKED",message:"Blocked unsafe stream URL",fatal:!0}});return}let i=e.isLive??!0,{safePoster:a,safeArtworkUrl:s,safeArtwork:r}=this.#O(e),n={schemaVersion:1,kind:i?"live-channel":"vod-wheel",authStrategy:"public",status:i?"live":"vod",slug:e.channelId,title:e.programTitle||e.channelName,subtitle:e.channelCode||e.channelName,sources:[{url:t,type:"hls",label:i?"Live HLS":"HLS"}],posterUrl:s??a,artwork:r&&r.length>0?r:void 0,provenance:{c2paVerificationState:"none",creators:[],splitState:"dynamic",splits:[]},epg:{nowPlaying:{title:e.programTitle||e.channelName,creatorName:e.creatorName||e.channelName},upcoming:[]}},c=e.autoplay??this.#e.config.autoplayPolicy!=="user-gesture",o=e.muted??(this.#e.muted||this.#e.config.autoplayPolicy==="muted-autoplay"||this.#e.mode==="hero-ambient");this.#M(null,[]),this.#a({activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:n,isLive:i,seekable:!i,muted:o,error:null,levels:[]}),$.updateMetadata(this.instanceId),this.engine&&await this.engine.load({url:t,type:"hls",isLive:i,autoplay:c,muted:o,workerPath:this.#b,allowLocalDev:this.#d,hlsOverrides:this.#e.config.hlsOverrides})}updateMetadata(e){if(e.onPrevChannel!==void 0&&(this.#L=e.onPrevChannel),e.onNextChannel!==void 0&&(this.#A=e.onNextChannel),this.#r){let i={...this.#r};for(let a of["channelName","channelCode","programTitle","creatorName","posterUrl","artworkUrl","artwork","isLive"])e[a]!==void 0&&(i[a]=e[a]);this.#r=i}let t=this.#e.manifest;if(t){let{safePoster:i,safeArtworkUrl:a,safeArtwork:s}=this.#O(e),r=e.programTitle??t.epg?.nowPlaying?.title??t.title,n=e.creatorName!==void 0?e.creatorName:t.epg?.nowPlaying?.creatorName;this.#a({...e.isLive!==void 0?{isLive:e.isLive,seekable:!e.isLive}:{},manifest:{...t,...e.programTitle!==void 0?{title:e.programTitle}:{},...e.channelCode!==void 0?{subtitle:e.channelCode}:{},...a||i?{posterUrl:a??i}:{},...s?{artwork:s}:{},epg:{nowPlaying:{...t.epg?.nowPlaying??{title:r},...e.programTitle!==void 0?{title:e.programTitle}:{},...n!==void 0?{creatorName:n}:{}},upcoming:t.epg?.upcoming??[]}}})}$.updateMetadata(this.instanceId)}async loadManifest(e,t){t?.preAllocatedGen===void 0&&this.#m++,this.#c=!1,t?.fromChannel||(this.#r=null,this.#L=void 0,this.#A=void 0),!t?.fromChannel&&this.#u&&(clearInterval(this.#u),this.#u=null);let i=Bt(e,{allowLocalDev:this.#d});if(!i){this.#C({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(i.provenance.contentDid&&xi(i.provenance.contentDid,this.#e.config.killSwitch.disabledWorks)){this.#C({...t?.fromChannel?{}:{activeChannel:null},manifest:i,error:{code:"ERR_WORK_DISABLED",message:this.#e.config.killSwitch.reason||"Work unavailable",fatal:!0}});return}if(i.authStrategy==="omarchy-sentinel-session"){this.#C({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:i.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let a=i.sources[0],s=i.kind==="live-channel",r=!s&&i.status==="vod",n=this.#e.config.autoplayPolicy!=="user-gesture",c=this.#e.muted||this.#e.config.autoplayPolicy==="muted-autoplay"||this.#e.mode==="hero-ambient";if(this.#M(null,[]),this.#a({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:s,seekable:r,muted:c,error:null,levels:[]}),i.status==="coming_soon"||i.status==="offline"||i.status==="preparing"||!a){this.#C();return}this.engine&&await this.engine.load({url:a.url,type:a.type,mimeType:a.mimeType,isLive:s,autoplay:n,muted:c,workerPath:this.#b,allowLocalDev:this.#d,hlsOverrides:this.#e.config.hlsOverrides})}async peekChannel(e){if(!e){this.#a({peekingChannel:null,peekingManifest:null});return}let t=this.#e.channels.find(s=>s.slug!==null&&s.slug===e);if(!t)return;let i=qe(t,t.slug?this.#T[t.slug]:void 0);this.#a({peekingChannel:t,peekingManifest:i});let a=await We(t,{allowLocalDev:this.#d}).catch(()=>null);a&&this.#e.peekingChannel?.slug===e&&this.#a({peekingManifest:{...i,provenance:a.provenance??i.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}})}async#I(e,t){let i=t??this.#m,a=await We(e,{allowLocalDev:this.#d}).catch(()=>null);!a||i!==this.#m||this.#e.activeChannel?.id!==e.id||!this.#e.manifest||(this.#a({manifest:{...this.#e.manifest,provenance:a.provenance??this.#e.manifest.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}}),$.updateMetadata(this.instanceId))}#U(e,t){this.#u&&clearInterval(this.#u),this.#u=setInterval(()=>{if(t!==this.#m||this.#e.activeChannel?.id!==e.id){this.#u&&(clearInterval(this.#u),this.#u=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.#I(e,t)},15e3)}#F(e){this.#o&&clearTimeout(this.#o),this.#a({zapBanner:e}),this.#o=setTimeout(()=>{this.#a({zapBanner:null})},2200)}async retry(){this.#c=!1,this.engine?.setUserPaused(!1),this.#a({error:null}),this.#r?await this.loadDirectStream(this.#r):this.#e.activeChannel?await this.tuneChannel(this.#e.activeChannel.slug??this.#e.activeChannel.channelNumber):this.#e.manifest&&await this.loadManifest(this.#e.manifest)}play(){if(this.#c=!1,this.#l.isCafConnected()){this.#e.isPlaying||this.#l.toggleCafPlayPause();return}this.#t&&(this.engine?.prepareResume(),this.#t.muted||$.claimActive(this.instanceId),this.#t.play().catch(e=>{Pe(e)||e?.name==="NotAllowedError"&&(this.#t&&(this.#t.muted=!0),this.#a({autoplayBlocked:!0,muted:!0}))}),this.#x())}pause(){if(this.#c=!0,this.engine?.setUserPaused(!0),this.#l.isCafConnected()){this.#e.isPlaying&&this.#l.toggleCafPlayPause(),this.#a({isPlaying:!1}),$.updateMetadata(this.instanceId);return}this.#t?.pause(),this.#a({isPlaying:!1}),this.#x(),$.updateMetadata(this.instanceId)}togglePlay(){if(this.#l.isCafConnected()){this.#l.toggleCafPlayPause();return}this.#t?.paused?this.play():this.pause()}setMuted(e){this.#t&&(this.#t.muted=e),this.#a({muted:e,autoplayBlocked:e?this.#e.autoplayBlocked:!1}),this.#x(),!e&&this.#e.isPlaying&&$.claimActive(this.instanceId)}toggleMute(){this.setMuted(!this.#e.muted)}setVolume(e){let t=Math.max(0,Math.min(1,e));this.#t&&(this.#t.volume=t,t>0&&this.#t.muted&&(this.#t.muted=!1)),this.#a({volume:t,muted:t===0,autoplayBlocked:!1}),this.#x()}seek(e){if(!this.#e.seekable)return;let t=Math.max(0,Math.min(this.#e.durationSec||e,e));if(this.#l.isCafConnected()){this.#l.seekCaf(t);return}this.#t&&(this.#t.currentTime=t,this.#a({currentTimeSec:t}),$.updatePosition(this.instanceId,!0))}seekBy(e){this.#e.seekable&&this.seek(this.#e.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.#a({currentLevel:e})}toggleAspectMode(){this.#a({aspectMode:this.#e.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){if(this.#t)for(let t=0;t<this.#t.textTracks.length;t++){let i=this.#t.textTracks[t];i&&(i.kind==="captions"||i.kind==="subtitles")&&(i.mode=e?"showing":"disabled")}this.#a({captionsEnabled:e})}setShortcutsEnabled(e){this.#a({shortcutsEnabled:e})}async nextChannel(){if(this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e+1)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}async prevChannel(){if(this.#e.channels.length===0)return;let e=this.#e.channels.findIndex(i=>i.id===this.#e.activeChannel?.id),t=this.#e.channels[(e-1+this.#e.channels.length)%this.#e.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}syncWebMcp(e){this.#g.sync(e,{getStateSnapshot:()=>({isPlaying:this.#e.isPlaying,currentTimeSec:this.#e.currentTimeSec,durationSec:this.#e.durationSec,muted:this.#e.muted,captionsEnabled:this.#e.captionsEnabled,isLive:this.#e.isLive,title:this.#e.manifest?.epg?.nowPlaying?.title||this.#e.manifest?.title||"OCME Broadcast",channelSlug:this.#e.activeChannel?.slug??void 0,c2paVerificationState:this.#e.manifest?.provenance.c2paVerificationState??"none",creators:this.#e.manifest?.provenance.creators??[],splits:this.#e.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}#N(){if(this.#n>0&&this.#h){let e=Math.max(0,Date.now()-this.#n);this.#n=0,e>=8e3&&this.#$("stall",{stalledMs:e,rebufferCount:this.#w})}}#$(e,t={}){let i=this.#e.manifest;if(!i)return;let a=t.includeBitrate===!1?void 0:this.#e.stats.bitrateKbps,s=typeof a=="number"&&Number.isFinite(a)&&a>0?Math.round(a):void 0;this.#i.report({event:e,surfaceMode:this.#e.mode,targetType:i.kind==="live-channel"?"channel":"work",targetId:i.slug||i.provenance.contentDid||"unknown",playerVersion:Me,...t.startupMs!==void 0?{startupMs:Math.round(t.startupMs)}:{},...t.rebufferCount!==void 0?{rebufferCount:t.rebufferCount}:{},...t.stalledMs!==void 0?{stalledMs:Math.round(t.stalledMs)}:{},...t.errorCategory?{errorCategory:t.errorCategory}:{},...s!==void 0?{bitrateKbps:s}:{}})}#z(){this.#S||(this.#S=setInterval(()=>{this.#e.isPlaying&&!this.#e.isBuffering&&this.#$("heartbeat")},3e4))}#R(){this.#S&&(clearInterval(this.#S),this.#S=null)}dispose(){this.#o&&clearTimeout(this.#o),this.#u&&clearInterval(this.#u),this.#R(),this.#t&&(this.#t.removeEventListener("enterpictureinpicture",this.#_),this.#t.removeEventListener("leavepictureinpicture",this.#D)),typeof window<"u"&&(window.removeEventListener("online",this.#B),document.removeEventListener("visibilitychange",this.#E)),this.#k.release(),this.#l.dispose(),this.#g.unregisterAll(),$.unregister(this.instanceId),this.engine?.dispose(),this.#s.clear()}};function Si(e){if(!e||typeof Element>"u")return!1;let t=e,i=t.tagName?.toUpperCase();return!!(i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||t.isContentEditable)}function Ei(e,t,i){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return i.escape(),!0;if(Si(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),i.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let a=e.key.toLowerCase();return a===" "||a==="k"?(e.preventDefault(),i.togglePlay(),!0):a==="m"?(e.preventDefault(),i.toggleMute(),!0):a==="f"?(e.preventDefault(),i.toggleFullscreen(),!0):a==="c"?(e.preventDefault(),i.toggleCaptions(),!0):a==="i"?(e.preventDefault(),i.toggleStats(),!0):a==="g"?(e.preventDefault(),i.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),i.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),i.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),i.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),i.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),i.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),i.prevChannel(),!0):/^[1-9]$/.test(a)?(e.preventDefault(),i.dialChannel(Number(a)),!0):!1}function Xe(e){let t=e.trim().split(":");if(t.length===2){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0");return i*60+a}if(t.length===3){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0"),s=parseFloat(t[2]??"0");return i*3600+a*60+s}return 0}function Ci(e,t){let i=[],a=e.replace(/\r/g,"").split(`
`),s=0;for(;s<a.length;){let r=(a[s]??"").trim();if(r.includes("-->")){let[n,c]=r.split("-->"),o=Xe(n??""),d=Xe(c??""),l=(a[s+1]??"").trim(),[p,h]=l.split("#xywh=");if(p&&h){let m=h.split(",").map(u=>parseInt(u,10));if(m.length===4&&m.every(u=>Number.isFinite(u)&&u>=0)){let u=p;try{u=new URL(p,t).toString()}catch{}i.push({startSec:o,endSec:d,imageUrl:u,x:m[0],y:m[1],w:m[2],h:m[3]})}}s+=2;continue}s++}return i}function Li(e,t){for(let i of e)if(t>=i.startSec&&t<i.endSec)return i;return e[e.length-1]??null}function Ai(e,t,i,a=8){let s=Math.max(0,Math.min(1,e))*t,r=i/2,n=a,c=Math.max(a,t-i-a);return Math.max(n,Math.min(c,s-r))}var T='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',v={play:`<svg ${T}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${T}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${T}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${T}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${T}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${T}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,exitFullscreen:`<svg ${T}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`,airplay:`<svg ${T}><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 15 17 21 7 21 12 15" fill="currentColor" stroke="none"/></svg>`,cast:`<svg ${T}><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a8 8 0 0 1 8 8"/><path d="M2 16a4 4 0 0 1 4 4"/><circle cx="2.5" cy="19.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,expand:`<svg ${T}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,guide:`<svg ${T}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${T}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,stats:`<svg ${T}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,captions:`<svg ${T}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${T}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${T}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${T}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${T}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${T}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function Pi(e){let t=e.core.palette,i=e.core.typography,a=e.core.radii,s=e.core.glass,r={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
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
}`}var Mi=`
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
  --_ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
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
.stage.mode-hero-ambient .top-actions [data-act="stats"],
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
.stage.mode-hero-ambient .unmute-row {
  display: none;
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
  position: fixed;
  right: max(16px, env(safe-area-inset-right, 0px));
  bottom: calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px));
  width: min(390px, calc(100vw - 24px));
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
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.84));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) 88%, transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid var(--_accent);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.2), 0 10px 26px rgba(0,0,0,0.45);
  color: #f3f5f8;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  pointer-events: auto;
  transition: transform 280ms var(--_ease-spring), filter 160ms ease;
}
.tap-unmute:hover {
  filter: brightness(1.1);
}
.tap-unmute:active {
  transform: scale(0.95);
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
.zap-osd {
  position: absolute;
  top: 68px;
  left: 18px;
  z-index: 6;
  padding: 10px 14px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: min(80cqi, 360px);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(-10px, -6px, 0) scale(0.97);
  transition: opacity 220ms var(--_ease-glass), transform 240ms var(--_ease-glass), visibility 0s linear 240ms;
}
.zap-osd.visible {
  opacity: 1;
  visibility: visible;
  transform: translate3d(0, 0, 0) scale(1);
  transition: opacity 220ms var(--_ease-glass), transform 240ms var(--_ease-glass), visibility 0s;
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
  display: block;
  min-width: 240px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(10px, -6px, 0) scale(0.97);
  transition: opacity 200ms var(--_ease-glass), transform 220ms var(--_ease-glass), visibility 0s linear 220ms;
}
.stats-hud.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translate3d(0, 0, 0) scale(1);
  transition: opacity 200ms var(--_ease-glass), transform 220ms var(--_ease-glass), visibility 0s;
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
  max-height: 210px;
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
  .tap-unmute {
    min-height: 32px;
    padding: 0 10px;
    font-size: 11.5px;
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
  .zap-osd {
    min-width: 280px;
    padding: 14px 18px;
  }
}
@media (max-width: 480px) {
  .stage.mode-mini-dock:not(.is-collapsed) {
    right: 8px;
    left: 8px;
    width: auto;
    display: flex;
    align-items: center;
    padding: 6px 8px;
    gap: 8px;
  }
  .stage.mode-mini-dock:not(.is-collapsed) .media-frame {
    width: 96px;
    height: 54px;
    flex-shrink: 0;
    border-radius: 8px;
  }
  .stage.mode-mini-dock:not(.is-collapsed) .media {
    width: 96px;
    height: 54px;
  }
  .stage.mode-mini-dock:not(.is-collapsed) .mini-live-chip,
  .stage.mode-mini-dock:not(.is-collapsed) .mini-progress {
    display: none;
  }
  .stage.mode-mini-dock:not(.is-collapsed) .mini-bar {
    flex: 1;
    min-width: 0;
    padding: 0;
  }
  .stage.mode-mini-dock:not(.is-collapsed) .mini-bar [data-act="prev"] {
    display: none;
  }
}

@media (prefers-reduced-transparency: reduce) {
  .glass,
  .tap-unmute,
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
`,Di=globalThis.HTMLElement??class{},ge=null;function Ti(){return typeof CSSStyleSheet>"u"?null:(ge||(ge=new CSSStyleSheet,ge.replaceSync(Mi)),ge)}function f(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function q(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),i=Math.floor(t/60),a=t%60;return`${i}:${String(a).padStart(2,"0")}`}function fe(e){return e==="badge-only"||e==="none"?e:"pill"}var _i=class extends Di{static get observedAttributes(){return["mode","ambient-controls","collapsed","dismissable","dismissed","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster","ad-telemetry-url"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;tapTimer=null;seekRippleTimer=null;lastTapAt=0;lastTapZone=null;seekBurstSec=0;pointerOverControls=!1;selectOpen=!1;isScrubbing=!1;lastPointerType="mouse";drawerOpen=!1;drawerTab="guide";drawerDragStartY=null;drawerDragY=0;drawerDragStartAt=0;statsOpen=!1;paletteOpen=!1;paletteQuery="";miniDismissable=!1;miniDismissed=!1;sentinelHidden=!1;ambientControlsMode="pill";adTelemetryUrlValue=null;miniDismissBtn;miniRestoreBtn;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";lastRenderedTimeKey="";lastPlayKey="";lastMuteKey="";lastUnmuteKey="";lastZapKey="";lastSlateKey="";lastCastKey="";lastDrawerKey="";fsHandler=()=>{this.syncFullscreenState()};stageEl;mediaFrameEl;videoEl;zapCanvas;posterImg;castStageEl;seekRippleLeftEl;seekRippleRightEl;tapUnmuteBtn;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;statsHudEl;drawerEl;drawerHandleEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;miniProgressFill;audioUiEl;audioArtImg;audioScrubWrap;audioScrubFill;qualitySelectEl;captionsBtn;fitBtn;airplayBtn;castBtn;pipBtn;fsBtn;guideBtn;provBtn;statsBtn;goLiveBtn;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}disconnectedCallback(){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.tapTimer&&clearTimeout(this.tapTimer),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),typeof document<"u"&&(document.removeEventListener("fullscreenchange",this.fsHandler),document.removeEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl?.removeEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl?.removeEventListener("webkitendfullscreen",this.fsHandler),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}attributeChangedCallback(e,t,i){if(e==="ambient-controls"){this.ambientControlsMode=fe(i),this.syncAmbientControlsClass();return}if(e==="ad-telemetry-url"){this.adTelemetryUrlValue=i,this.controller?.setAdTelemetryEndpoint(i);return}if(this.controller)if(e==="mode"&&i)this.controller.setMode(i),this.syncMiniDismissUi();else if(e==="collapsed")this.controller.setCollapsed(i!==null&&i!=="false"&&i!=="0");else if(e==="dismissable")this.miniDismissable=i!==null&&i!=="false"&&i!=="0",this.syncMiniDismissUi();else if(e==="dismissed"){let a=i!==null&&i!=="false"&&i!=="0";this.setMiniDismissedState(a,!1)}else e==="skin"&&i?this.controller.setSkin(i):e==="locale"&&(i==="en"||i==="es")?this.controller.setLocale(i):e==="channel"&&i?this.controller.tuneChannel(i):e==="shortcuts"?this.controller.setShortcutsEnabled(i!=="off"&&i!=="false"):e==="webmcp"&&(i==="off"||i==="readonly"||i==="transport")?this.controller.syncWebMcp(i):e==="bootstrap-url"&&i&&this.controller.loadBootstrap(i,this.getAttribute("channel")??void 0)}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){this.ensureController(),this.controller.setSkin(e)}set mode(e){this.ensureController(),this.controller.setMode(e)}get ambientControls(){return this.ambientControlsMode}set ambientControls(e){let t=fe(e);this.ambientControlsMode=t,this.getAttribute("ambient-controls")!==t&&this.setAttribute("ambient-controls",t),this.syncAmbientControlsClass()}get adTelemetryUrl(){if(this.controller)return this.controller.getAdTelemetryEndpoint();let e=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");if(!e)return null;let t=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";return E(e,{allowLocalDev:t})}set adTelemetryUrl(e){let t=typeof e=="string"&&e.trim()?e.trim():null;this.adTelemetryUrlValue=t,t?this.getAttribute("ad-telemetry-url")!==t&&this.setAttribute("ad-telemetry-url",t):this.getAttribute("ad-telemetry-url")!==null&&this.removeAttribute("ad-telemetry-url"),this.controller?.setAdTelemetryEndpoint(t)}set collapsed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.ensureController(),this.controller.setCollapsed(t);let i=t?"true":"false";this.getAttribute("collapsed")!==i&&this.setAttribute("collapsed",i)}get collapsed(){return this.controller?.getState().collapsed??!1}set dismissable(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.miniDismissable=t;let i=t?"true":"false";this.getAttribute("dismissable")!==i&&this.setAttribute("dismissable",i),this.syncMiniDismissUi()}get dismissable(){return this.miniDismissable}set dismissed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.setMiniDismissedState(t,!1)}get dismissed(){return this.miniDismissed}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(i=>{let a=i.some(s=>s.isIntersecting);this.sentinelHidden=a,this.syncMiniDismissUi()}),this.sentinelObserver.observe(t))}syncAmbientControlsClass(){if(!this.stageEl)return;let e=this.ambientControlsMode;this.stageEl.classList.toggle("ambient-controls-pill",e==="pill"),this.stageEl.classList.toggle("ambient-controls-badge-only",e==="badge-only"),this.stageEl.classList.toggle("ambient-controls-none",e==="none")}syncMiniDismissUi(){let e=(this.controller?.getState().mode??(this.getAttribute("mode")||"cinema"))==="mini-dock",t=e&&(this.sentinelHidden||this.miniDismissed);this.stageEl?.classList.toggle("mini-hidden",t),this.miniRestoreBtn&&(this.miniRestoreBtn.hidden=!(e&&this.miniDismissable&&this.miniDismissed&&!this.sentinelHidden))}setMiniDismissedState(e,t){let i=e!==this.miniDismissed;this.miniDismissed=e;let a=e?"true":"false";this.getAttribute("dismissed")!==a&&this.setAttribute("dismissed",a),e&&this.controller?.pause(),this.syncMiniDismissUi(),t&&i&&this.dispatchEvent(new CustomEvent(e?"ocme-dismiss":"ocme-restore",{bubbles:!0,composed:!0}))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("collapsed"),i=e==="mini-dock"?t!=="false":t==="true",a=this.getAttribute("locale")||"en",s=this.getAttribute("skin")||"ocme-liquid-glass",r=this.getAttribute("dismissable");this.miniDismissable=r!==null&&r!=="false"&&r!=="0";let n=this.getAttribute("dismissed");this.miniDismissed=n!==null&&n!=="false"&&n!=="0",this.ambientControlsMode=fe(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass();let c=this.getAttribute("worker-path")||void 0,o=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",d=this.adTelemetryUrlValue??this.getAttribute("ad-telemetry-url");this.controller=new ki({mode:e,collapsed:i,locale:a,skinId:s,workerPath:c,allowLocalDev:o,adTelemetryEndpoint:d,onSponsorCueChange:(l,p)=>{this.dispatchEvent(new CustomEvent("ocme:sponsor-cue",{detail:{activeCue:l,cues:p},bubbles:!0,composed:!0}))}}),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(l=>this.renderState(l))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl),typeof document<"u"&&(document.addEventListener("fullscreenchange",this.fsHandler),document.addEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl.addEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl.addEventListener("webkitendfullscreen",this.fsHandler);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:Me},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=Ti();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]),e.innerHTML=`
      <div class="stage mode-cinema hud-visible" part="stage" tabindex="0" role="region" aria-label="OCME Media Player">
        <div class="media-frame">
          <video class="media" part="media" playsinline webkit-playsinline="true" x-webkit-airplay="allow" crossorigin="anonymous"></video>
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
                  <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${v.airplay}</button>
                  <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${v.cast}</button>
                  <button type="button" class="btn desktop-only" data-act="palette" aria-label="Command Palette" hidden>${v.command}</button>
                  <button type="button" class="btn" data-act="pip" aria-label="Picture in Picture">${v.pip}</button>
                  <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen" aria-pressed="false">${v.fullscreen}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mini-progress" aria-hidden="true"><div class="mini-progress-fill"></div></div>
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
            <button type="button" class="btn" data-act="expand-mini" aria-label="Expand player">${v.expand}</button>
            <button type="button" class="btn" data-act="dismiss-mini" data-testid="ocme-mini-dismiss-btn" aria-label="Hide Live TV">${v.close}</button>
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
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${v.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${v.volume}</button>
              <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${v.airplay}</button>
              <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${v.cast}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${v.shield}<span class="btn-label">Credits</span></button>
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
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${v.close}</button>
          </div>
          <div class="drawer-body" role="tabpanel" aria-labelledby="tab-guide"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette" aria-hidden="true" inert>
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
      <button type="button" class="mini-restore-pill glass" data-act="restore-mini" data-testid="ocme-mini-restore-pill" aria-label="Show Live TV" hidden><span class="live-dot"></span><span>Show Live TV</span></button>
    `,this.stageEl=e.querySelector(".stage"),this.mediaFrameEl=e.querySelector(".media-frame"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.castStageEl=e.querySelector(".cast-stage"),this.seekRippleLeftEl=e.querySelector(".seek-ripple.left"),this.seekRippleRightEl=e.querySelector(".seek-ripple.right"),this.tapUnmuteBtn=e.querySelector('[data-act="unmute"]'),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.statsHudEl=e.querySelector(".stats-hud"),this.drawerEl=e.querySelector(".drawer"),this.drawerHandleEl=e.querySelector(".drawer-handle"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.miniBarEl=e.querySelector(".mini-bar"),this.miniProgressFill=e.querySelector(".mini-progress-fill"),this.audioUiEl=e.querySelector(".audio-ui"),this.audioArtImg=e.querySelector('[data-audio="art"]'),this.audioScrubWrap=e.querySelector(".audio-scrub"),this.audioScrubFill=e.querySelector(".audio-scrub-fill"),this.qualitySelectEl=e.querySelector('[data-act="quality"]'),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.airplayBtn=e.querySelector('.hud [data-act="airplay"]'),this.castBtn=e.querySelector('.hud [data-act="cast"]'),this.pipBtn=e.querySelector('[data-act="pip"]'),this.fsBtn=e.querySelector('[data-act="fullscreen"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.statsBtn=e.querySelector('[data-act="stats"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.miniDismissBtn=e.querySelector('[data-act="dismiss-mini"]'),this.miniRestoreBtn=e.querySelector('[data-act="restore-mini"]'),this.bindUiEvents(e),this.ambientControlsMode=fe(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass(),this.syncMiniDismissUi()}bindUiEvents(e){this.stageEl.addEventListener("pointermove",n=>{this.lastPointerType=n.pointerType||"mouse",this.wakeHud()}),this.stageEl.addEventListener("pointerleave",()=>{this.pointerOverControls=!1,this.scheduleHudHide(500)}),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerover",n=>{let c=n.target;this.pointerOverControls=!!c?.closest(".top-whisper, .bottom-capsule, .tap-unmute, .stats-hud, .drawer, .palette-modal"),this.pointerOverControls&&this.wakeHud()}),this.stageEl.addEventListener("pointerout",n=>{let c=n.relatedTarget;this.pointerOverControls=!!c?.closest(".top-whisper, .bottom-capsule, .tap-unmute, .stats-hud, .drawer, .palette-modal")}),this.stageEl.addEventListener("pointerdown",n=>{this.lastPointerType=n.pointerType||"mouse",this.wakeHud()}),this.qualitySelectEl.addEventListener("focus",()=>{this.selectOpen=!0,this.wakeHud()}),this.qualitySelectEl.addEventListener("mousedown",()=>{this.selectOpen=!0}),this.qualitySelectEl.addEventListener("blur",()=>{this.selectOpen=!1,this.scheduleHudHide(2600)}),this.videoEl.addEventListener("click",n=>{let c=this.controller?.getState();if(!(!c||c.mode==="hero-ambient")){if(this.lastPointerType==="touch"||typeof window<"u"&&window.matchMedia?.("(pointer: coarse)").matches){this.handleTouchStageTap(n.clientX);return}c.manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}}),e.addEventListener("click",n=>{if(n.target===this.paletteEl){this.closePalette();return}let c=n.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd], [data-copy-did]");if(!c||!this.controller)return;let o=c.dataset.copyDid;if(o){typeof navigator<"u"&&navigator.clipboard?.writeText&&navigator.clipboard.writeText(o).then(()=>{let m=c.textContent;c.textContent="Copied",setTimeout(()=>{c.isConnected&&(c.textContent=m)},1500)}).catch(()=>{});return}let d=c.dataset.tab;if(d==="guide"||d==="provenance"){this.drawerTab=d,this.renderDrawer(this.controller.getState());return}let l=c.dataset.tune;if(l){this.triggerZapWithCrossfade(l);return}let p=c.dataset.peek;if(p!==void 0){this.controller.peekChannel(p||null);return}let h=c.dataset.cmd;if(h){this.executeCommand(h);return}switch(c.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"unmute":this.controller.setMuted(!1);break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"airplay":this.controller.promptAirPlay();break;case"cast":this.controller.promptRemotePlayback();break;case"pip":this.togglePictureInPicture();break;case"fullscreen":this.toggleFullscreen();break;case"stats":this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState());break;case"guide":this.openDrawer("guide",c);break;case"provenance":this.openDrawer("provenance",c);break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(c);break;case"close-palette":this.closePalette();break;case"expand-mini":this.controller.setCollapsed(!1),this.dispatchEvent(new CustomEvent("ocme-expand",{bubbles:!0,composed:!0}));break;case"dismiss-mini":this.setMiniDismissedState(!0,!0);break;case"retry":this.controller.retry();break}}),this.miniRestoreBtn.addEventListener("click",()=>{this.setMiniDismissedState(!1,!0)}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))}),this.qualitySelectEl.addEventListener("change",()=>{this.selectOpen=!1,this.controller?.setQualityLevel(parseInt(this.qualitySelectEl.value,10))});let t=(n,c)=>{let o=this.controller?.getState();if(!o||!o.seekable||!o.durationSec)return;let d=n.getBoundingClientRect(),l=Math.max(0,Math.min(1,(c-d.left)/Math.max(1,d.width)));this.controller?.seek(l*o.durationSec)},i=(n,c)=>{n.addEventListener("pointerdown",d=>{let l=this.controller?.getState();if(!(!l||!l.seekable||!l.durationSec)){this.isScrubbing=!0,n.classList.add("is-scrubbing");try{n.setPointerCapture(d.pointerId)}catch{}t(n,d.clientX)}}),n.addEventListener("pointermove",d=>{let l=this.controller?.getState();if(!l||!l.seekable||!l.durationSec)return;let p=n.getBoundingClientRect(),h=Math.max(0,Math.min(1,(d.clientX-p.left)/Math.max(1,p.width)));if(this.isScrubbing&&(c.style.width=`${h*100}%`,this.controller?.seek(h*l.durationSec)),n===this.scrubWrap&&this.sprites.length>0){let m=Li(this.sprites,h*l.durationSec);m&&(this.spriteTip.style.left=`${Ai(h,p.width,m.w,8)}px`,this.spriteTip.style.width=`${m.w}px`,this.spriteTip.style.height=`${m.h}px`,this.spriteTip.style.backgroundImage=`url("${m.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${m.x}px -${m.y}px`,this.spriteTip.classList.add("visible"))}});let o=()=>{this.isScrubbing&&(this.isScrubbing=!1,n.classList.remove("is-scrubbing"),this.scheduleHudHide(2600))};n.addEventListener("pointerup",o),n.addEventListener("pointercancel",o),n.addEventListener("keydown",d=>{let l=this.controller?.getState();!l||!l.seekable||(d.key==="ArrowLeft"?(d.preventDefault(),d.stopPropagation(),this.controller?.seekBy(-5),this.triggerSeekFeedback(-5)):d.key==="ArrowRight"&&(d.preventDefault(),d.stopPropagation(),this.controller?.seekBy(5),this.triggerSeekFeedback(5)))})};i(this.scrubWrap,this.scrubFill),i(this.audioScrubWrap,this.audioScrubFill),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")});let a=n=>{n.pointerType!=="touch"&&n.button!==0||this.drawerBodyEl.contains(n.target)&&this.drawerBodyEl.scrollTop>0||(this.drawerDragStartY=n.clientY,this.drawerDragY=0,this.drawerDragStartAt=Date.now(),this.drawerEl.classList.add("is-dragging"))},s=n=>{if(this.drawerDragStartY===null)return;let c=Math.max(0,n.clientY-this.drawerDragStartY);this.drawerDragY=c,this.drawerEl.style.setProperty("--_drawer-drag-y",`${c}px`)},r=()=>{if(this.drawerDragStartY===null)return;let n=this.drawerDragY,c=Math.max(1,Date.now()-this.drawerDragStartAt),o=n/c;this.drawerDragStartY=null,this.drawerDragY=0,this.drawerEl.classList.remove("is-dragging"),this.drawerEl.style.removeProperty("--_drawer-drag-y"),(n>72||o>.45)&&this.closeDrawer()};this.drawerHandleEl.addEventListener("pointerdown",a),this.drawerEl.querySelector(".drawer-header")?.addEventListener("pointerdown",a),this.drawerEl.addEventListener("pointermove",s),this.drawerEl.addEventListener("pointerup",r),this.drawerEl.addEventListener("pointercancel",r),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",n=>{if(!this.controller)return;let c=this.controller.getState();Ei(n,{enabled:c.shortcutsEnabled,isCinemaMode:c.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!c.captionsEnabled),toggleStats:()=>{this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())},toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.openDrawer("guide",this.guideBtn)},togglePalette:()=>{this.paletteOpen?this.closePalette():this.openPalette(this.stageEl)},seekBy:o=>{this.controller?.seekBy(o),c.seekable&&this.triggerSeekFeedback(o)},adjustVolume:o=>this.controller?.setVolume(c.volume+o),dialChannel:o=>void this.controller?.tuneChannel(o),prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen?this.closeDrawer():this.statsOpen&&(this.statsOpen=!1,this.renderStats(this.controller.getState()))}})&&this.wakeHud()})}handleTouchStageTap(e){let t=this.controller?.getState();if(!t)return;if(!t.seekable||!t.durationSec){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}let i=this.stageEl.getBoundingClientRect(),a=(e-i.left)/Math.max(1,i.width),s=a<.35?"left":a>.65?"right":"center",r=Date.now();if(s!=="center"&&this.lastTapZone===s&&r-this.lastTapAt<280){this.tapTimer&&(clearTimeout(this.tapTimer),this.tapTimer=null),this.lastTapAt=r;let n=s==="left"?-10:10;this.controller?.seekBy(n),this.triggerSeekFeedback(n);return}if(this.lastTapAt=r,this.lastTapZone=s,this.tapTimer&&clearTimeout(this.tapTimer),s==="center"){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}this.tapTimer=setTimeout(()=>{this.tapTimer=null,this.hudVisible?this.hideHudImmediate():this.wakeHud()},240)}triggerSeekFeedback(e){Math.sign(this.seekBurstSec)===Math.sign(e)?this.seekBurstSec+=e:this.seekBurstSec=e;let t=e<0?this.seekRippleLeftEl:this.seekRippleRightEl,i=e<0?this.seekRippleRightEl:this.seekRippleLeftEl,a=t.querySelector(".seek-ripple-badge");a&&(a.textContent=this.seekBurstSec>0?`+${this.seekBurstSec}s`:`${this.seekBurstSec}s`),i.classList.remove("active"),t.classList.add("active"),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),this.seekRippleTimer=setTimeout(()=>{this.seekBurstSec=0,this.seekRippleLeftEl.classList.remove("active"),this.seekRippleRightEl.classList.remove("active")},750)}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),await this.controller?.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(2600)}hideHudImmediate(){let e=this.controller?.getState();!e||!e.isPlaying||this.drawerOpen||this.paletteOpen||this.statsOpen||(this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(e.mode==="cinema"||e.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let i=this.shadowRoot?.activeElement,a=!!(i&&i!==this.stageEl&&i!==this.videoEl&&(i.tagName==="INPUT"||i.tagName==="SELECT"||i.matches?.(":focus-visible")));!t.isPlaying||this.drawerOpen||this.paletteOpen||this.statsOpen||this.pointerOverControls||this.selectOpen||this.isScrubbing||t.error||a||t.mode==="mini-dock"||t.mode==="audio-card"||t.mode==="hero-ambient"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||t.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.inert=!1,this.drawerEl.classList.add("open"),this.drawerEl.setAttribute("aria-hidden","false"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.drawerEl.setAttribute("aria-hidden","true"),this.drawerEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.inert=!1,this.paletteEl.classList.add("open"),this.paletteEl.setAttribute("aria-hidden","false"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.paletteEl.setAttribute("aria-hidden","true"),this.paletteEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-stats"?(this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}async togglePictureInPicture(){if(!this.controller||this.controller.getState().manifest?.publicMode?.allowPip===!1)return;let e=window.documentPictureInPicture;if(window.top===window&&e){if(e.window){e.window.close();return}try{let t=await e.requestWindow({width:420,height:240});if("CSSStyleSheet"in t){let i=new t.CSSStyleSheet;i.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),t.document.adoptedStyleSheets=[i]}t.document.body.append(this.videoEl),this.controller.setPipState(!0),t.addEventListener("pagehide",()=>{this.mediaFrameEl.prepend(this.videoEl),this.controller?.setPipState(!1)},{once:!0});return}catch{}}await this.controller.togglePictureInPicture()}syncFullscreenState(){if(typeof document>"u")return;let e=document.fullscreenElement||document.webkitFullscreenElement,t=!!this.videoEl?.webkitDisplayingFullscreen,i=!!(e===this||e===this.stageEl||t);if(this.controller?.setFullscreenState(i),!i&&typeof screen<"u"&&"orientation"in screen)try{screen.orientation.unlock?.()}catch{}}async toggleFullscreen(){if(typeof document>"u")return;let e=document,t=this,i=this.videoEl;if(e.fullscreenElement||e.webkitFullscreenElement||i?.webkitDisplayingFullscreen){e.fullscreenElement&&e.exitFullscreen?await e.exitFullscreen().catch(()=>{}):e.webkitFullscreenElement&&e.webkitExitFullscreen?await Promise.resolve(e.webkitExitFullscreen()).catch(()=>{}):i?.webkitDisplayingFullscreen&&i.webkitExitFullscreen&&i.webkitExitFullscreen();return}let a=!1;if(typeof t.requestFullscreen=="function")try{await t.requestFullscreen(),a=!0}catch{}if(!a&&typeof t.webkitRequestFullscreen=="function")try{await Promise.resolve(t.webkitRequestFullscreen()),a=!0}catch{}if(!a&&typeof i?.webkitEnterFullscreen=="function")try{i.webkitEnterFullscreen(),a=!0}catch{}if(a&&typeof navigator<"u"&&navigator.maxTouchPoints>0&&(this.videoEl.videoWidth||16)>=(this.videoEl.videoHeight||9)&&typeof screen<"u")try{await screen.orientation?.lock?.("landscape")}catch{}}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(Pi(e.skin)),this.lastSkinKey=t);let i=["cinema","hero-ambient","embed","mini-dock","audio-card"];for(let g of i)this.stageEl.classList.toggle(`mode-${g}`,e.mode===g);if(this.syncAmbientControlsClass(),this.stageEl.classList.toggle("aspect-cover",e.aspectMode==="cover"),this.stageEl.classList.toggle("hud-visible",this.hudVisible),this.stageEl.classList.toggle("is-playing",e.isPlaying),this.stageEl.classList.toggle("is-fullscreen",e.isFullscreen),this.stageEl.classList.toggle("is-casting",e.castState==="connected"),this.stageEl.classList.toggle("is-collapsed",e.mode==="mini-dock"&&e.collapsed),e.mode==="mini-dock"){let g=e.collapsed?"true":"false";this.getAttribute("collapsed")!==g&&this.setAttribute("collapsed",g)}this.syncMiniDismissUi(),e.isPlaying&&this.zapCanvas.classList.remove("visible");let a=this.controller.getLabels(),s=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),r=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",n=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=s,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.activeChannel?.shortName||r,this.nowTitleEl.textContent=r,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${n} \xB7 ${e.liveLagSec}s behind edge`:n;let c=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",o=this.getAttribute("poster"),d=o&&ee(o,c)?E(o,{allowLocalDev:c}):null,l=e.manifest?.posterUrl||d;l&&!e.isPlaying?(this.posterImg.src!==l&&(this.posterImg.src=l),this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible");let p=e.castState==="connected"&&e.remoteTargetKind!=="none",h=e.remoteTargetKind==="airplay"?a.playingOnAirplay:e.remoteDeviceName?`${a.playingOnCast}: ${e.remoteDeviceName}`:a.playingOnCast,m=`${p}:${e.remoteTargetKind}:${r}:${n}:${h}`;if(m!==this.lastCastKey)if(this.lastCastKey=m,p){let g=e.remoteTargetKind==="airplay"?"airplay":"cast",C=e.remoteTargetKind==="airplay"?v.airplay:v.cast;this.castStageEl.innerHTML=`
          <div class="cast-card glass">
            ${C}
            <div class="cast-pill"><span class="live-dot"></span><span>${f(h)}</span></div>
            <strong class="slate-title">${f(r)}</strong>
            <p class="slate-msg">${f(n)}</p>
            <button type="button" class="btn btn-accent" data-act="${g}">${f(a.switchDevice)}</button>
          </div>
        `,this.castStageEl.classList.add("visible"),this.castStageEl.setAttribute("aria-hidden","false")}else this.castStageEl.classList.remove("visible"),this.castStageEl.setAttribute("aria-hidden","true");this.tapUnmuteBtn.hidden=e.mode==="hero-ambient"||!e.muted||!e.isPlaying&&!e.autoplayBlocked;let u=a.tapToUnmute;u!==this.lastUnmuteKey&&(this.lastUnmuteKey=u,this.tapUnmuteBtn.innerHTML=`${v.muted}<span>${f(a.tapToUnmute)}</span>`);let S=`${e.isPlaying}:${e.locale}`;if(S!==this.lastPlayKey){this.lastPlayKey=S,this.playBtn.innerHTML=e.isPlaying?v.pause:v.play,this.playBtn.setAttribute("aria-label",e.isPlaying?a.pause:a.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying));let g=this.miniBarEl.querySelector('[data-act="play"]'),C=this.audioUiEl.querySelector('[data-act="play"]');g&&(g.innerHTML=e.isPlaying?v.pause:v.play,g.setAttribute("aria-label",e.isPlaying?a.pause:a.play)),C&&(C.innerHTML=e.isPlaying?v.pause:v.play,C.setAttribute("aria-label",e.isPlaying?a.pause:a.play))}let k=`${e.muted}:${e.locale}:${e.mode}`;if(k!==this.lastMuteKey){this.lastMuteKey=k;let g=e.muted?v.muted:v.volume,C=e.muted?a.unmute:a.mute;this.muteBtn.innerHTML=e.mode==="hero-ambient"?`${g}<span class="ambient-mute-label">${f(C)}</span>`:g,this.muteBtn.setAttribute("aria-label",C);let Y=this.miniBarEl.querySelector('[data-act="mute"]'),Z=this.audioUiEl.querySelector('[data-act="mute"]');Y&&(Y.innerHTML=g,Y.setAttribute("aria-label",C)),Z&&(Z.innerHTML=g,Z.setAttribute("aria-label",C))}this.volSlider.value=String(e.muted?0:e.volume);let D=this.mediaFrameEl.querySelector('[data-mini="badge"]'),w=this.miniBarEl.querySelector('[data-mini="title"]'),L=this.miniBarEl.querySelector('[data-mini="sub"]');D&&(D.textContent=`${s} \xB7 ${e.isLive?a.live:a.vod}`),w&&(w.textContent=r),L&&(L.textContent=`${s} \xB7 ${e.isLive?a.live:q(e.currentTimeSec)}`);let y=this.audioUiEl.querySelector('[data-audio="title"]'),x=this.audioUiEl.querySelector('[data-audio="sub"]'),P=this.audioUiEl.querySelector('[data-audio="time"]');y&&(y.textContent=r),x&&(x.textContent=n),P&&(P.textContent=`${q(e.currentTimeSec)} / ${q(e.durationSec)}`),l?(this.audioArtImg.src!==l&&(this.audioArtImg.src=l),this.audioArtImg.hidden=!1):this.audioArtImg.hidden=!0;let A=0;if(e.seekable&&e.durationSec>0)A=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100)),this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("tabindex","0"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.scrubWrap.setAttribute("aria-valuetext",`${q(e.currentTimeSec)} of ${q(e.durationSec)}`),this.isScrubbing||(this.scrubFill.style.width=`${A}%`),this.audioScrubFill.style.width=`${A}%`,this.audioScrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.timeReadout.textContent=`${q(e.currentTimeSec)} / ${q(e.durationSec)}`;else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar"),this.scrubWrap.removeAttribute("tabindex");let g=e.manifest?.epg?.nowPlaying;A=100,g?.startTimeMs&&g?.endTimeMs&&g.endTimeMs>g.startTimeMs&&(A=Math.max(0,Math.min(100,(Date.now()-g.startTimeMs)/(g.endTimeMs-g.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(A))),this.scrubFill.style.width=`${A}%`,this.audioScrubFill.style.width=`${A}%`,this.timeReadout.textContent=e.isLive?a.live:"0:00"}if(this.miniProgressFill.style.width=`${A}%`,this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18),this.goLiveBtn.textContent=a.goLive,e.levels.length>1){this.qualitySelectEl.hidden=!1;let g=e.levels.map(C=>`${C.index}:${C.height}`).join(",");this.qualitySelectEl.dataset.key!==g&&(this.qualitySelectEl.dataset.key=g,this.qualitySelectEl.innerHTML='<option value="-1">Auto</option>'+e.levels.map(C=>`<option value="${C.index}">${C.height}p</option>`).join("")),this.qualitySelectEl.value=String(e.currentLevel)}else this.qualitySelectEl.hidden=!0;let R=e.airplayAvailable&&e.config.features.airplay,we=!e.airplayAvailable&&e.remoteAvailable&&e.config.features.cast;this.shadowRoot?.querySelectorAll('[data-act="airplay"]').forEach(g=>{g.hidden=!R;let C=e.castState==="connected"&&e.remoteTargetKind==="airplay";g.classList.toggle("is-active",C),g.setAttribute("aria-pressed",String(C)),g.setAttribute("aria-label",a.airplay)}),this.shadowRoot?.querySelectorAll('[data-act="cast"]').forEach(g=>{g.hidden=!we;let C=e.castState==="connected"&&e.remoteTargetKind!=="airplay";g.classList.toggle("is-active",C),g.setAttribute("aria-pressed",String(C)),g.setAttribute("aria-label",a.cast)}),this.fsBtn.hidden=e.mode==="audio-card"||e.mode==="mini-dock";let pe=e.isFullscreen?a.exitFullscreen:a.fullscreen;this.fsBtn.getAttribute("aria-pressed")!==String(e.isFullscreen)&&(this.fsBtn.innerHTML=e.isFullscreen?v.exitFullscreen:v.fullscreen,this.fsBtn.setAttribute("aria-label",pe),this.fsBtn.setAttribute("aria-pressed",String(e.isFullscreen))),this.guideBtn.hidden=!e.config.features.channelSwitcher,this.provBtn.hidden=!e.config.features.provenanceDrawer,this.statsBtn.hidden=!e.config.features.statsHud,this.pipBtn.hidden=!e.config.features.pip||e.manifest?.publicMode?.allowPip===!1,this.pipBtn.setAttribute("aria-pressed",String(e.isInPip));let F=this.shadowRoot?.querySelector('[data-act="palette"]');F&&(F.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e);let te=e.zapBanner?`${e.zapBanner.displayNumber}:${e.zapBanner.title}:${e.zapBanner.subtitle}:${e.zapBanner.isLive}`:"";te!==this.lastZapKey&&(this.lastZapKey=te,e.zapBanner?(this.zapOsdEl.innerHTML=`
          <div class="zap-head">
            <span class="ch-num">${f(e.zapBanner.displayNumber)}</span>
            ${e.zapBanner.isLive?'<span class="live-badge">LIVE</span>':""}
          </div>
          <strong class="zap-title">${f(e.zapBanner.title)}</strong>
          <span class="zap-sub">${f(e.zapBanner.subtitle)}</span>
        `,this.zapOsdEl.classList.add("visible")):this.zapOsdEl.classList.remove("visible"));let I=e.manifest?.status,ie=!!(e.error?.fatal||I==="offline"||I==="coming_soon"||I==="preparing"),ae=e.error?.fatal?e.error.message:I==="coming_soon"?a.comingSoonMessage:I==="preparing"?a.preparingMessage:a.offlineMessage,se=ie?`${s}:${r}:${ae}:${!!e.error?.fatal}`:"";se!==this.lastSlateKey&&(this.lastSlateKey=se,ie?(this.statusSlateEl.innerHTML=`
          <span class="ch-num">${f(s)}</span>
          <strong class="slate-title">${f(r)}</strong>
          <p class="slate-msg">${f(ae)}</p>
          ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${f(a.retry)}</button>`:""}
        `,this.statusSlateEl.classList.add("visible")):this.statusSlateEl.classList.remove("visible")),this.statsOpen&&this.renderStats(e),this.drawerOpen&&this.renderDrawer(e);let O=`${Math.floor(e.currentTimeSec*4)}:${Math.floor(e.durationSec)}`;O!==this.lastRenderedTimeKey&&(this.lastRenderedTimeKey=O,this.dispatchEvent(new CustomEvent("ocme-timeupdate",{detail:{currentTimeSec:e.currentTimeSec,durationSec:e.durationSec},bubbles:!0,composed:!0})));let re=`${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}:${e.castState}:${e.isFullscreen}:${e.collapsed}`;re!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=re,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],i=t.map(s=>s.src).join("|");if(i!==this.loadedCaptionsKey){this.loadedCaptionsKey=i,this.videoEl.querySelectorAll("track").forEach(s=>s.remove());for(let s of t){let r=document.createElement("track");r.kind="captions",r.src=s.src,r.srclang=s.srclang,r.label=s.label,s.default&&(r.default=!0),this.videoEl.appendChild(r)}this.captionsBtn.hidden=t.length===0}let a=e.manifest?.spriteVttUrl??"";if(a!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=a,this.sprites=[],a)){let s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",r=E(a,{allowLocalDev:s});r&&fetch(r).then(n=>n.ok?n.text():"").then(n=>{n&&(this.sprites=Ci(n,r))}).catch(()=>{})}}renderStats(e){if(!this.statsOpen){this.statsHudEl.classList.remove("visible");return}this.statsHudEl.innerHTML=`
      <div><strong>STATS FOR NERDS</strong></div>
      <div>Mode: ${f(e.mode)} \xB7 Aspect: ${f(e.aspectMode)}</div>
      <div>Channel: ${f(e.activeChannel?.displayNumber||e.manifest?.slug||"-")}</div>
      <div>Resolution: ${f(e.stats.resolution||"-")}</div>
      <div>Codec: ${f(e.stats.codec||"-")}</div>
      <div>Bitrate: ${e.stats.bitrateKbps?`${e.stats.bitrateKbps} kbps`:"-"}</div>
      <div>Buffer: ${e.stats.bufferSec}s \xB7 Live lag: ${e.liveLagSec}s</div>
      <div>Recoveries: ${e.stats.recoveryCount}</div>
    `,this.statsHudEl.classList.add("visible")}c2paLabel(e){let t=this.controller.getLabels();return e==="verified_cryptographic"?t.c2paVerified:e==="registry_attested"?t.registryAttested:e==="self_asserted_unverified"?t.selfAsserted:e==="failed"?t.c2paFailed:""}renderDrawer(e){let t=this.controller.getLabels(),i=[this.drawerTab,e.locale,e.activeChannel?.id??"",e.peekingChannel?.id??"",e.peekingManifest?.epg?.nowPlaying?.title??"",e.channels.map(l=>`${l.id}:${l.directoryVisibility}`).join(","),e.manifest?.provenance?.c2paVerificationState??"none",e.manifest?.provenance?.contentDid??"",e.manifest?.provenance?.broadcasterDid??"",e.manifest?.provenance?.splits?.map(l=>`${l.name}:${l.shareBps}`).join(",")??""].join("|");if(i===this.lastDrawerKey)return;if(this.lastDrawerKey=i,this.drawerEl.querySelectorAll("[data-tab]").forEach(l=>{let p=l.dataset.tab===this.drawerTab;l.setAttribute("aria-selected",String(p)),l.classList.toggle("btn-accent",p)}),this.drawerBodyEl.setAttribute("aria-labelledby",`tab-${this.drawerTab}`),this.drawerTab==="guide"){let l=e.peekingChannel,p=e.peekingManifest,h=l?`<div class="ch-row active peek-card">
             <div class="peek-banner">${f(t.peekingNotice)}</div>
             <strong>${f(l.displayNumber)} \xB7 ${f(l.name)}</strong>
             <span class="peek-sub">${f(p?.epg?.nowPlaying?.title||l.tagline)}</span>
             <div class="peek-actions">
               ${W(l)&&l.slug?`<button type="button" class="btn btn-accent" data-tune="${f(l.slug)}">${f(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${f(t.returnToPlaying)}</button>
             </div>
           </div>`:"",m=e.channels.map(u=>{let S=u.id===e.activeChannel?.id,k=W(u);return`<div class="ch-row ${S?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${f(u.displayNumber)}${k?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${f(u.name)}</div>
              <div class="ch-tag">${f(u.tagline)}</div>
            </div>
            <div class="ch-btns">
              ${u.slug?`<button type="button" class="btn" data-peek="${f(u.slug)}">Peek</button>`:""}
              ${k&&u.slug?`<button type="button" class="btn btn-accent" data-tune="${f(u.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=h+(m||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,s=a?.c2paVerificationState??"none",r=this.c2paLabel(s),n=a?.splits&&a.splits.length>0?a.splits.map(l=>`<div class="split-row">
                <span>${f(l.name)} (${f(l.role)}${l.rightsSide?` \xB7 ${f(l.rightsSide)}`:""})</span>
                <strong>${(l.shareBps/100).toFixed(2)}% (${l.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${f(a?.splitState??"dynamic")}</div>`,c=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${f(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${f(a.showrunner.name)}</a>`:f(a.showrunner.name)}</div>`:"",o=[{label:"Content DID",did:a?.contentDid},{label:"Broadcaster DID",did:a?.broadcasterDid}].filter(l=>Qe(l.did)),d=o.length>0?`<div class="trust-did-list">${o.map(l=>`<div class="trust-did-row">
                <div class="trust-did-head">
                  <span class="trust-did-label">${f(l.label)}</span>
                  <div class="trust-did-actions">
                    <button type="button" class="trust-did-btn" data-copy-did="${f(l.did)}" aria-label="Copy ${f(l.label)}">Copy DID</button>
                    <a class="trust-link trust-verify-link" href="https://ocmeco.org/verify?did=${encodeURIComponent(l.did)}" target="_blank" rel="noopener noreferrer nofollow">Verify</a>
                  </div>
                </div>
                <code class="trust-did-val">${f(l.did)}</code>
              </div>`).join("")}</div>`:"";this.drawerBodyEl.innerHTML=`
      <div class="trust-panel">
        ${r?`<span class="c2pa-badge c2pa-${f(s)}">${f(r)}</span>`:""}
        ${s==="registry_attested"?'<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>':""}
        ${c}
        ${d}
        <div class="trust-heading">${f(t.splitSheet)}</div>
        ${n}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),i=[...e.channels.filter(a=>!!a.slug).map(a=>({label:`${a.displayNumber} \xB7 ${a.name}`,cmd:`tune:${a.slug}`})),{label:"Toggle Stats for Nerds (I)",cmd:"toggle-stats"},{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(a=>!t||a.label.toLowerCase().includes(t));this.paletteListEl.innerHTML=i.map(a=>`<button type="button" class="btn palette-item" data-cmd="${f(a.cmd)}">${f(a.label)}</button>`).join("")}};function ct(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,_i)}ct();function $i(){let e=document.querySelector('meta[name="ocme-embed-meta"]');return{targetType:e?.getAttribute("data-target-type")==="work"?"work":"channel",targetId:e?.getAttribute("data-target-id")||"mvc",allowLocalDev:e?.getAttribute("data-allow-local-dev")==="1",workerPath:e?.getAttribute("data-worker-path")||""}}var B=$i(),Te=new URLSearchParams(location.search),Bi=Te.get("mode")||"embed",Oi=Te.get("skin")||"ocme-liquid-glass",Ii=Te.get("dial")==="1",M=document.createElement("ocme-player");M.setAttribute("mode",Bi);M.setAttribute("skin",Oi);M.setAttribute("bootstrap-url",`${location.origin}/api/v1/bootstrap`);B.workerPath&&M.setAttribute("worker-path",B.workerPath);B.allowLocalDev&&M.setAttribute("allow-local-dev","true");B.targetType==="channel"&&M.setAttribute("channel",B.targetId);document.body.appendChild(M);B.targetType==="work"&&(M.manifest={schemaVersion:1,kind:"creator-work",authStrategy:"public",status:"offline",title:"Work Manifest Requires Registry Bootstrap",subtitle:B.targetId,sources:[],provenance:{c2paVerificationState:"none",contentDid:B.targetId,creators:[],splitState:"unallocated"}},M.dispatchEvent(new CustomEvent("ocme-error",{detail:{code:"ERR_WORK_BOOTSTRAP_UNAVAILABLE",fatal:!0},bubbles:!0})));var K=null,de=null;function Ni(e,t){let i=location.ancestorOrigins;if(!i)return!0;for(let a=0;a<i.length;a++){let s=i[a];if(s==="null"||t.includes(s)||e.length>0&&!e.includes(s))return!1}return!0}function De(e,t){!K||!de||window.parent===window||window.parent.postMessage({ns:"ocme-player",v:1,instanceId:de,type:e,payload:t},K)}window.addEventListener("message",e=>{if(window.parent===window||e.source!==window.parent||!e.origin||e.origin==="null")return;let t=xe(e.origin,B.allowLocalDev);if(!t)return;let i=Ne(e.data);if(!i)return;let s=M.playerController?.getState().config??Oe;if(!s.killSwitch.blockedEmbedOrigins?.includes(t)&&!(s.allowedEmbedOrigins.length>0&&!s.allowedEmbedOrigins.includes(t))&&Ni(s.allowedEmbedOrigins,s.killSwitch.blockedEmbedOrigins??[])){if(i.type==="ocme:hello"){if(!K)K=t,de=i.instanceId;else if(K!==t||de!==i.instanceId)return;De("ocme:ready",{version:"0.3.0",kind:B.targetType,canSwitchChannel:B.targetType==="channel"});return}if(!(!K||e.origin!==K||i.instanceId!==de))switch(i.type){case"play":M.play();break;case"pause":M.pause();break;case"seek":M.seek(i.payload.timeSec);break;case"setMuted":M.setMuted(i.payload.muted);break;case"setVolume":M.setVolume(i.payload.volume);break;case"setCaptions":M.setCaptions(i.payload.enabled);break;case"getState":{let r=M.getPlaybackState();r&&De("ocme:state",{isPlaying:r.isPlaying,muted:r.muted,volume:r.volume,currentTimeSec:r.currentTimeSec,durationSec:r.durationSec,isLive:r.isLive,captionsEnabled:r.captionsEnabled,channelSlug:r.activeChannel?.slug});break}case"tuneChannelBySlug":B.targetType==="channel"&&Be(i.payload.slug)&&M.tuneChannel(i.payload.slug);break}}});var dt="ocme.viewer.session.v1",V="";function Ri(){if(V)return V;try{let e=sessionStorage.getItem(dt);if(e&&/^[A-Za-z0-9._:-]{8,128}$/.test(e))return V=e,e}catch{}if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")V=crypto.randomUUID();else if(typeof crypto<"u"&&typeof crypto.getRandomValues=="function"){let e=new Uint8Array(12);crypto.getRandomValues(e),V=`emb_${Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}`}else V=`emb_${Date.now().toString(36)}_fallback`;try{sessionStorage.setItem(dt,V)}catch{}return V}var N=null,j=!1,G=!1,ue=0;function ye(e,t,i){let a=xe(e,B.allowLocalDev);if(!a||typeof fetch!="function")return;let s=JSON.stringify({schemaVersion:1,sessionId:Ri(),event:t,surface:"embed",mode:"live",...i!==void 0?{watchDeltaSec:Math.max(0,Math.min(75,Math.round(i)))}:{}});fetch(`${a}/api/telemetry/viewer`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",keepalive:!0,body:s}).catch(()=>{})}setInterval(()=>{if(!N||!j||!G||document.visibilityState==="hidden")return;let e=Date.now(),t=Math.round((e-ue)/1e3);t>=15&&(ue=e,ye(N,"heartbeat",t))},6e4);window.addEventListener("pagehide",()=>{if(N&&j){let e=G?Math.round((Date.now()-ue)/1e3):0;ye(N,"end",e),j=!1,G=!1}});M.addEventListener("ocme-state",e=>{let t=e.detail;if(!t)return;let i=typeof t.activeChannel?.publicOrigin=="string"?t.activeChannel.publicOrigin:null;i&&i!==N&&(N&&j&&ye(N,"end",G?Math.round((Date.now()-ue)/1e3):0),N=i,j=!1,G=!1),N&&t.isPlaying&&!j?(j=!0,G=!0,ue=Date.now(),ye(N,"start")):G=!!t.isPlaying,De("ocme:state",{isPlaying:t.isPlaying,muted:t.muted,volume:t.volume,currentTimeSec:t.currentTimeSec,durationSec:t.durationSec,isLive:t.isLive,captionsEnabled:t.captionsEnabled,channelSlug:t.activeChannel?.slug})});Ii&&M.setAttribute("data-dial","1");
