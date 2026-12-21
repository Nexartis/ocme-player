var nt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],lt=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,_e=/[\u0000-\u001f\u007f\s]/;var ot=/^[a-z0-9][a-z0-9-]{0,62}$/;function dt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>lt.test(i))||/^\d+$/.test(e))}function De(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||_e.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||dt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||nt.some(s=>t===s||t.endsWith(`.${s}`)))}function ct(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||_e.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!De(n)||!De(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function ke(e,t=!1){return ct(e,{requireOriginOnly:!0,allowLocalDev:t})}function $e(e){return typeof e=="string"&&ot.test(e)}var Be={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};var ut=/^[a-z0-9][a-z0-9-]{0,62}$/;function Ie(e){return typeof e=="string"&&ut.test(e)}var H="ocme-player",z=1,pt=16*1024,ht=/^[a-zA-Z0-9_-]{8,64}$/,mt=new Set(["ocme:hello","play","pause","seek","setMuted","setVolume","setCaptions","getState","tuneChannelBySlug"]);function Oe(e){if(!e||typeof e!="object"||Array.isArray(e))return null;try{if(JSON.stringify(e).length>pt)return null}catch{return null}let t=e;if(t.ns!==H||t.v!==z||typeof t.instanceId!="string"||!ht.test(t.instanceId)||t.id!==void 0&&(typeof t.id!="string"||t.id.length>64)||typeof t.type!="string"||!mt.has(t.type))return null;let i=t.payload&&typeof t.payload=="object"?t.payload:{};switch(t.type){case"ocme:hello":return{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"ocme:hello",payload:{allowChannelSwitch:!!i.allowChannelSwitch}};case"play":case"pause":case"getState":return{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:t.type,payload:{}};case"seek":return typeof i.timeSec!="number"||!Number.isFinite(i.timeSec)||i.timeSec<0?null:{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"seek",payload:{timeSec:i.timeSec}};case"setMuted":return typeof i.muted!="boolean"?null:{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setMuted",payload:{muted:i.muted}};case"setVolume":return typeof i.volume!="number"||!Number.isFinite(i.volume)?null:{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setVolume",payload:{volume:Math.max(0,Math.min(1,i.volume))}};case"setCaptions":return typeof i.enabled!="boolean"?null:{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"setCaptions",payload:{enabled:i.enabled,...typeof i.srclang=="string"&&/^[a-zA-Z-]{2,16}$/.test(i.srclang)?{srclang:i.srclang}:{}}};case"tuneChannelBySlug":return Ie(i.slug)?{ns:H,v:z,instanceId:t.instanceId,...t.id?{id:t.id}:{},type:"tuneChannelBySlug",payload:{slug:i.slug}}:null;default:return null}}var gt=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],ft=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,je=/[\u0000-\u001f\u007f\s]/,bt=/^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,512}$/,vt=/^[a-z0-9][a-z0-9-]{0,62}$/;function yt(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>ft.test(i))||/^\d+$/.test(e))}function Ne(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||je.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||yt(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||gt.some(s=>t===s||t.endsWith(`.${s}`)))}function k(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||je.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!Ne(n)||!Ne(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Ee(e,t=!1){return k(e,{requireOriginOnly:!0,allowLocalDev:t})}function O(e,t=!1){let i=k(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Ye(e){return typeof e!="string"||e.includes("..")||e.includes("%")||e.includes("/")||e.includes("\\")?!1:bt.test(e)}function wt(e){return typeof e=="string"&&vt.test(e)}var kt=/^#[0-9a-fA-F]{6}$/;function xt(e){if(typeof e!="string")return null;let t=e.trim();if(kt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function b(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function M(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function St(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function Q(e,t,i,a){return Math.round(St(e,t,i,a))}function re(e,t,i){return typeof e=="string"&&t.includes(e)?e:i}function Ct(e){let t=Math.max(1,Math.min(999999,Math.trunc(e)));return`CH ${String(t).padStart(2,"0")}`}function W(e){if(e.directoryVisibility==="coming_soon"||e.directoryVisibility==="hidden")return!1;let t=(e.status??"active").toLowerCase();return t==="inactive"||t==="draft"||t==="archived"||t==="offline"?!1:!!(e.hlsMasterUrl||e.hlsUrl)}function Et(e){return[...e].sort((t,i)=>{if(t.sortOrder!==i.sortOrder)return t.sortOrder-i.sortOrder;let a=t.channelNumber>0?t.channelNumber:Number.MAX_SAFE_INTEGER,s=i.channelNumber>0?i.channelNumber:Number.MAX_SAFE_INTEGER;return a!==s?a-s:t.name.localeCompare(i.name)})}function Lt(e){return e==="public"||e==="coming_soon"||e==="unlisted"||e==="hidden"?e:"public"}function Pt(e,t={}){let i=M(e);if(!i)return null;let a=t.allowLocalDev===!0,s=g=>k(g,{allowLocalDev:a}),r=g=>Ee(g,a),n=Lt(i.directoryVisibility),d=n==="coming_soon",o=b(i.id,128),c=b(i.name,160),l=b(i.slug,80).toLowerCase();if(l&&!wt(l))return null;let p=l||(d?null:"");if(!o||!c||!p&&!d)return null;let u=r(i.publicOrigin)??r(i.url);if(!u&&!d)return null;let h=M(i.branding)??{},m=M(h.streamOverrides)??{},S=s(i.hlsMasterUrl)??s(m.hlsMasterUrl)??s(i.hlsUrl)??s(m.hlsUrl)??(u?`${u}/api/hls/channel/master.m3u8`:""),E=s(i.hlsUrl)??s(m.hlsUrl)??S,$=s(i.nowPlayingUrl)??s(m.nowPlayingUrl)??(u?`${u}/api/broadcasts/schedule/weekly/now-playing?source=mini-player`:""),x=s(i.tvGuideUrl)??s(m.tvGuideUrl)??(u?`${u}/tv-guide`:""),T=typeof i.channelNumber=="number"&&Number.isInteger(i.channelNumber)&&i.channelNumber>=1&&i.channelNumber<=999999?i.channelNumber:0,y=typeof i.sortOrder=="number"&&Number.isInteger(i.sortOrder)?i.sortOrder:100,w=Array.isArray(h.originAliases)?h.originAliases.map(r).filter(g=>!!g).slice(0,10):void 0,D=Array.isArray(h.socialLinks)?h.socialLinks.map(g=>{let C=M(g);if(!C)return null;let Y=b(C.platform,32),Z=s(C.url);return Y&&Z?{platform:Y,url:Z}:null}).filter(g=>!!g).slice(0,12):void 0,L=O(h.logoUrl,a)?s(h.logoUrl):null,U=O(h.posterUrl,a)?s(h.posterUrl):null,we=xt(h.accentColor),ue=!!(i.isFeatured??h.isFeatured),F=i.featuredRank??h.featuredRank,ee=typeof F=="number"&&Number.isInteger(F)&&F>=1&&F<=3?F:null,N={displayName:b(h.displayName,160)||c,shortName:b(h.shortName,40)||b(i.shortName,40)||c,tagline:b(h.tagline,200)||b(i.tagline,200)||"24/7 Open Creator Broadcast",isFeatured:ue,featuredRank:ee,featuredBadge:b(i.featuredBadge??h.featuredBadge,40)||null,logoUrl:L,posterUrl:U,accentColor:we,originAliases:w,socialLinks:D,placeholder:!!h.placeholder},te=i.category===null?null:b(i.category,64)||void 0,ie=Array.isArray(i.tags)?i.tags.map(g=>b(g,40)).filter(g=>!!g).slice(0,24):void 0,ae=i.language===null?null:b(i.language,16)||void 0,I=M(i.liveState),se=I?{...typeof I.isLive=="boolean"?{isLive:I.isLive}:{},...b(I.channelMode,32)?{channelMode:b(I.channelMode,32)}:{},...I.lastHeartbeatAt===null?{lastHeartbeatAt:null}:b(I.lastHeartbeatAt,64)?{lastHeartbeatAt:b(I.lastHeartbeatAt,64)}:{}}:void 0;return{id:o,name:c,shortName:N.shortName,slug:p,tagline:N.tagline,description:b(i.description,500)||void 0,channelNumber:T,displayNumber:b(i.displayNumber,24)||(T>0?Ct(T):"CH --"),sortOrder:y,directoryVisibility:n,status:b(i.status,32)||void 0,...te!==void 0?{category:te}:{},...ie?{tags:ie}:{},...ae!==void 0?{language:ae}:{},...se?{liveState:se}:{},url:s(i.url)??u??"",publicOrigin:u,broadcasterDid:b(i.broadcasterDid,512),hlsUrl:E,hlsMasterUrl:S,nowPlayingUrl:$,tvGuideUrl:x,isFeatured:ue,featuredRank:ee,featuredBadge:N.featuredBadge??null,branding:N,version:typeof i.version=="number"&&Number.isInteger(i.version)?i.version:1,updatedAt:b(i.updatedAt,64)||void 0}}var ve={schemaVersion:1,autoplayPolicy:"audible-fallback-muted",defaultSkinId:"ocme-liquid-glass",allowedEmbedOrigins:[],killSwitch:{global:!1,disabledChannels:[],disabledWorks:[],blockedEmbedOrigins:[]},features:{channelSwitcher:!0,pip:!0,airplay:!0,cast:!0,provenanceDrawer:!0,statsHud:!0,commandPalette:!0,webmcp:"off"},hlsOverrides:{liveSyncDurationCount:3,liveMaxLatencyDurationCount:10,maxBufferLength:30,maxMaxBufferLength:60,backBufferLength:30,capLevelToPlayerSize:!0,abrEwmaDefaultEstimate:25e5},telemetryEndpoint:null};function Re(e,t=64,i=256){if(!Array.isArray(e))return[];let a=[];for(let s of e){let r=b(s,i);if(r&&a.push(r),a.length>=t)break}return a}function Ze(e,t={}){let i=M(e);if(!i)return structuredClone(ve);let a=t.allowLocalDev===!0,s=ve,r=s.features,n=s.hlsOverrides,d=i.autoplayPolicy==="user-gesture"||i.autoplayPolicy==="muted-autoplay"?i.autoplayPolicy:s.autoplayPolicy,o=typeof i.defaultSkinId=="string"&&/^[a-z0-9-]{2,48}$/.test(i.defaultSkinId.trim())?i.defaultSkinId.trim():s.defaultSkinId,c=Array.isArray(i.allowedEmbedOrigins)?i.allowedEmbedOrigins.map(y=>Ee(y,a)).filter(y=>!!y).slice(0,128):[],l=M(i.killSwitch)??{},p=Array.isArray(l.blockedEmbedOrigins)?l.blockedEmbedOrigins.map(y=>Ee(y,a)).filter(y=>!!y).slice(0,128):[],u=M(i.features)??{},h=u.webmcp==="readonly"||u.webmcp==="transport"?u.webmcp:"off",m=M(i.hlsOverrides)??{},S=(y,w)=>typeof y=="boolean"?y:w,E={liveSyncDurationCount:Q(m.liveSyncDurationCount,2,8,n.liveSyncDurationCount),liveMaxLatencyDurationCount:Q(m.liveMaxLatencyDurationCount,4,16,n.liveMaxLatencyDurationCount),maxBufferLength:Q(m.maxBufferLength,10,60,n.maxBufferLength),maxMaxBufferLength:Q(m.maxMaxBufferLength,20,120,n.maxMaxBufferLength),backBufferLength:Q(m.backBufferLength,0,90,n.backBufferLength),capLevelToPlayerSize:S(m.capLevelToPlayerSize,n.capLevelToPlayerSize),abrEwmaDefaultEstimate:Q(m.abrEwmaDefaultEstimate,25e4,15e6,n.abrEwmaDefaultEstimate)},$=i.telemetryEndpoint==null?null:k(i.telemetryEndpoint,{allowLocalDev:a}),x=typeof i.castReceiverAppId=="string"?i.castReceiverAppId.trim().toUpperCase():"",T=/^[A-F0-9]{8}$/.test(x)?x:void 0;return{schemaVersion:1,autoplayPolicy:d,defaultSkinId:o,...T?{castReceiverAppId:T}:{},allowedEmbedOrigins:c,killSwitch:{global:!!l.global,reason:b(l.reason,200)||void 0,disabledChannels:Re(l.disabledChannels,1e3,80),disabledWorks:Re(l.disabledWorks,256,512),blockedEmbedOrigins:p},features:{channelSwitcher:S(u.channelSwitcher,r.channelSwitcher),pip:S(u.pip,r.pip),airplay:S(u.airplay,r.airplay),cast:S(u.cast,r.cast),provenanceDrawer:S(u.provenanceDrawer,r.provenanceDrawer),statsHud:S(u.statsHud,r.statsHud),commandPalette:S(u.commandPalette,r.commandPalette),webmcp:h},hlsOverrides:E,telemetryEndpoint:$}}function Qe(e){if(!e||typeof e!="string")return;let t=e.trim().toLowerCase();return t==="video/quicktime"?"video/mp4":t}function At(e,t="registry"){if(typeof e!="string")return"none";let i=e.trim().toLowerCase();return i==="failed"||i==="invalid"?"failed":i==="verified_cryptographic"?t==="cryptographic-player"?"verified_cryptographic":"self_asserted_unverified":i==="registry_attested"||i==="verified"?t==="registry"||t==="cryptographic-player"?"registry_attested":"self_asserted_unverified":i==="self_asserted"||i==="self_asserted_unverified"||i==="detected"?"self_asserted_unverified":"none"}function Je(e,t={}){let i=t.shareScale===100?100:1e4,a=t.allowLocalDev===!0,s=[];for(let d of e){let o=M(d);if(!o)continue;let c=b(o.name??o.creatorName,120);if(!c)continue;let l=b(o.role,48)||"contributor",p=o.rightsSide==="master"||o.rightsSide==="composition"||o.rightsSide==="performance"||o.rightsSide==="unclassified"?o.rightsSide:void 0,u=0;if(typeof o.shareBps=="number"&&Number.isFinite(o.shareBps)?u=Math.round(o.shareBps):typeof o.shares=="number"&&Number.isFinite(o.shares)?u=Math.round(i===100?o.shares*100:o.shares):typeof o.sharePercent=="number"&&Number.isFinite(o.sharePercent)&&(u=Math.round(o.sharePercent*100)),u<0||u>1e4)return{splitState:"unallocated",splits:[],valid:!1,reason:"split_bps_out_of_range"};let h=k(o.cubiUrl??o.creatorCubiUrl,{allowLocalDev:a})??void 0;s.push({name:c,role:l,...p?{rightsSide:p}:{},shareBps:u,...h?{cubiUrl:h}:{}})}let r=t.splitState??(s.length>0?"complete":"unallocated");if(r!=="complete")return{splitState:r,splits:s,valid:!0};if(s.length===0)return{splitState:"unallocated",splits:[],valid:!1,reason:"empty_complete_splits"};let n=new Map;for(let d of s){let o=d.rightsSide??"default";n.set(o,(n.get(o)??0)+d.shareBps)}for(let[d,o]of n)if(o!==1e4)return{splitState:"unallocated",splits:s,valid:!1,reason:`split_pool_${d}_sum_${o}_expected_10000`};return{splitState:"complete",splits:s,valid:!0}}function Mt(e,t={}){let i=M(e);if(!i)return null;let a=t.allowLocalDev===!0,s=y=>k(y,{allowLocalDev:a})??void 0,r=re(i.kind,["live-channel","vod-wheel","creator-work"],"live-channel"),n=re(i.authStrategy,["public","omarchy-sentinel-session","cookie-session"],"public"),d=re(i.status,["live","vod","offline","coming_soon","preparing"],r==="live-channel"?"live":"vod"),o=b(i.title,200);if(!o)return null;let c=Array.isArray(i.sources)?i.sources:[],l=[];for(let y of c){let w=M(y);if(!w)continue;let D=k(w.url,{allowLocalDev:a});if(!D)continue;let L=re(w.type,["hls","mp4","m4a","opus"],D.includes(".m3u8")?"hls":"mp4");l.push({url:D,type:L,mimeType:Qe(typeof w.mimeType=="string"?w.mimeType:void 0),label:b(w.label,48)||void 0})}let p=M(i.provenance)??{},u=Array.isArray(p.splits)?Je(p.splits,{splitState:p.splitState==="complete"||p.splitState==="unallocated"||p.splitState==="dynamic"?p.splitState:void 0,allowLocalDev:a}):{splitState:r==="live-channel"?"dynamic":"unallocated",splits:[],valid:!0},h=re(p.c2paVerificationState,["verified_cryptographic","registry_attested","self_asserted_unverified","failed","none"],"none"),m=y=>Ye(y)?y:void 0,S=Array.isArray(p.creators)?p.creators.map(y=>{let w=M(y);if(!w)return null;let D=b(w.name,120);return D?{name:D,did:m(w.did),url:s(w.url),role:b(w.role,48)||void 0,itemCount:typeof w.itemCount=="number"?w.itemCount:void 0}:null}).filter(y=>!!y):[],E=M(p.showrunner),$={c2paVerificationState:h,c2paSignerCn:b(p.c2paSignerCn,120)||void 0,c2paClaimGenerator:b(p.c2paClaimGenerator,120)||void 0,contentDid:m(p.contentDid),playlistDid:m(p.playlistDid),broadcasterDid:m(p.broadcasterDid),showrunner:E&&b(E.name,120)?{name:b(E.name,120),did:m(E.did),url:s(E.url),didVerified:!!E.didVerified}:void 0,creators:S,splitState:u.splitState,splits:u.splits},x=M(i.publicMode),T=M(i.epg);return{schemaVersion:1,kind:r,authStrategy:n,status:d,channelNumber:typeof i.channelNumber=="number"?i.channelNumber:void 0,slug:b(i.slug,64)||void 0,title:o,subtitle:b(i.subtitle,200)||void 0,sources:l,posterUrl:O(i.posterUrl,a)?s(i.posterUrl):void 0,artwork:Array.isArray(i.artwork)?i.artwork.map(y=>{let w=M(y);if(!w)return null;let D=O(w.src,a)?s(w.src):void 0;if(!D)return null;let L=b(w.sizes,32)||void 0,U=b(w.type,48)||void 0;return{src:D,...L?{sizes:L}:{},...U?{type:U}:{}}}).filter(y=>y!==null).slice(0,12):void 0,prerollUrl:s(i.prerollUrl),spriteVttUrl:s(i.spriteVttUrl),captions:Array.isArray(i.captions)?i.captions.map(y=>{let w=M(y);if(!w)return null;let D=s(w.src),L=b(w.srclang,16),U=b(w.label,64);return D&&L&&U?{src:D,srclang:L,label:U,default:!!w.default}:null}).filter(y=>y!==null):void 0,peaksUrl:s(i.peaksUrl),telemetryTrackUrl:s(i.telemetryTrackUrl),telemetryFormat:i.telemetryFormat==="ocme-telemetry/v1"||i.telemetryFormat==="ocme-telemetry-v1"||i.telemetryFormat==="gpx"||i.telemetryFormat==="gpmf"?i.telemetryFormat:void 0,publicMode:x?{allowPip:typeof x.allowPip=="boolean"?x.allowPip:!0,disableDownload:!!x.disableDownload,disableStageClickToPlay:!!x.disableStageClickToPlay}:void 0,provenance:$,epg:T?{nowPlaying:T.nowPlaying,upcoming:Array.isArray(T.upcoming)?T.upcoming:[]}:void 0}}var Tt=/^#[0-9a-fA-F]{6}$/;function Le(e){if(typeof e!="string")return null;let t=e.trim();if(Tt.test(t))return t.toLowerCase();if(/^#[0-9a-fA-F]{3}$/.test(t)){let i=t[1],a=t[2],s=t[3];return`#${i}${i}${a}${a}${s}${s}`.toLowerCase()}return null}function Xe(e){let t=e.slice(1);return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}function Dt(e,t,i){let a=s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0");return`#${a(e)}${a(t)}${a(i)}`}function xe(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function Ue(e){let[t,i,a]=Xe(e);return .2126*xe(t)+.7152*xe(i)+.0722*xe(a)}function Fe(e,t){let i=Ue(e),a=Ue(t),s=Math.max(i,a),r=Math.min(i,a);return(s+.05)/(r+.05)}function et(e,t="#090a10",i=4.5){let a=Le(e)??"#818cf8",s=Le(t)??"#090a10";if(Fe(a,s)>=i)return a;let[r,n,d]=Xe(a),o=[244,246,251];for(let c=1;c<=40;c++){let l=c/40,p=Dt(r+(o[0]-r)*l,n+(o[1]-n)*l,d+(o[2]-d)*l);if(Fe(p,s)>=i)return p}return"#818cf8"}function Se(e,t){return typeof e!="string"?"":e.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,t)}function J(e){return e&&typeof e=="object"&&!Array.isArray(e)?e:null}function Pe(e,t,i,a){return typeof e!="number"||!Number.isFinite(e)?a:Math.max(t,Math.min(i,e))}function ne(e,t,i,a){return Math.round(Pe(e,t,i,a))}var _t=["localhost","localhost.localdomain","ip6-localhost","ip6-loopback","metadata.goog","metadata.google.internal","instance-data","169.254.169.254","100.100.100.200","nip.io","sslip.io","localtest.me","xip.io","lvh.me","vcap.me","traefik.me","localh.st","local","internal","localdomain","arpa"],$t=/^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i,tt=/[\u0000-\u001f\u007f\s]/,Bt=/^[a-zA-Z0-9._/-]+$/;function It(e){if(e.includes("[")||e.includes("]")||e.includes(":"))return!0;let t=e.split(".");return!!(t.some(i=>i.length===0)||t.every(i=>$t.test(i))||/^\d+$/.test(e))}function He(e){if(typeof e!="string")return!1;let t=e.trim().replace(/\.+$/,"").toLowerCase();if(!t||t.length>253||tt.test(t)||/[^\x21-\x7e]/.test(t)||t.includes("*")||t.includes("xn--")||It(t))return!1;let i=t.split(".");if(i.length<2)return!1;let a=i[i.length-1]??"";return!(!/^[a-z]{2,}$/.test(a)||_t.some(s=>t===s||t.endsWith(`.${s}`)))}function it(e,t={}){if(typeof e!="string")return null;let i=e.trim();if(!i||i.length>2048||tt.test(i))return null;let a;try{a=new URL(i)}catch{return null}if(t.allowLocalDev===!0&&(a.protocol==="http:"||a.protocol==="https:")&&(a.hostname==="127.0.0.1"||a.hostname==="localhost")){if(a.username!==""||a.password!=="")return null}else{if(a.protocol!=="https:"||a.username!==""||a.password!==""||a.port!==""&&a.port!=="443")return null;let s=/^https:\/\/([^/?#]+)/i.exec(i);if(!s)return null;let r=s[1]??"";if(r.includes("@"))return null;let n=r.replace(/:\d+$/,"").toLowerCase();if(!He(n)||!He(a.hostname)||a.hostname.endsWith(".ocmeregistry.com")&&(a.pathname.startsWith("/service-binding")||a.pathname.startsWith("/internal")))return null}return t.requireOriginOnly?a.hash!==""||a.search!==""||a.pathname!=="/"&&a.pathname!==""?null:a.origin:a.toString()}function Ot(e,t=!1){let i=it(e,{allowLocalDev:t});if(!i)return!1;let a=new URL(i).pathname.toLowerCase();return!(a.endsWith(".svg")||a.endsWith(".svgz"))}function Nt(e){if(typeof e!="string")return!1;let t=e.trim();return!(!t||t.length>256||!Bt.test(t)||t.startsWith("/")||t.startsWith("./")===!1&&t.includes("//")||t.includes("..")||t.includes(":"))}var Rt=new Set(["Inter","Poppins","JetBrains Mono","Space Grotesk","system-ui","ui-monospace"]),Ut={background:"#090a10",foreground:"#f4f6fb",accent:"#818cf8",secondary:"#38bdf8",muted:"#8e96ad",red:"#f43f5e",green:"#10b981",yellow:"#f59e0b",blue:"#6366f1",magenta:"#c084fc",cyan:"#38bdf8",chassis:"#090a10",railBg:"#0b0d14",panelBg:"#0e101a",surfaceHover:"#151826",surfacePressed:"#1c2033",borderPanel:"#1e2235",borderIdle:"#2c324d",inkTitle:"#f3f5f8",inkMeta:"#94a3b8",inkDomain:"#818cf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},fe={light:!1,...Ut};function Ce(e,t){return typeof e=="string"&&Rt.has(e.trim())?e.trim():t}function pe(e,t){return Le(e)??t}function Ft(e){let t=!!e.light,i=pe(e.background,fe.background),a=pe(e.panelBg,fe.panelBg),s=(n,d=4.5)=>t?n:et(n,a,d),r={light:t};for(let[n,d]of Object.entries(fe))n!=="light"&&(r[n]=pe(e[n],n==="chassis"?i:d));return r.panelBg=a,r.accent=s(r.accent,4.5),r.secondary=s(r.secondary,3.5),r.muted=s(r.muted,4.5),r.inkMeta=s(r.inkMeta,4.5),r.inkDomain=s(r.inkDomain,4.5),r.accentBright=pe(e.accentBright,r.accent),r}function at(e,t={}){let i=J(e);if(!i||i.schemaVersion!==2&&i.version!==2)return null;let a=typeof i.id=="string"&&/^[a-z0-9-]{2,48}$/.test(i.id.trim())?i.id.trim():"",s=Se(i.name,80);if(!a||!s)return null;let r=t.enforceSourceKind??(i.sourceKind==="local-package"||i.sourceKind==="remote-https"?i.sourceKind:"remote-https"),n=J(i.core)??{},d=J(n.palette)??{},o=J(n.typography)??{},c=J(n.radii)??{},l=J(n.glass)??{},p;typeof n.logoUrl=="string"&&n.logoUrl.trim()&&(r==="local-package"?Nt(n.logoUrl)&&(p=n.logoUrl.trim()):Ot(n.logoUrl,t.allowLocalDev===!0)&&(p=it(n.logoUrl,{allowLocalDev:t.allowLocalDev===!0})??void 0));let u;return r==="local-package"&&i.extensions&&typeof i.extensions=="object"&&i.extensions.omarchyDesktop&&(u={omarchyDesktop:i.extensions.omarchyDesktop}),{schemaVersion:2,sourceKind:r,id:a,name:s,subtitle:Se(i.subtitle,140)||void 0,author:Se(i.author,80)||void 0,core:{palette:Ft(d),typography:{displayFamily:Ce(o.displayFamily,"Inter"),bodyFamily:Ce(o.bodyFamily,"Inter"),monoFamily:Ce(o.monoFamily,"JetBrains Mono")},radii:{panelPx:ne(c.panelPx,0,28,16),capsulePx:ne(c.capsulePx,0,999,999),buttonPx:ne(c.buttonPx,0,24,12)},glass:{blurPx:ne(l.blurPx,0,32,18),saturatePct:ne(l.saturatePct,100,220,160),panelAlpha:Pe(l.panelAlpha,.55,.98,.78),specularRimAlpha:Pe(l.specularRimAlpha,0,.45,.22)},...p?{logoUrl:p}:{}},...u?{extensions:u}:{}}}function le(e,t,i,a,s={}){return at({schemaVersion:2,sourceKind:"remote-https",id:e,name:t,subtitle:i,core:{palette:{...fe,...a},typography:{displayFamily:s.displayFamily??"Inter",bodyFamily:s.bodyFamily??"Inter",monoFamily:"JetBrains Mono"},radii:{panelPx:s.panelPx??16,capsulePx:s.capsulePx??999,buttonPx:s.buttonPx??12},glass:{blurPx:s.blurPx??18,saturatePct:s.saturatePct??160,panelAlpha:s.panelAlpha??.78,specularRimAlpha:s.specularRimAlpha??.22}}},{enforceSourceKind:"remote-https"})}var oe={"ocme-liquid-glass":le("ocme-liquid-glass","OCME Liquid Glass","Refractive cinema glass \xB7 dark OLED baseline",{accent:"#38bdf8",accentBright:"#7dd3fc",accentDeep:"#0284c7"},{panelPx:18,panelAlpha:.76,specularRimAlpha:.24}),"aimvc-lunar":le("aimvc-lunar","AIMVC Lunar","24/7 Orbital Broadcast \xB7 Omarchy Rocks",{background:"#090a10",panelBg:"#0e101a",accent:"#818cf8",secondary:"#38bdf8",accentBright:"#38bdf8",accentDeep:"#6366f1"},{displayFamily:"Poppins",bodyFamily:"Poppins",panelAlpha:.76}),"ocme-studio":le("ocme-studio","OCME Studio","High-contrast broadcast paper & vermilion ink",{background:"#0a0a0a",chassis:"#0a0a0a",railBg:"#0f0f0f",panelBg:"#121212",surfaceHover:"#1d1d1d",surfacePressed:"#262626",borderPanel:"#2e2e2e",borderIdle:"#3f3f46",accent:"#ff6e48",secondary:"#f9f5ee",inkTitle:"#ffffff",inkMeta:"#d4d4d8",inkDomain:"#ff8a6b",accentBright:"#ff8a6b",accentDeep:"#ff582d"},{displayFamily:"Space Grotesk",panelPx:0,capsulePx:4,buttonPx:0,blurPx:10,saturatePct:120,panelAlpha:.9,specularRimAlpha:.14}),solunaria:le("solunaria","Solunaria Archive","Celestial obsidian & gilded teal",{background:"#080a0e",chassis:"#080a0e",panelBg:"#0f1218",foreground:"#f2ead9",inkTitle:"#f2ead9",accent:"#d4a84b",secondary:"#2fa89c",accentBright:"#2fa89c",accentDeep:"#b88c32"},{displayFamily:"Poppins",bodyFamily:"Poppins",saturatePct:155}),"channel-brand":le("channel-brand","Channel Brand Adaptive","Auto-adapts to channel accentColor with WCAG contrast clamping",{accent:"#e11d48",accentBright:"#fb7185",accentDeep:"#be123c"})};function ze(e,t){if(!t)return e;let i=et(t,e.core.palette.panelBg,4.5);return{...e,core:{...e.core,palette:{...e.core.palette,accent:i,accentBright:i,inkDomain:i}}}}var Ht=new Set(["startup","rebuffer","stall","error","zap","heartbeat"]),zt=new Set(["cinema","hero-ambient","embed","mini-dock","audio-card"]),qt=new Set(["network","media","auth","manifest","ssrf","unknown"]),Vt=/^[a-zA-Z0-9._:-]{1,128}$/,Wt=/^[a-zA-Z0-9._-]{1,32}$/;function he(e,t,i){if(e!==void 0&&!(typeof e!="number"||!Number.isFinite(e)))return Math.max(t,Math.min(i,Math.round(e)))}function Gt(e){if(!e||typeof e!="object"||Array.isArray(e))return null;let t=e,i=new Set(["schemaVersion","event","surfaceMode","targetType","targetId","playerVersion","startupMs","rebufferCount","stalledMs","bitrateKbps","errorCategory"]);for(let a of Object.keys(t))if(!i.has(a))return null;return t.schemaVersion!==1||!Ht.has(t.event)||!zt.has(t.surfaceMode)||t.targetType!=="channel"&&t.targetType!=="work"||typeof t.targetId!="string"||!Vt.test(t.targetId)||typeof t.playerVersion!="string"||!Wt.test(t.playerVersion)||t.errorCategory!==void 0&&!qt.has(t.errorCategory)?null:{schemaVersion:1,event:t.event,surfaceMode:t.surfaceMode,targetType:t.targetType,targetId:t.targetId,playerVersion:t.playerVersion,...t.startupMs!==void 0?{startupMs:he(t.startupMs,0,12e4)}:{},...t.rebufferCount!==void 0?{rebufferCount:he(t.rebufferCount,0,1e3)}:{},...t.stalledMs!==void 0?{stalledMs:he(t.stalledMs,0,6e5)}:{},...t.bitrateKbps!==void 0?{bitrateKbps:he(t.bitrateKbps,0,1e5)}:{},...t.errorCategory!==void 0?{errorCategory:t.errorCategory}:{}}}async function Kt(e,t={}){let i=k(e,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a={Accept:"application/json"};t.etag&&(a["If-None-Match"]=t.etag);let s=await fetch(i,{headers:a,signal:t.signal});if(s.status===304)return null;if(!s.ok)throw new Error(`Bootstrap HTTP ${s.status}`);let r=await s.json(),n=Array.isArray(r.channels)?r.channels:[],d=Et(n.map(l=>Pt(l,{allowLocalDev:t.allowLocalDev})).filter(l=>!!l)),o=r.config?Ze(r.config,{allowLocalDev:t.allowLocalDev}):structuredClone(ve),c={};if(r.tvGuideBySlug&&typeof r.tvGuideBySlug=="object")for(let[l,p]of Object.entries(r.tvGuideBySlug)){if(!p||typeof p!="object")continue;let u=p;c[l]={nowPlaying:u.nowPlaying,upcoming:Array.isArray(u.upcoming)?u.upcoming:[]}}return{channels:d,config:o,tvGuideBySlug:c,etag:s.headers.get("ETag")??void 0}}function qe(e,t){let i=W(e);return{schemaVersion:1,kind:"live-channel",authStrategy:"public",status:e.directoryVisibility==="coming_soon"?"coming_soon":i?"live":"offline",channelNumber:e.channelNumber,slug:e.slug??void 0,title:t?.nowPlaying?.title||e.name,subtitle:e.tagline,sources:i&&e.hlsMasterUrl?[{url:e.hlsMasterUrl,type:"hls",label:"Live HLS"}]:[],posterUrl:e.branding.posterUrl??void 0,provenance:{c2paVerificationState:"none",contentDid:t?.nowPlaying?.contentDid||void 0,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]},epg:t}}async function Ve(e,t={}){let i=k(e.nowPlayingUrl,{allowLocalDev:t.allowLocalDev===!0});if(!i)return null;let a=await fetch(i,{headers:{Accept:"application/json"},signal:t.signal});if(!a.ok)return null;let s=await a.json(),r=s.currentSlot&&typeof s.currentSlot=="object"?s.currentSlot:null,n=s.nextSlot&&typeof s.nextSlot=="object"?s.nextSlot:null,d=s.currentItem&&typeof s.currentItem=="object"?s.currentItem:null,o=s.attribution&&typeof s.attribution=="object"?s.attribution:null,c=(Array.isArray(s.currentProgram)?s.currentProgram:Array.isArray(o?.programItems)?o.programItems:[])[0],l=typeof c?.contentDid=="string"&&c.contentDid||typeof d?.contentDid=="string"&&d.contentDid||typeof d?.mediaDid=="string"&&d.mediaDid||void 0,p={title:typeof c?.title=="string"&&c.title||typeof d?.title=="string"&&d.title||typeof r?.broadcastTitle=="string"&&r.broadcastTitle||e.name,creatorName:typeof c?.creatorName=="string"&&c.creatorName||typeof d?.creatorName=="string"&&d.creatorName||void 0,showName:typeof r?.broadcastTitle=="string"?r.broadcastTitle:void 0,startedAt:typeof r?.startTime=="string"?r.startTime:void 0,endsAt:typeof r?.endTime=="string"?r.endTime:void 0,startTimeMs:typeof r?.startTimeMs=="number"?r.startTimeMs:void 0,endTimeMs:typeof r?.endTimeMs=="number"?r.endTimeMs:void 0,durationSeconds:typeof r?.durationSeconds=="number"?r.durationSeconds:void 0,contentDid:l},u=n?[{title:typeof n.broadcastTitle=="string"&&n.broadcastTitle||"Up Next",startedAt:typeof n.startTime=="string"?n.startTime:void 0}]:[],h;if(o){let m=o.showrunner&&typeof o.showrunner=="object"?o.showrunner:null,S=Array.isArray(o.creators)?o.creators:[],E=Array.isArray(c?.splitContributors)?c.splitContributors:[],$=Je(E,{splitState:E.length>0?"complete":"dynamic",shareScale:100,allowLocalDev:t.allowLocalDev});h={c2paVerificationState:At(c?.c2paStatus,"registry"),contentDid:l,playlistDid:typeof o.playlistDid=="string"?o.playlistDid:void 0,broadcasterDid:e.broadcasterDid||void 0,showrunner:m&&typeof m.name=="string"?{name:m.name,did:typeof m.showrunnerDid=="string"?m.showrunnerDid:void 0,url:k(m.url,{allowLocalDev:t.allowLocalDev})??void 0,didVerified:!!m.showrunnerDid}:void 0,creators:S.map(x=>typeof x.name=="string"?{name:x.name,did:typeof x.creatorDid=="string"?x.creatorDid:void 0,url:k(x.cubiUrl,{allowLocalDev:t.allowLocalDev})??void 0,role:typeof x.role=="string"?x.role:void 0,itemCount:typeof x.itemCount=="number"?x.itemCount:void 0}:null).filter(x=>!!x),splitState:$.splitState,splits:$.splits}}else l&&(h={c2paVerificationState:"none",contentDid:l,broadcasterDid:e.broadcasterDid||void 0,creators:[],splitState:"dynamic",splits:[]});return{nowPlaying:p,upcoming:u,provenance:h,channelMode:typeof s.channelMode=="string"?s.channelMode:void 0,isGoLive:!!s.goLive}}function jt(e,t=Date.now()){return!e||!Number.isFinite(e)?0:Math.max(0,Math.round((t-e)/1e3))}var Yt={en:{play:"Play",pause:"Pause",mute:"Mute",unmute:"Unmute",tapToUnmute:"Tap to Unmute",live:"LIVE",goLive:"Go Live",vod:"VOD",guide:"Guide",provenance:"Provenance",stats:"Stats",pip:"Picture-in-Picture",airplay:"AirPlay",cast:"Cast to TV",playingOnAirplay:"Playing via AirPlay",playingOnCast:"Playing on TV",switchDevice:"Switch Device",expandMini:"Expand player",dismissMini:"Dismiss mini player",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Fullscreen",exitFullscreen:"Exit Fullscreen",fit:"Fit",fill:"Fill",captions:"Captions",commandPalette:"Commands",upNext:"Up Next",tuneNow:"Tune Now",returnToPlaying:"Return to Playing",peekingNotice:"Previewing channel guide \u2014 live playback uninterrupted",splitSheet:"10,000-bps Split Sheet",c2paVerified:"C2PA Verified",registryAttested:"OCME Registry Attested",selfAsserted:"Provenance Claim (Unverified)",c2paFailed:"Provenance Verification Failed",offlineMessage:"Channel is currently off-air",comingSoonMessage:"Channel launching soon on the OCME network",preparingMessage:"Stream is preparing \u2014 checking readiness",retry:"Retry",shortcutsToggle:"Keyboard shortcuts"},es:{play:"Reproducir",pause:"Pausar",mute:"Silenciar",unmute:"Activar sonido",tapToUnmute:"Toca para activar sonido",live:"EN VIVO",goLive:"Ir al vivo",vod:"VOD",guide:"Gu\xEDa",provenance:"Procedencia",stats:"Estad\xEDsticas",pip:"Imagen en imagen",airplay:"AirPlay",cast:"Transmitir a TV",playingOnAirplay:"Reproduciendo por AirPlay",playingOnCast:"Reproduciendo en TV",switchDevice:"Cambiar dispositivo",expandMini:"Expandir reproductor",dismissMini:"Cerrar minirreproductor",seekBack10:"-10s",seekFwd10:"+10s",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fit:"Ajustar",fill:"Llenar",captions:"Subt\xEDtulos",commandPalette:"Comandos",upNext:"A continuaci\xF3n",tuneNow:"Sintonizar ahora",returnToPlaying:"Volver a la reproducci\xF3n",peekingNotice:"Explorando gu\xEDa \u2014 reproducci\xF3n en vivo sin interrupciones",splitSheet:"Reparto de 10,000 bps",c2paVerified:"C2PA Verificado",registryAttested:"Atestado por OCME Registry",selfAsserted:"Declaraci\xF3n sin verificar",c2paFailed:"Fallo de verificaci\xF3n de procedencia",offlineMessage:"El canal est\xE1 fuera del aire",comingSoonMessage:"Canal disponible pr\xF3ximamente en la red OCME",preparingMessage:"Preparando transmisi\xF3n",retry:"Reintentar",shortcutsToggle:"Atajos de teclado"}};function Ae(e){return!!(e&&typeof e=="object"&&e.name==="AbortError")}function Zt(){if(typeof navigator>"u"||typeof document>"u")return!1;let e=navigator.userAgent,t=typeof window<"u"&&!!window.MSStream,i=(/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)&&!t,a=/^((?!chrome|android).)*safari/i.test(e);return!i&&!a?!1:document.createElement("video").canPlayType("application/vnd.apple.mpegurl")!==""}var Qt=class{media;callbacks;hls=null;hlsCtor=null;currentOptions=null;recoveryCount=0;retryTimer=null;watchdogTimer=null;retryAttempt=0;codecRecoveryStep=0;lastCodecRecoveryMs=0;pendingBoundaryRecovery=!1;lastProgressTime=0;lastProgressAt=0;isAirPlaying=!1;loadGeneration=0;hasStartedLoad=!1;userPaused=!1;pausedAtMs=0;suppressNativePause=!1;isTearingDown=!1;disposed=!1;onMediaPlaying=()=>{this.disposed||(this.userPaused=!1,this.pausedAtMs=0,this.retryAttempt=0,this.codecRecoveryStep=0,this.callbacks.onBuffering(!1),this.callbacks.onPlaying(),this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now())};onMediaPause=()=>{this.disposed||this.suppressNativePause||this.isTearingDown||!this.currentOptions||(this.media.ended||(this.userPaused=!0,this.pausedAtMs=Date.now()),this.callbacks.onPaused?.())};onMediaWaiting=()=>{this.disposed||(this.callbacks.onBuffering(!0),!this.userPaused&&this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0))};onMediaTimeUpdate=()=>{this.disposed||(this.callbacks.onTimeUpdate(this.media.currentTime||0,Number.isFinite(this.media.duration)?this.media.duration:0),this.media.currentTime!==this.lastProgressTime&&(this.lastProgressTime=this.media.currentTime,this.lastProgressAt=Date.now()),this.emitStats(),!this.userPaused&&this.pendingBoundaryRecovery&&this.getBufferAhead().ahead<.15&&this.recoverCodecTransition(!0))};onMediaError=()=>{if(this.disposed||this.isTearingDown)return;let e=this.media.error?.code;this.callbacks.onError("ERR_MEDIA",`Media element error (${e??"unknown"})`,!1)};constructor(e,t){this.media=e,this.callbacks=t,this.bindMediaListeners()}bindMediaListeners(){this.media.addEventListener("playing",this.onMediaPlaying),this.media.addEventListener("pause",this.onMediaPause),this.media.addEventListener("waiting",this.onMediaWaiting),this.media.addEventListener("timeupdate",this.onMediaTimeUpdate),this.media.addEventListener("error",this.onMediaError)}isUserPaused(){return this.userPaused}setUserPaused(e){this.userPaused=e,this.pausedAtMs=e?Date.now():0}prepareResume(){let e=this.userPaused||this.pausedAtMs>0;if(this.userPaused=!1,this.pausedAtMs=0,this.hls){let t=!!this.currentOptions?.isLive;if((!this.hasStartedLoad||e&&t)&&(this.hasStartedLoad=!0,this.hls.startLoad(t?-1:0)),e&&t){let i=this.hls.liveSyncPosition;typeof i=="number"&&Number.isFinite(i)&&i>(this.media.currentTime||0)+1.5&&(this.media.currentTime=i)}return}if(e&&this.currentOptions?.isLive&&this.currentOptions.type==="hls"){let t=this.resolveSafeReloadUrl();t&&this.reloadNativeSrc(t)}}reloadNativeSrc(e){this.suppressNativePause=!0;try{this.media.src=e,this.media.load()}finally{this.suppressNativePause=!1}}async load(e){this.teardownPlayback();let t=this.loadGeneration;this.userPaused=!1,this.pausedAtMs=0,this.retryAttempt=0,this.codecRecoveryStep=0,this.lastCodecRecoveryMs=0,this.pendingBoundaryRecovery=!1;let i=k(e.url,{allowLocalDev:e.allowLocalDev===!0});if(!i){this.callbacks.onError("ERR_SSRF_BLOCKED","Blocked unsafe stream URL",!0);return}if(this.currentOptions={...e,url:i},this.media.muted=e.muted,this.media.removeAttribute("disableremoteplayback"),"disableRemotePlayback"in this.media&&(this.media.disableRemotePlayback=!1),this.media.setAttribute("playsinline",""),this.media.setAttribute("webkit-playsinline","true"),this.media.setAttribute("x-webkit-airplay","allow"),e.type!=="hls"){let a=Qe(e.mimeType);a&&this.media.setAttribute("data-ocme-mime",a),this.reloadNativeSrc(i),e.autoplay&&await this.tryAutoplay(t);return}if(Zt()){this.reloadNativeSrc(i),e.autoplay&&await this.tryAutoplay(t);return}try{let a=await import("/v1/assets/hls-1cdeb2c8f7.js");if(this.disposed||t!==this.loadGeneration)return;let s=a.default;if(this.hlsCtor=s,!s.isSupported()){this.reloadNativeSrc(i),e.autoplay&&await this.tryAutoplay(t);return}let r=e.allowLocalDev===!0,n=s.DefaultConfig.loader;class d extends n{load(u,h,m){if(!k(u.url,{allowLocalDev:r})){m.onError({code:403,text:"Blocked unsafe HLS sub-resource URL"},u,null,this.stats);return}let S={...m,onSuccess:(E,$,x,T)=>{let y=E.url||x.url;if(y&&!k(y,{allowLocalDev:r})){m.onError({code:403,text:"Blocked unsafe redirected HLS URL"},x,T,$);return}m.onSuccess(E,$,x,T)}};super.load(u,h,S)}}let o=!!(e.workerPath&&(e.workerPath.startsWith("/")||k(e.workerPath,{allowLocalDev:r}))),c=e.hlsOverrides??{},l=new s({autoStartLoad:!1,enableWorker:o,...o&&e.workerPath?{workerPath:e.workerPath}:{},lowLatencyMode:!1,liveDurationInfinity:e.isLive,liveSyncDurationCount:c.liveSyncDurationCount??3,liveMaxLatencyDurationCount:c.liveMaxLatencyDurationCount??10,maxBufferLength:c.maxBufferLength??30,maxMaxBufferLength:c.maxMaxBufferLength??60,backBufferLength:c.backBufferLength??30,capLevelToPlayerSize:c.capLevelToPlayerSize??!0,abrEwmaDefaultEstimate:c.abrEwmaDefaultEstimate??25e5,startFragPrefetch:!0,maxBufferHole:.5,highBufferWatchdogPeriod:1,nudgeMaxRetry:8,loader:d});this.hls=l,l.attachMedia(this.media),l.loadSource(i),l.on(s.Events.MANIFEST_PARSED,(p,u)=>{if(this.disposed||t!==this.loadGeneration||this.hls!==l)return;let h=u.levels.map((m,S)=>({index:S,height:m.height||1080,bitrate:m.bitrate||0}));this.callbacks.onLevels(h,l.currentLevel),this.userPaused||(this.hasStartedLoad=!0,l.startLoad(e.isLive?-1:0),e.autoplay&&this.tryAutoplay(t))}),l.on(s.Events.LEVEL_SWITCHED,(p,u)=>{if(this.disposed||t!==this.loadGeneration||this.hls!==l)return;let h=l.levels.map((m,S)=>({index:S,height:m.height||1080,bitrate:m.bitrate||0}));this.callbacks.onLevels(h,u.level),this.emitStats()}),l.on(s.Events.FRAG_LOADED,()=>{this.disposed||t!==this.loadGeneration||this.hls!==l||!this.media.paused&&!this.userPaused&&(this.retryAttempt=0,this.codecRecoveryStep=0)}),l.on(s.Events.ERROR,(p,u)=>{if(!(this.disposed||t!==this.loadGeneration||this.hls!==l)){if(u.response?.code===403){this.scheduleManifestRejoin("Segment signature expired (403); refreshing manifest");return}if(u.details==="bufferAppendError"||u.details==="bufferAddCodecError"||u.details==="fragParsingError"){this.pendingBoundaryRecovery=!0;let{ahead:h}=this.getBufferAhead();if(h>.35)return;this.recoverCodecTransition(!0);return}if(u.details==="bufferStalledError"&&this.pendingBoundaryRecovery){this.recoverCodecTransition(!0);return}if(u.fatal){if(u.type===s.ErrorTypes.MEDIA_ERROR){this.recoverCodecTransition();return}if(u.type===s.ErrorTypes.NETWORK_ERROR){this.scheduleManifestRejoin(`Network error (${u.details})`);return}this.callbacks.onError("ERR_HLS_FATAL",`Fatal HLS error: ${u.details}`,!0)}}}),this.startWatchdog()}catch(a){if(this.disposed||t!==this.loadGeneration)return;this.callbacks.onError("ERR_HLS_LOAD",a instanceof Error?a.message:"Failed to initialize HLS engine",!0)}}async tryAutoplay(e=this.loadGeneration){if(!(this.disposed||this.userPaused||e!==this.loadGeneration))try{await this.media.play()}catch(t){if(this.disposed||e!==this.loadGeneration||Ae(t))return;if(t?.name==="NotAllowedError"&&!this.media.muted){this.media.muted=!0,this.callbacks.onAutoplayBlocked();try{if(this.disposed||this.userPaused||e!==this.loadGeneration)return;await this.media.play()}catch(i){if(Ae(i))return}}}}getBufferAhead(){let e=this.media.currentTime||0;try{let t=this.media.buffered;if(!t||t.length===0)return{ahead:0,bufferedEnd:e};for(let a=0;a<t.length;a++)if(e>=t.start(a)-.1&&e<=t.end(a)+.1){let s=t.end(a);return{ahead:Math.max(0,s-e),bufferedEnd:s}}let i=t.end(t.length-1);return{ahead:Math.max(0,i-e),bufferedEnd:i}}catch{return{ahead:0,bufferedEnd:e}}}recoverCodecTransition(e=!1){if(!this.hls||!this.currentOptions||this.disposed||this.userPaused)return;let t=Date.now();if(!(!(e&&this.getBufferAhead().ahead<.25)&&t-this.lastCodecRecoveryMs<2500)){if(this.lastCodecRecoveryMs=t,this.recoveryCount++,this.codecRecoveryStep++,this.callbacks.onRecovering("Recovering stream codec boundary"),e&&this.hlsCtor){this.pendingBoundaryRecovery=!1;let{bufferedEnd:i}=this.getBufferAhead(),a=Math.max(this.media.currentTime||0,i)+.15,s=this.hls,r=this.loadGeneration;s.once(this.hlsCtor.Events.MEDIA_ATTACHED,()=>{queueMicrotask(()=>{this.hls!==s||this.disposed||r!==this.loadGeneration||this.userPaused||(this.media.currentTime=a,this.hasStartedLoad=!0,s.startLoad(a),this.tryAutoplay(r))})}),s.recoverMediaError();return}this.codecRecoveryStep===1?this.hls.recoverMediaError():this.codecRecoveryStep===2?(this.hls.swapAudioCodec(),this.hls.recoverMediaError()):this.codecRecoveryStep<=4?this.scheduleManifestRejoin("Resetting pipeline after codec transition"):this.callbacks.onError("ERR_MEDIA_TRANSITION","Unrecoverable codec transition error",!0)}}setAirPlaying(e){if(this.isAirPlaying=e,e&&!this.userPaused){let t=this.loadGeneration;this.hls&&!this.media.paused&&(this.hasStartedLoad=!0,this.hls.startLoad(this.currentOptions?.isLive?-1:0)),this.media.paused||setTimeout(()=>{!this.disposed&&!this.media.paused&&!this.userPaused&&t===this.loadGeneration&&this.tryAutoplay(t)},300)}}resolveSafeReloadUrl(){if(!this.currentOptions)return null;let e=this.currentOptions.allowLocalDev===!0,t=k(this.currentOptions.url,{allowLocalDev:e});if(!t)return null;if(!this.hls&&this.currentOptions.isLive)try{let i=new URL(t);return i.searchParams.set("_live",String(Date.now())),k(i.toString(),{allowLocalDev:e})}catch{return null}return t}scheduleManifestRejoin(e){if(this.disposed||!this.currentOptions||this.userPaused||this.retryTimer)return;if(this.retryAttempt>=6){this.callbacks.onError("ERR_STREAM_UNAVAILABLE",e,!0);return}let t=this.isAirPlaying?2e3:1e3,i=Math.max(t,Math.min(16e3,1e3*Math.pow(2,this.retryAttempt)));this.retryAttempt++,this.recoveryCount++,this.callbacks.onRecovering(e);let a=this.loadGeneration;this.retryTimer=setTimeout(()=>{if(this.retryTimer=null,this.disposed||!this.currentOptions||a!==this.loadGeneration||this.userPaused)return;let s=this.resolveSafeReloadUrl();s&&(this.hls?(this.hls.loadSource(s),this.hasStartedLoad=!0,this.hls.startLoad(this.currentOptions.isLive?-1:0)):(this.reloadNativeSrc(s),this.userPaused||this.tryAutoplay(a)))},i)}startWatchdog(){this.hls&&(this.watchdogTimer&&clearInterval(this.watchdogTimer),this.lastProgressAt=Date.now(),this.watchdogTimer=setInterval(()=>{!this.currentOptions?.isLive||this.media.paused||this.userPaused||Date.now()-this.lastProgressAt>8e3&&this.hls&&(this.lastProgressAt=Date.now(),this.hasStartedLoad=!0,this.hls.startLoad(-1))},2e3))}jumpToLiveEdge(){this.hls&&typeof this.hls.liveSyncPosition=="number"&&(this.media.currentTime=this.hls.liveSyncPosition,this.hasStartedLoad=!0,this.hls.startLoad(-1))}setQualityLevel(e){this.hls&&(this.hls.currentLevel=e)}handleOnline(){if(this.disposed||!this.currentOptions||(this.retryAttempt=0,this.userPaused))return;let e=this.loadGeneration,t=this.resolveSafeReloadUrl();t&&(this.hls?(this.hls.loadSource(t),this.hasStartedLoad=!0,this.hls.startLoad(this.currentOptions.isLive?-1:0),this.media.paused&&!this.userPaused&&this.tryAutoplay(e)):(this.reloadNativeSrc(t),this.userPaused||this.tryAutoplay(e)))}handleVisibilityChange(e){!this.hls||!this.currentOptions?.isLive||this.userPaused||e&&!this.media.paused&&(this.hasStartedLoad=!0,this.hls.startLoad(-1))}emitStats(){let e=0;try{let r=this.media.buffered;for(let n=0;n<r.length;n++)if(this.media.currentTime>=r.start(n)&&this.media.currentTime<=r.end(n)){e=Math.max(0,Math.round((r.end(n)-this.media.currentTime)*10)/10);break}}catch{}let t=null;if(this.hls?.playingDate instanceof Date)t=this.hls.playingDate.getTime();else if(typeof this.media.getStartDate=="function"){let r=this.media.getStartDate();r instanceof Date&&!Number.isNaN(r.getTime())&&(t=r.getTime()+this.media.currentTime*1e3)}let i=this.hls&&this.hls.currentLevel>=0?this.hls.levels[this.hls.currentLevel]:void 0,a=this.media,s=a.videoWidth&&a.videoHeight?`${a.videoWidth}x${a.videoHeight}`:i?`${i.width}x${i.height}`:void 0;this.callbacks.onStatsUpdate({codec:i?`${i.videoCodec||"avc1"} / ${i.audioCodec||"mp4a"}`:void 0,resolution:s,bitrateKbps:i?Math.round(i.bitrate/1e3):void 0,bufferSec:e,playingDateMs:t,recoveryCount:this.recoveryCount})}teardownPlayback(){this.loadGeneration++,this.hasStartedLoad=!1,this.currentOptions=null,this.pendingBoundaryRecovery=!1,this.isTearingDown=!0,this.suppressNativePause=!0;try{this.retryTimer&&(clearTimeout(this.retryTimer),this.retryTimer=null),this.watchdogTimer&&(clearInterval(this.watchdogTimer),this.watchdogTimer=null),this.hls&&(this.hls.destroy(),this.hls=null),this.media.removeAttribute("src"),this.media.load()}finally{this.isTearingDown=!1,this.suppressNativePause=!1}}dispose(){this.disposed=!0,this.media.removeEventListener("playing",this.onMediaPlaying),this.media.removeEventListener("pause",this.onMediaPause),this.media.removeEventListener("waiting",this.onMediaWaiting),this.media.removeEventListener("timeupdate",this.onMediaTimeUpdate),this.media.removeEventListener("error",this.onMediaError),this.teardownPlayback()}},Jt=["96x96","128x128","192x192","256x256","384x384","512x512"];function Xt(e){let t=e.split(/[?#]/)[0]?.toLowerCase()??"";if(t.endsWith(".webp"))return"image/webp";if(t.endsWith(".png"))return"image/png";if(t.endsWith(".jpg")||t.endsWith(".jpeg"))return"image/jpeg";if(t.endsWith(".avif"))return"image/avif"}function ei(e,t){if(t&&t.length>0)return t.slice(0,12);if(!e)return[];let i=Xt(e);return Jt.map(a=>({src:e,sizes:a,...i?{type:i}:{}}))}var ti=class{active=null;participants=new Map;lastPosSyncMs=0;register(e){this.participants.set(e.id,e)}unregister(e){this.participants.delete(e),this.active?.id===e&&(this.active=null,this.clearMediaSession())}claimActive(e){let t=this.participants.get(e);t&&(this.active&&this.active.id!==e&&this.active.pauseFromCoordinator(),this.active=t,this.syncMediaSession(t,!0))}updateMetadata(e){this.active?.id===e&&this.syncMediaSession(this.active,!0)}updatePosition(e,t=!1){if(this.active?.id!==e)return;let i=Date.now();!t&&i-this.lastPosSyncMs<2e3||(this.lastPosSyncMs=i,this.syncPositionState(this.active.getMediaSessionPayload()))}syncPositionState(e){let t=typeof navigator<"u"?navigator:void 0;if(!t||!("mediaSession"in t))return;let i=t.mediaSession;try{if(i.playbackState=e.isPlaying?"playing":"paused",!i.setPositionState)return;if(e.isLive){i.setPositionState();return}let a=e.durationSec??0,s=e.currentTimeSec??0;Number.isFinite(a)&&a>0&&Number.isFinite(s)&&s>=0&&i.setPositionState({duration:a,playbackRate:e.playbackRate&&e.playbackRate>0?e.playbackRate:1,position:Math.min(s,a)})}catch{}}syncMediaSession(e,t){let i=typeof navigator<"u"?navigator:void 0;if(!i||!("mediaSession"in i))return;let a=i.mediaSession,s=e.getMediaSessionPayload();typeof MediaMetadata<"u"&&(a.metadata=new MediaMetadata({title:s.title,artist:s.artist,album:s.album??"OCME Broadcast Network",artwork:ei(s.artworkUrl,s.artwork)}));try{a.setActionHandler("play",s.onPlay),a.setActionHandler("pause",s.onPause),a.setActionHandler("stop",s.onStop??s.onPause),a.setActionHandler("previoustrack",s.onPrev??null),a.setActionHandler("nexttrack",s.onNext??null),a.setActionHandler("seekto",!s.isLive&&s.onSeekTo?r=>{typeof r.seekTime=="number"&&Number.isFinite(r.seekTime)&&s.onSeekTo(r.seekTime)}:null),a.setActionHandler("seekbackward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(-(r.seekOffset&&r.seekOffset>0?r.seekOffset:10)):null),a.setActionHandler("seekforward",!s.isLive&&s.onSeekBy?r=>s.onSeekBy(r.seekOffset&&r.seekOffset>0?r.seekOffset:10):null)}catch{}t&&(this.lastPosSyncMs=Date.now(),this.syncPositionState(s))}clearMediaSession(){let e=typeof navigator<"u"?navigator:void 0;if(!e||!("mediaSession"in e))return;let t=e.mediaSession;try{t.metadata=null,t.playbackState="none";for(let i of["play","pause","stop","previoustrack","nexttrack","seekto","seekbackward","seekforward"])try{t.setActionHandler(i,null)}catch{}}catch{}}},ii=class{sentinel=null;requesting=!1;async sync(e){if(!e){await this.release();return}if(this.sentinel||this.requesting)return;let t=typeof navigator<"u"?navigator:void 0;if(t?.wakeLock&&!(typeof document<"u"&&document.visibilityState!=="visible")){this.requesting=!0;try{this.sentinel=await t.wakeLock.request("screen")}catch{}finally{this.requesting=!1}}}async release(){let e=this.sentinel;if(this.sentinel=null,e)try{await e.release()}catch{}}},_=new ti,ai=class{media=null;callbacks;allowLocalDev;receiverAppId;watchId=null;cafInitialized=!1;remoteSupportedAvail=!1;cafDeviceAvail=!1;disposed=!1;cafPlayer=null;cafCtrl=null;snapshot={airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none"};airplayAvailHandler=e=>{let t=e.availability==="available";this.update({airplayAvailable:t})};airplayWirelessHandler=()=>{let e=!!this.media?.webkitCurrentPlaybackTargetIsWireless;this.callbacks.onAirPlayWirelessChange(e),this.update({castState:e?"connected":this.snapshot.airplayAvailable||this.snapshot.remoteAvailable?"available":"unavailable",remoteTargetKind:e?"airplay":"none",remoteDeviceName:e?"AirPlay":void 0})};remoteConnectingHandler=()=>{this.update({castState:"connecting",remoteTargetKind:"remote-playback"})};remoteConnectHandler=()=>{this.update({castState:"connected",remoteTargetKind:"remote-playback",remoteDeviceName:"TV"})};remoteDisconnectHandler=()=>{this.update({castState:this.snapshot.remoteAvailable?"available":"unavailable",remoteTargetKind:"none",remoteDeviceName:void 0})};constructor(e,t={}){this.callbacks=e,this.allowLocalDev=!!t.allowLocalDev,this.receiverAppId=t.castReceiverAppId}setReceiverAppId(e){this.receiverAppId=e}getSnapshot(){return this.snapshot}bindMedia(e){if(this.cleanupMedia(),this.disposed)return;let t=e;this.media=t,t.removeAttribute("disableremoteplayback"),"disableRemotePlayback"in t&&(t.disableRemotePlayback=!1),t.setAttribute("x-webkit-airplay","allow");let i=typeof window<"u"&&("WebKitPlaybackTargetAvailabilityEvent"in window||typeof t.webkitShowPlaybackTargetPicker=="function");if(i&&(t.addEventListener("webkitplaybacktargetavailabilitychanged",this.airplayAvailHandler),t.addEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.airplayWirelessHandler),typeof t.webkitShowPlaybackTargetPicker=="function"&&this.update({airplayAvailable:!0})),!i&&t.remote){t.remote.addEventListener("connecting",this.remoteConnectingHandler),t.remote.addEventListener("connect",this.remoteConnectHandler),t.remote.addEventListener("disconnect",this.remoteDisconnectHandler);try{t.remote.watchAvailability(a=>{this.disposed||(this.remoteSupportedAvail=!!a,this.syncRemoteAvail())}).then(a=>{if(this.disposed){t.remote?.cancelWatchAvailability(a).catch(()=>{});return}this.watchId=a}).catch(()=>{})}catch{}}this.initPassiveCaf()}syncRemoteAvail(){let e=this.remoteSupportedAvail||this.cafDeviceAvail,t=this.snapshot.castState==="connected"||this.snapshot.castState==="connecting";this.update({remoteAvailable:e,castState:t?this.snapshot.castState:e?"available":"unavailable"})}initPassiveCaf(){if(this.cafInitialized||typeof window>"u")return;let e=window,t=()=>{if(this.disposed||this.cafInitialized)return;let a=e.cast?.framework,s=e.chrome?.cast;if(!(!a?.CastContext||!s?.media)){this.cafInitialized=!0;try{let r=a.CastContext.getInstance();r.setOptions({receiverApplicationId:this.receiverAppId||s.media.DEFAULT_MEDIA_RECEIVER_APP_ID||"CC1AD845",autoJoinPolicy:s.AutoJoinPolicy?.ORIGIN_SCOPED||"origin_scoped"});let n=p=>{let u=p||r.getCastState();if(u==="CONNECTED"){let h=r.getCurrentSession()?.getCastDevice?.()?.friendlyName;this.cafDeviceAvail=!0,this.update({remoteAvailable:!0,castState:"connected",remoteTargetKind:"chromecast",remoteDeviceName:h||"Chromecast"})}else u==="CONNECTING"?(this.cafDeviceAvail=!0,this.update({remoteAvailable:!0,castState:"connecting",remoteTargetKind:"chromecast"})):u==="NOT_CONNECTED"?(this.cafDeviceAvail=!0,this.update({remoteAvailable:!0,castState:"available",remoteTargetKind:"none",remoteDeviceName:void 0})):(this.cafDeviceAvail=!1,this.snapshot.remoteTargetKind==="chromecast"&&this.update({remoteTargetKind:"none",remoteDeviceName:void 0}),this.syncRemoteAvail())};n();let d=a.CastContextEventType?.CAST_STATE_CHANGED||"caststatechanged";r.addEventListener(d,p=>n(p?.castState));let o=new a.RemotePlayer,c=new a.RemotePlayerController(o);this.cafPlayer=o,this.cafCtrl=c;let l=a.RemotePlayerEventType;l&&(c.addEventListener(l.IS_CONNECTED_CHANGED,()=>{this.callbacks.onCafRemoteControl?.({connected:o.isConnected,isPaused:o.isPaused,currentTimeSec:o.currentTime,deviceName:this.snapshot.remoteDeviceName})}),c.addEventListener(l.IS_PAUSED_CHANGED,()=>{o.isConnected&&this.callbacks.onCafRemoteControl?.({connected:!0,isPaused:o.isPaused})}),c.addEventListener(l.CURRENT_TIME_CHANGED,()=>{o.isConnected&&this.callbacks.onCafRemoteControl?.({connected:!0,currentTimeSec:o.currentTime})}))}catch{}}};if(e.cast?.framework?.CastContext&&e.chrome?.cast?.media){t();return}let i=e.__onGCastApiAvailable;e.__onGCastApiAvailable=a=>{try{i?.(a)}finally{a&&t()}}}promptAirPlay(){try{this.media?.webkitShowPlaybackTargetPicker?.()}catch{}}async promptRemotePlayback(e){let t=typeof window<"u"?window:void 0,i=t?.cast?.framework,a=t?.chrome?.cast;if(this.cafInitialized&&i?.CastContext&&a?.media&&this.cafDeviceAvail)try{let s=i.CastContext.getInstance();await s.requestSession();let r=s.getCurrentSession();if(r&&e){let n=k(e.url,{allowLocalDev:this.allowLocalDev});if(n){let d=e.type==="hls"?"application/x-mpegurl":e.type==="mp4"?"video/mp4":e.type==="m4a"?"audio/mp4":"audio/ogg",o=new a.media.MediaInfo(n,d);o.streamType=e.isLive?a.media.StreamType?.LIVE||"LIVE":a.media.StreamType?.BUFFERED||"BUFFERED";let c=new a.media.GenericMediaMetadata;c.title=e.title,c.subtitle=e.subtitle||"OCME Broadcast Network";let l=e.artworkUrl?k(e.artworkUrl,{allowLocalDev:this.allowLocalDev}):null;l&&a.Image&&(c.images=[new a.Image(l)]),o.metadata=c;let p=new a.media.LoadRequest(o);p.autoplay=!0,p.currentTime=e.isLive?0:Math.max(0,e.currentTimeSec),await r.loadMedia(p),this.media?.pause()}}return}catch{}if(this.media?.remote)try{await this.media.remote.prompt()}catch{}}isCafConnected(){return!!this.cafPlayer?.isConnected}toggleCafPlayPause(){this.cafPlayer?.isConnected&&this.cafCtrl?.playOrPause()}seekCaf(e){this.cafPlayer?.isConnected&&this.cafCtrl&&(this.cafPlayer.currentTime=e,this.cafCtrl.seek())}update(e){let t={...this.snapshot,...e};t.airplayAvailable===this.snapshot.airplayAvailable&&t.remoteAvailable===this.snapshot.remoteAvailable&&t.castState===this.snapshot.castState&&t.remoteTargetKind===this.snapshot.remoteTargetKind&&t.remoteDeviceName===this.snapshot.remoteDeviceName||(this.snapshot=t,this.callbacks.onStateChange(t))}cleanupMedia(){let e=this.media;e&&(e.removeEventListener("webkitplaybacktargetavailabilitychanged",this.airplayAvailHandler),e.removeEventListener("webkitcurrentplaybacktargetiswirelesschanged",this.airplayWirelessHandler),e.remote&&(e.remote.removeEventListener("connecting",this.remoteConnectingHandler),e.remote.removeEventListener("connect",this.remoteConnectHandler),e.remote.removeEventListener("disconnect",this.remoteDisconnectHandler),this.watchId!==null&&e.remote.cancelWatchAvailability(this.watchId).catch(()=>{})),this.watchId=null,this.media=null)}dispose(){this.disposed=!0,this.cleanupMedia()}},si=class{endpoint;allowLocalDev;lastEventAt=new Map;constructor(e,t=!1){this.allowLocalDev=t,this.endpoint=e?k(e,{allowLocalDev:t}):null}setEndpoint(e){this.endpoint=e?k(e,{allowLocalDev:this.allowLocalDev}):null}report(e){if(!this.endpoint||typeof fetch!="function")return;let t=Date.now(),i=`${e.event}:${e.targetId}`,a=this.lastEventAt.get(i)??0;if(e.event==="stall"&&t-a<6e4||e.event==="heartbeat"&&t-a<3e4)return;this.lastEventAt.set(i,t);let s=Gt({schemaVersion:1,...e});if(!s)return;let r=JSON.stringify(s);r.length>4096||fetch(this.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:r,keepalive:!0}).catch(()=>{})}},ri=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;function X(e,t=160){return typeof e!="string"?"":e.replace(ri,"").trim().slice(0,t)}var ni=class{registeredNames=[];sync(e,t){if(this.unregisterAll(),e==="off"||typeof window>"u"||window.top!==window)return;let i=navigator.modelContext;if(!i||typeof i.registerTool!="function")return;let a=s=>{i.registerTool(s),this.registeredNames.push(s.name)};a({name:"ocme_player_get_playback_state",description:"Read current playback transport state of the active OCME player.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{isPlaying:s.isPlaying,currentTimeSec:s.currentTimeSec,durationSec:s.durationSec,muted:s.muted,captionsEnabled:s.captionsEnabled,isLive:s.isLive}}}),a({name:"ocme_player_get_now_playing",description:"Read sanitized untrusted metadata for the active OCME stream or work.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",title:X(s.title,160),channelSlug:X(s.channelSlug,64),c2paVerificationState:s.c2paVerificationState}}}),a({name:"ocme_player_get_attribution",description:"Read public non-PII creator credits and 10,000-bps split sheet allocations.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1,destructiveHint:!1},execute:()=>{let s=t.getStateSnapshot();return{trust:"untrusted_external_media_metadata",creators:s.creators.slice(0,16).map(r=>({name:X(r.name,80),role:X(r.role,40)})),splits:s.splits.slice(0,24).map(r=>({name:X(r.name,80),role:X(r.role,40),shareBps:r.shareBps}))}}}),e==="transport"&&a({name:"ocme_player_control",description:"Control playback transport (play, pause, seek, mute, captions).",inputSchema:{type:"object",properties:{action:{type:"string",enum:["play","pause","seek","setMuted","setCaptions"]},value:{type:["number","boolean"]}},required:["action"]},annotations:{readOnlyHint:!1,openWorldHint:!1,destructiveHint:!1},execute:({action:s,value:r})=>(s==="play"?t.play():s==="pause"?t.pause():s==="seek"&&typeof r=="number"?t.seek(r):s==="setMuted"&&typeof r=="boolean"?t.setMuted(r):s==="setCaptions"&&typeof r=="boolean"&&t.setCaptions(r),{ok:!0})})}unregisterAll(){if(typeof navigator>"u"){this.registeredNames=[];return}let e=navigator.modelContext;if(e&&typeof e.unregisterTool=="function")for(let t of this.registeredNames)try{e.unregisterTool(t)}catch{}this.registeredNames=[]}},li=/^z?[1-9A-HJ-NP-Za-km-z]{44,48}$/,We=/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;function Ge(e){if(!e||/[\u0000-\u0020\u007f\s]/.test(e))return null;let t=e.split(":");if(t.length<5||t[0]!=="did"||t[1]!=="webvh")return null;let i,a,s;if(t.length>=6&&li.test(t[2]??"")&&(t[3]?.includes(".")??!1)&&We.test((t[3]??"").toLowerCase()))i=t[3].toLowerCase(),a=(t[4]??"").toLowerCase(),s=t.slice(5);else if((t[2]?.includes(".")??!1)&&We.test((t[2]??"").toLowerCase()))i=t[2].toLowerCase(),a=(t[3]??"").toLowerCase(),s=t.slice(4);else return null;if(a==="split-sheet"&&(a="splitsheet"),!a||s.length===0||s.some(n=>n.length===0))return null;let r=a==="showrunner"&&s.length===3&&s[1].toLowerCase()==="site";return s.length!==1&&!r?null:(r&&(s=[s[0],"site",s[2]]),{envBucket:i==="prod.ocmeregistry.com"||i==="did.ocmeregistry.com"?"prod":i==="dev.ocmeregistry.com"?"dev":i==="local-did.ocmeregistry.com"?"local":`host:${i}`,kind:a,canonicalId:s.join(":")})}function oi(e,t){let i=e.trim();if(!i||!t||t.length===0)return!1;let a=Ge(i);for(let s of t){let r=typeof s=="string"?s.trim():"";if(r){if(r===i)return!0;if(a){let n=Ge(r);if(n&&n.kind===a.kind&&n.envBucket===a.envBucket&&n.canonicalId===a.canonicalId)return!0}}}return!1}var be="0.3.2",di=class{instanceId=`ocme_${Math.random().toString(36).slice(2,12)}`;media=null;engine=null;listeners=new Set;telemetry;webmcp=new ni;wakeLock=new ii;remoteMgr;preferredSlug;allowLocalDev;workerPath;zapTimer=null;nowPlayingTimer=null;telemetryHeartbeatTimer=null;loadStartedAtMs=0;hasReportedStartup=!1;bufferingStartedAtMs=0;rebufferCount=0;manifestGen=0;userPaused=!1;directStreamInput=null;directPrevChannel;directNextChannel;tvGuideBySlug={};onlineHandler=()=>this.engine?.handleOnline();onEnterPip=()=>{this.patch({isInPip:!0})};onLeavePip=()=>{this.patch({isInPip:!1})};visHandler=()=>{if(typeof document<"u"){let e=document.visibilityState==="visible";this.engine?.handleVisibilityChange(e),!e&&this.state.mode==="hero-ambient"&&this.state.muted&&this.state.isPlaying&&this.media?.pause(),this.syncWakeLock()}};state;constructor(e={}){this.allowLocalDev=!!e.allowLocalDev,this.workerPath=e.workerPath,this.telemetry=new si(null,this.allowLocalDev);let t=oe[e.skinId??"ocme-liquid-glass"]??oe["ocme-liquid-glass"];this.remoteMgr=new ai({onStateChange:a=>{this.patch({airplayAvailable:a.airplayAvailable,remoteAvailable:a.remoteAvailable,castState:a.castState,remoteTargetKind:a.remoteTargetKind,remoteDeviceName:a.remoteDeviceName})},onAirPlayWirelessChange:a=>{this.engine?.setAirPlaying(a)},onCafRemoteControl:a=>{a.connected&&(this.patch({...typeof a.isPaused=="boolean"?{isPlaying:!a.isPaused}:{},...typeof a.currentTimeSec=="number"?{currentTimeSec:a.currentTimeSec}:{}}),_.updatePosition(this.instanceId,!0))}},{allowLocalDev:this.allowLocalDev});let i=e.mode??"cinema";this.state={ready:!1,mode:i,collapsed:i==="mini-dock"?e.collapsed??!0:!1,locale:e.locale??"en",isPlaying:!1,isBuffering:!1,autoplayBlocked:!1,muted:i==="hero-ambient"||i==="mini-dock",volume:1,currentTimeSec:0,durationSec:0,isLive:!0,seekable:!1,liveLagSec:0,aspectMode:i==="hero-ambient"?"cover":"contain",captionsEnabled:!1,shortcutsEnabled:!0,airplayAvailable:!1,remoteAvailable:!1,castState:"unavailable",remoteTargetKind:"none",isFullscreen:!1,pipSupported:!1,isInPip:!1,levels:[],currentLevel:-1,channels:[],activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:null,config:structuredClone(ve),skin:t,stats:{bufferSec:0,playingDateMs:null,recoveryCount:0},error:null,zapBanner:null}}getState(){return this.state}isUserPaused(){return this.engine?this.engine.isUserPaused():this.userPaused}getLabels(){return Yt[this.state.locale]}subscribe(e){return this.listeners.add(e),e(this.state),()=>this.listeners.delete(e)}patch(e){this.state={...this.state,...e};for(let t of this.listeners)t(this.state)}detectPipSupported(e){if(typeof document>"u"||typeof window>"u"||!(typeof HTMLVideoElement<"u"?e instanceof HTMLVideoElement:e.tagName?.toUpperCase()==="VIDEO"))return!1;let t=e;if(t.disablePictureInPicture)return!1;let i=!!(window.top===window&&window.documentPictureInPicture?.requestWindow),a=!!(document.pictureInPictureEnabled&&typeof t.requestPictureInPicture=="function"),s=!!(typeof t.webkitSupportsPresentationMode=="function"&&t.webkitSupportsPresentationMode("picture-in-picture"));return i||a||s}attachMedia(e){this.media&&this.media!==e&&(this.media.removeEventListener("enterpictureinpicture",this.onEnterPip),this.media.removeEventListener("leavepictureinpicture",this.onLeavePip)),this.media=e,this.engine?.dispose(),this.engine=new Qt(e,{onPlaying:()=>{if(this.userPaused=!1,this.patch({isPlaying:!0,isBuffering:!1,error:null}),this.syncWakeLock(),e.muted||_.claimActive(this.instanceId),_.updateMetadata(this.instanceId),this.bufferingStartedAtMs>0&&this.hasReportedStartup){let a=Math.max(0,Date.now()-this.bufferingStartedAtMs);this.bufferingStartedAtMs=0,a>=8e3&&this.reportQoE("stall",{stalledMs:a,rebufferCount:this.rebufferCount})}if(!this.hasReportedStartup){this.hasReportedStartup=!0;let a=this.loadStartedAtMs>0?Math.max(0,Date.now()-this.loadStartedAtMs):void 0;this.reportQoE("startup",{startupMs:a})}this.startTelemetryHeartbeat()},onPaused:()=>{this.userPaused=this.engine?.isUserPaused()??!0,this.patch({isPlaying:!1,isBuffering:!1}),this.stopTelemetryHeartbeat(),this.syncWakeLock(),_.updateMetadata(this.instanceId)},onBuffering:a=>{if(this.patch({isBuffering:a}),a&&this.hasReportedStartup&&this.bufferingStartedAtMs===0)this.bufferingStartedAtMs=Date.now(),this.rebufferCount+=1,this.reportQoE("rebuffer",{rebufferCount:this.rebufferCount});else if(!a&&this.bufferingStartedAtMs>0&&this.hasReportedStartup){let s=Math.max(0,Date.now()-this.bufferingStartedAtMs);this.bufferingStartedAtMs=0,s>=8e3&&this.reportQoE("stall",{stalledMs:s,rebufferCount:this.rebufferCount})}},onTimeUpdate:(a,s)=>{this.patch({currentTimeSec:a,durationSec:s}),_.updatePosition(this.instanceId)},onLevels:(a,s)=>this.patch({levels:a,currentLevel:s}),onAutoplayBlocked:()=>this.patch({muted:!0,autoplayBlocked:!0}),onRecovering:()=>this.patch({isBuffering:!0}),onError:(a,s,r)=>{this.patch({error:{code:a,message:s,fatal:r},isBuffering:!1}),this.syncWakeLock(),this.state.manifest&&this.telemetry.report({event:"error",surfaceMode:this.state.mode,targetType:this.state.manifest.kind==="live-channel"?"channel":"work",targetId:this.state.manifest.slug||this.state.manifest.provenance.contentDid||"unknown",playerVersion:be,errorCategory:a.includes("SSRF")?"ssrf":a.includes("AUTH")?"auth":"media"})},onStatsUpdate:a=>{let s=jt(a.playingDateMs);this.patch({stats:a,liveLagSec:s})}}),e.addEventListener("enterpictureinpicture",this.onEnterPip),e.addEventListener("leavepictureinpicture",this.onLeavePip);let t=this.detectPipSupported(e),i=typeof document<"u"&&document.pictureInPictureElement===e;this.remoteMgr.bindMedia(e),_.register({id:this.instanceId,pauseFromCoordinator:()=>this.pause(),getMediaSessionPayload:()=>({title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",artist:this.state.manifest?.epg?.nowPlaying?.creatorName||this.state.activeChannel?.name||this.directStreamInput?.channelName||"OCME Network",album:this.directStreamInput?this.directStreamInput.channelCode?`${this.directStreamInput.channelCode} \xB7 ${this.directStreamInput.channelName}`:this.directStreamInput.channelName:this.state.activeChannel?.name||"OCME Broadcast Network",artworkUrl:this.state.manifest?.posterUrl,artwork:this.state.manifest?.artwork,isLive:this.state.isLive,isPlaying:this.state.isPlaying,currentTimeSec:this.state.currentTimeSec,durationSec:this.state.durationSec,playbackRate:this.media?.playbackRate||1,onPlay:()=>this.play(),onPause:()=>this.pause(),onStop:()=>{this.pause(),!this.state.isLive&&this.state.seekable&&this.seek(0)},onPrev:this.directPrevChannel??(this.state.channels.length>1?()=>void this.prevChannel():void 0),onNext:this.directNextChannel??(this.state.channels.length>1?()=>void this.nextChannel():void 0),onSeekTo:a=>this.seek(Math.max(0,a)),onSeekBy:a=>this.seek(Math.max(0,this.state.currentTimeSec+a))})}),typeof window<"u"&&(window.addEventListener("online",this.onlineHandler),document.addEventListener("visibilitychange",this.visHandler)),this.patch({ready:!0,pipSupported:t,isInPip:i}),this.directStreamInput?this.loadDirectStream(this.directStreamInput):this.state.manifest&&this.loadManifest(this.state.manifest)}setMode(e){this.patch({mode:e,...e!=="mini-dock"?{collapsed:!1}:{},aspectMode:e==="hero-ambient"?"cover":"contain"}),this.syncWakeLock()}setCollapsed(e){if(this.state.collapsed!==e&&(this.patch({collapsed:e}),!e))if(this.state.channels.length>0&&!this.state.manifest){let t=this.state.channels.find(W)??this.state.channels[0],i=this.preferredSlug||t.slug||t.channelNumber;this.tuneChannel(i)}else this.state.manifest&&!this.state.isPlaying&&this.play()}setFullscreenState(e){this.state.isFullscreen!==e&&this.patch({isFullscreen:e})}setPipState(e){this.state.isInPip!==e&&this.patch({isInPip:e})}async togglePictureInPicture(){if(typeof document>"u"||!this.media||this.state.manifest?.publicMode?.allowPip===!1)return!1;let e=this.media;try{if(document.pictureInPictureElement)return await document.exitPictureInPicture(),this.patch({isInPip:!1}),!1;if(typeof e.requestPictureInPicture=="function"&&document.pictureInPictureEnabled!==!1)return await e.requestPictureInPicture(),this.patch({isInPip:!0}),!0;if(typeof e.webkitSupportsPresentationMode=="function"&&typeof e.webkitSetPresentationMode=="function"&&e.webkitSupportsPresentationMode("picture-in-picture")){let t=e.webkitPresentationMode!=="picture-in-picture";return e.webkitSetPresentationMode(t?"picture-in-picture":"inline"),this.patch({isInPip:t}),t}}catch{}return this.state.isInPip}promptAirPlay(){this.remoteMgr.promptAirPlay()}async promptRemotePlayback(){let e=this.state.manifest?.sources[0];await this.remoteMgr.promptRemotePlayback(e?{url:e.url,type:e.type,title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",subtitle:this.state.manifest?.epg?.nowPlaying?.creatorName||this.state.activeChannel?.name||this.state.manifest?.subtitle,artworkUrl:this.state.manifest?.posterUrl,isLive:this.state.isLive,currentTimeSec:this.state.currentTimeSec}:void 0)}syncWakeLock(){let e=(typeof document>"u"||document.visibilityState==="visible")&&this.state.isPlaying&&!this.state.muted&&this.state.mode!=="audio-card"&&this.state.mode!=="hero-ambient";this.wakeLock.sync(e)}setLocale(e){this.patch({locale:e})}setConfig(e){let t=Ze(e,{allowLocalDev:this.allowLocalDev});this.telemetry.setEndpoint(t.telemetryEndpoint),this.remoteMgr.setReceiverAppId(t.castReceiverAppId),this.patch({config:t}),this.syncWebMcp(t.features.webmcp)}setSkin(e){let t=null;typeof e=="string"?t=oe[e]??oe["ocme-liquid-glass"]:t=at(e,{allowLocalDev:this.allowLocalDev,enforceSourceKind:"remote-https"}),t&&(t.id==="channel-brand"&&this.state.activeChannel?.branding.accentColor&&(t=ze(t,this.state.activeChannel.branding.accentColor)),this.patch({skin:t}))}setChannels(e){this.patch({channels:e})}async loadBootstrap(e,t){let i=this.manifestGen;t&&(this.preferredSlug=t);let a=await Kt(e,{allowLocalDev:this.allowLocalDev});if(!a)return this.state.channels;if(this.setConfig(a.config),this.setChannels(a.channels),this.tvGuideBySlug=a.tvGuideBySlug,this.state.mode==="mini-dock"&&this.state.collapsed){let s=(t?a.channels.find(r=>r.slug===t||String(r.channelNumber)===t):void 0)??a.channels.find(W)??a.channels[0]??null;return s&&this.patch({activeChannel:s}),a.channels}if(i===this.manifestGen){if(t)await this.tuneChannel(t);else if(!this.state.activeChannel&&a.channels.length>0){let s=a.channels.find(W)??a.channels[0];await this.tuneChannel(s.slug??s.channelNumber)}}return a.channels}teardownAndStop(e={}){this.engine?.teardownPlayback(),this.patch({isPlaying:!1,isBuffering:!1,...e}),this.syncWakeLock(),_.updateMetadata(this.instanceId)}async tuneChannel(e){this.directStreamInput=null,this.directPrevChannel=void 0,this.directNextChannel=void 0,this.userPaused=!1;let t=this.state.channels.find(d=>typeof e=="number"?d.channelNumber===e:d.slug!==null&&d.slug===e||String(d.channelNumber)===e);if(!t){this.patch({error:{code:"ERR_CHANNEL_NOT_FOUND",message:`Channel ${e} not found`,fatal:!0}});return}if(this.state.config.killSwitch.global||t.slug!==null&&this.state.config.killSwitch.disabledChannels?.includes(t.slug)){this.teardownAndStop({activeChannel:t,error:{code:"ERR_CHANNEL_DISABLED",message:this.state.config.killSwitch.reason||"Channel temporarily unavailable",fatal:!0}});return}let i=t.slug?this.tvGuideBySlug[t.slug]:void 0,a=qe(t,i),s=this.state.skin.id==="channel-brand"?ze(oe["channel-brand"],t.branding.accentColor):this.state.skin;this.showZapBanner({displayNumber:t.displayNumber,title:t.name,subtitle:i?.nowPlaying?.title||t.tagline,isLive:W(t)});let r=!!(this.state.activeChannel&&this.state.activeChannel.id!==t.id);this.loadStartedAtMs=Date.now(),this.hasReportedStartup=!1,this.bufferingStartedAtMs=0,this.rebufferCount=0,r&&this.telemetry.report({event:"zap",surfaceMode:this.state.mode,targetType:"channel",targetId:t.slug||String(t.channelNumber)||"unknown",playerVersion:be}),this.patch({activeChannel:t,collapsed:!1,peekingChannel:null,peekingManifest:null,skin:s,error:null});let n=++this.manifestGen;await this.loadManifest(a,{fromChannel:t,preAllocatedGen:n}),n===this.manifestGen&&this.state.activeChannel?.id===t.id&&(this.refreshActiveNowPlaying(t,n),this.startNowPlayingPolling(t,n))}async loadDirectStream(e){this.manifestGen++,this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null),this.userPaused=!1,this.directStreamInput={...e},this.directPrevChannel=e.onPrevChannel,this.directNextChannel=e.onNextChannel;let t=k(e.hlsUrl,{allowLocalDev:this.allowLocalDev});if(!t){this.teardownAndStop({activeChannel:null,error:{code:"ERR_SSRF_BLOCKED",message:"Blocked unsafe stream URL",fatal:!0}});return}let i=e.isLive??!0,a=e.posterUrl&&O(e.posterUrl,this.allowLocalDev)?k(e.posterUrl,{allowLocalDev:this.allowLocalDev})??void 0:void 0,s=e.artworkUrl&&O(e.artworkUrl,this.allowLocalDev)?k(e.artworkUrl,{allowLocalDev:this.allowLocalDev})??void 0:a,r=e.artwork?.map(c=>{let l=O(c.src,this.allowLocalDev)?k(c.src,{allowLocalDev:this.allowLocalDev}):null;return l?{src:l,...c.sizes?{sizes:c.sizes}:{},...c.type?{type:c.type}:{}}:null}).filter(c=>c!==null).slice(0,12),n={schemaVersion:1,kind:i?"live-channel":"vod-wheel",authStrategy:"public",status:i?"live":"vod",slug:e.channelId,title:e.programTitle||e.channelName,subtitle:e.channelCode||e.channelName,sources:[{url:t,type:"hls",label:i?"Live HLS":"HLS"}],posterUrl:s??a,artwork:r&&r.length>0?r:void 0,provenance:{c2paVerificationState:"none",creators:[],splitState:"dynamic",splits:[]},epg:{nowPlaying:{title:e.programTitle||e.channelName,creatorName:e.creatorName||e.channelName},upcoming:[]}},d=e.autoplay??this.state.config.autoplayPolicy!=="user-gesture",o=e.muted??(this.state.muted||this.state.config.autoplayPolicy==="muted-autoplay"||this.state.mode==="hero-ambient");this.patch({activeChannel:null,peekingChannel:null,peekingManifest:null,manifest:n,isLive:i,seekable:!i,muted:o,error:null,levels:[]}),_.updateMetadata(this.instanceId),this.engine&&await this.engine.load({url:t,type:"hls",isLive:i,autoplay:d,muted:o,workerPath:this.workerPath,allowLocalDev:this.allowLocalDev,hlsOverrides:this.state.config.hlsOverrides})}updateMetadata(e){e.onPrevChannel!==void 0&&(this.directPrevChannel=e.onPrevChannel),e.onNextChannel!==void 0&&(this.directNextChannel=e.onNextChannel),this.directStreamInput&&(this.directStreamInput={...this.directStreamInput,...e.channelName!==void 0?{channelName:e.channelName}:{},...e.channelCode!==void 0?{channelCode:e.channelCode}:{},...e.programTitle!==void 0?{programTitle:e.programTitle}:{},...e.creatorName!==void 0?{creatorName:e.creatorName}:{},...e.posterUrl!==void 0?{posterUrl:e.posterUrl}:{},...e.artworkUrl!==void 0?{artworkUrl:e.artworkUrl}:{},...e.artwork!==void 0?{artwork:e.artwork}:{},...e.isLive!==void 0?{isLive:e.isLive}:{}});let t=this.state.manifest;if(t){let i=e.posterUrl&&O(e.posterUrl,this.allowLocalDev)?k(e.posterUrl,{allowLocalDev:this.allowLocalDev})??void 0:void 0,a=e.artworkUrl&&O(e.artworkUrl,this.allowLocalDev)?k(e.artworkUrl,{allowLocalDev:this.allowLocalDev})??void 0:void 0,s=e.artwork?.map(d=>{let o=O(d.src,this.allowLocalDev)?k(d.src,{allowLocalDev:this.allowLocalDev}):null;return o?{src:o,...d.sizes?{sizes:d.sizes}:{},...d.type?{type:d.type}:{}}:null}).filter(d=>d!==null).slice(0,12),r=e.programTitle??t.epg?.nowPlaying?.title??t.title,n=e.creatorName!==void 0?e.creatorName:t.epg?.nowPlaying?.creatorName;this.patch({...e.isLive!==void 0?{isLive:e.isLive,seekable:!e.isLive}:{},manifest:{...t,...e.programTitle!==void 0?{title:e.programTitle}:{},...e.channelCode!==void 0?{subtitle:e.channelCode}:{},...a||i?{posterUrl:a??i}:{},...s?{artwork:s}:{},epg:{nowPlaying:{...t.epg?.nowPlaying??{title:r},...e.programTitle!==void 0?{title:e.programTitle}:{},...n!==void 0?{creatorName:n}:{}},upcoming:t.epg?.upcoming??[]}}})}_.updateMetadata(this.instanceId)}async loadManifest(e,t){t?.preAllocatedGen===void 0&&this.manifestGen++,this.userPaused=!1,t?.fromChannel||(this.directStreamInput=null,this.directPrevChannel=void 0,this.directNextChannel=void 0),!t?.fromChannel&&this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);let i=Mt(e,{allowLocalDev:this.allowLocalDev});if(!i){this.teardownAndStop({...t?.fromChannel?{}:{activeChannel:null},error:{code:"ERR_INVALID_MANIFEST",message:"Invalid playback manifest",fatal:!0}});return}if(i.provenance.contentDid&&oi(i.provenance.contentDid,this.state.config.killSwitch.disabledWorks)){this.teardownAndStop({...t?.fromChannel?{}:{activeChannel:null},manifest:i,error:{code:"ERR_WORK_DISABLED",message:this.state.config.killSwitch.reason||"Work unavailable",fatal:!0}});return}if(i.authStrategy==="omarchy-sentinel-session"){this.teardownAndStop({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:i.kind==="live-channel",seekable:!1,error:{code:"ERR_NATIVE_AUTH_REQUIRED",message:"Stream requires native Omarchy / TV Sentinel session authentication",fatal:!0}});return}let a=i.sources[0],s=i.kind==="live-channel",r=!s&&i.status==="vod",n=this.state.config.autoplayPolicy!=="user-gesture",d=this.state.muted||this.state.config.autoplayPolicy==="muted-autoplay"||this.state.mode==="hero-ambient";if(this.patch({...t?.fromChannel?{}:{activeChannel:null},manifest:i,isLive:s,seekable:r,muted:d,error:null,levels:[]}),i.status==="coming_soon"||i.status==="offline"||i.status==="preparing"||!a){this.teardownAndStop();return}this.engine&&await this.engine.load({url:a.url,type:a.type,mimeType:a.mimeType,isLive:s,autoplay:n,muted:d,workerPath:this.workerPath,allowLocalDev:this.allowLocalDev,hlsOverrides:this.state.config.hlsOverrides})}async peekChannel(e){if(!e){this.patch({peekingChannel:null,peekingManifest:null});return}let t=this.state.channels.find(s=>s.slug!==null&&s.slug===e);if(!t)return;let i=qe(t,t.slug?this.tvGuideBySlug[t.slug]:void 0);this.patch({peekingChannel:t,peekingManifest:i});let a=await Ve(t,{allowLocalDev:this.allowLocalDev}).catch(()=>null);a&&this.state.peekingChannel?.slug===e&&this.patch({peekingManifest:{...i,provenance:a.provenance??i.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}})}async refreshActiveNowPlaying(e,t){let i=t??this.manifestGen,a=await Ve(e,{allowLocalDev:this.allowLocalDev}).catch(()=>null);!a||i!==this.manifestGen||this.state.activeChannel?.id!==e.id||!this.state.manifest||(this.patch({manifest:{...this.state.manifest,provenance:a.provenance??this.state.manifest.provenance,epg:{nowPlaying:a.nowPlaying,upcoming:a.upcoming}}}),_.updateMetadata(this.instanceId))}startNowPlayingPolling(e,t){this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=setInterval(()=>{if(t!==this.manifestGen||this.state.activeChannel?.id!==e.id){this.nowPlayingTimer&&(clearInterval(this.nowPlayingTimer),this.nowPlayingTimer=null);return}typeof document<"u"&&document.visibilityState==="hidden"||this.refreshActiveNowPlaying(e,t)},15e3)}showZapBanner(e){this.zapTimer&&clearTimeout(this.zapTimer),this.patch({zapBanner:e}),this.zapTimer=setTimeout(()=>{this.patch({zapBanner:null})},2200)}async retry(){this.userPaused=!1,this.engine?.setUserPaused(!1),this.patch({error:null}),this.directStreamInput?await this.loadDirectStream(this.directStreamInput):this.state.activeChannel?await this.tuneChannel(this.state.activeChannel.slug??this.state.activeChannel.channelNumber):this.state.manifest&&await this.loadManifest(this.state.manifest)}play(){if(this.userPaused=!1,this.remoteMgr.isCafConnected()){this.state.isPlaying||this.remoteMgr.toggleCafPlayPause();return}this.media&&(this.engine?.prepareResume(),this.media.muted||_.claimActive(this.instanceId),this.media.play().catch(e=>{Ae(e)||e?.name==="NotAllowedError"&&(this.media&&(this.media.muted=!0),this.patch({autoplayBlocked:!0,muted:!0}))}),this.syncWakeLock())}pause(){if(this.userPaused=!0,this.engine?.setUserPaused(!0),this.remoteMgr.isCafConnected()){this.state.isPlaying&&this.remoteMgr.toggleCafPlayPause(),this.patch({isPlaying:!1}),_.updateMetadata(this.instanceId);return}this.media?.pause(),this.patch({isPlaying:!1}),this.syncWakeLock(),_.updateMetadata(this.instanceId)}togglePlay(){if(this.remoteMgr.isCafConnected()){this.remoteMgr.toggleCafPlayPause();return}this.media?.paused?this.play():this.pause()}setMuted(e){this.media&&(this.media.muted=e),this.patch({muted:e,autoplayBlocked:e?this.state.autoplayBlocked:!1}),this.syncWakeLock(),!e&&this.state.isPlaying&&_.claimActive(this.instanceId)}toggleMute(){this.setMuted(!this.state.muted)}setVolume(e){let t=Math.max(0,Math.min(1,e));this.media&&(this.media.volume=t,t>0&&this.media.muted&&(this.media.muted=!1)),this.patch({volume:t,muted:t===0,autoplayBlocked:!1}),this.syncWakeLock()}seek(e){if(!this.state.seekable)return;let t=Math.max(0,Math.min(this.state.durationSec||e,e));if(this.remoteMgr.isCafConnected()){this.remoteMgr.seekCaf(t);return}this.media&&(this.media.currentTime=t,this.patch({currentTimeSec:t}),_.updatePosition(this.instanceId,!0))}seekBy(e){this.state.seekable&&this.seek(this.state.currentTimeSec+e)}jumpToLiveEdge(){this.engine?.jumpToLiveEdge()}setQualityLevel(e){this.engine?.setQualityLevel(e),this.patch({currentLevel:e})}toggleAspectMode(){this.patch({aspectMode:this.state.aspectMode==="contain"?"cover":"contain"})}setCaptions(e){if(this.media)for(let t=0;t<this.media.textTracks.length;t++){let i=this.media.textTracks[t];i&&(i.kind==="captions"||i.kind==="subtitles")&&(i.mode=e?"showing":"disabled")}this.patch({captionsEnabled:e})}setShortcutsEnabled(e){this.patch({shortcutsEnabled:e})}async nextChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(i=>i.id===this.state.activeChannel?.id),t=this.state.channels[(e+1)%this.state.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}async prevChannel(){if(this.state.channels.length===0)return;let e=this.state.channels.findIndex(i=>i.id===this.state.activeChannel?.id),t=this.state.channels[(e-1+this.state.channels.length)%this.state.channels.length];await this.tuneChannel(t.slug??t.channelNumber)}syncWebMcp(e){this.webmcp.sync(e,{getStateSnapshot:()=>({isPlaying:this.state.isPlaying,currentTimeSec:this.state.currentTimeSec,durationSec:this.state.durationSec,muted:this.state.muted,captionsEnabled:this.state.captionsEnabled,isLive:this.state.isLive,title:this.state.manifest?.epg?.nowPlaying?.title||this.state.manifest?.title||"OCME Broadcast",channelSlug:this.state.activeChannel?.slug??void 0,c2paVerificationState:this.state.manifest?.provenance.c2paVerificationState??"none",creators:this.state.manifest?.provenance.creators??[],splits:this.state.manifest?.provenance.splits??[]}),play:()=>this.play(),pause:()=>this.pause(),seek:t=>this.seek(t),setMuted:t=>this.setMuted(t),setCaptions:t=>this.setCaptions(t)})}reportQoE(e,t={}){let i=this.state.manifest;if(!i)return;let a=this.state.stats.bitrateKbps,s=typeof a=="number"&&Number.isFinite(a)&&a>0?Math.round(a):void 0;this.telemetry.report({event:e,surfaceMode:this.state.mode,targetType:i.kind==="live-channel"?"channel":"work",targetId:i.slug||i.provenance.contentDid||"unknown",playerVersion:be,...t.startupMs!==void 0?{startupMs:Math.round(t.startupMs)}:{},...t.rebufferCount!==void 0?{rebufferCount:t.rebufferCount}:{},...t.stalledMs!==void 0?{stalledMs:Math.round(t.stalledMs)}:{},...s!==void 0?{bitrateKbps:s}:{}})}startTelemetryHeartbeat(){this.telemetryHeartbeatTimer||(this.telemetryHeartbeatTimer=setInterval(()=>{this.state.isPlaying&&!this.state.isBuffering&&this.reportQoE("heartbeat")},3e4))}stopTelemetryHeartbeat(){this.telemetryHeartbeatTimer&&(clearInterval(this.telemetryHeartbeatTimer),this.telemetryHeartbeatTimer=null)}dispose(){this.zapTimer&&clearTimeout(this.zapTimer),this.nowPlayingTimer&&clearInterval(this.nowPlayingTimer),this.stopTelemetryHeartbeat(),this.media&&(this.media.removeEventListener("enterpictureinpicture",this.onEnterPip),this.media.removeEventListener("leavepictureinpicture",this.onLeavePip)),typeof window<"u"&&(window.removeEventListener("online",this.onlineHandler),document.removeEventListener("visibilitychange",this.visHandler)),this.wakeLock.release(),this.remoteMgr.dispose(),this.webmcp.unregisterAll(),_.unregister(this.instanceId),this.engine?.dispose(),this.listeners.clear()}};function ci(e){if(!e||typeof Element>"u")return!1;let t=e,i=t.tagName?.toUpperCase();return!!(i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||t.isContentEditable)}function ui(e,t,i){if(!t.enabled||e.metaKey||e.altKey)return!1;if(e.key==="Escape")return i.escape(),!0;if(ci(e.target))return!1;if(e.ctrlKey&&e.key.toLowerCase()==="k")return t.isCinemaMode?(e.preventDefault(),i.togglePalette(),!0):!1;if(e.ctrlKey)return!1;let a=e.key.toLowerCase();return a===" "||a==="k"?(e.preventDefault(),i.togglePlay(),!0):a==="m"?(e.preventDefault(),i.toggleMute(),!0):a==="f"?(e.preventDefault(),i.toggleFullscreen(),!0):a==="c"?(e.preventDefault(),i.toggleCaptions(),!0):a==="i"?(e.preventDefault(),i.toggleStats(),!0):a==="g"?(e.preventDefault(),i.toggleGuide(),!0):e.key==="ArrowLeft"?(e.preventDefault(),i.seekBy(-10),!0):e.key==="ArrowRight"?(e.preventDefault(),i.seekBy(10),!0):e.key==="ArrowUp"?(e.preventDefault(),i.adjustVolume(.1),!0):e.key==="ArrowDown"?(e.preventDefault(),i.adjustVolume(-.1),!0):e.key==="PageUp"?(e.preventDefault(),i.nextChannel(),!0):e.key==="PageDown"?(e.preventDefault(),i.prevChannel(),!0):/^[1-9]$/.test(a)?(e.preventDefault(),i.dialChannel(Number(a)),!0):!1}function Ke(e){let t=e.trim().split(":");if(t.length===2){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0");return i*60+a}if(t.length===3){let i=parseFloat(t[0]??"0"),a=parseFloat(t[1]??"0"),s=parseFloat(t[2]??"0");return i*3600+a*60+s}return 0}function pi(e,t){let i=[],a=e.replace(/\r/g,"").split(`
`),s=0;for(;s<a.length;){let r=(a[s]??"").trim();if(r.includes("-->")){let[n,d]=r.split("-->"),o=Ke(n??""),c=Ke(d??""),l=(a[s+1]??"").trim(),[p,u]=l.split("#xywh=");if(p&&u){let h=u.split(",").map(m=>parseInt(m,10));if(h.length===4&&h.every(m=>Number.isFinite(m)&&m>=0)){let m=p;try{m=new URL(p,t).toString()}catch{}i.push({startSec:o,endSec:c,imageUrl:m,x:h[0],y:h[1],w:h[2],h:h[3]})}}s+=2;continue}s++}return i}function hi(e,t){for(let i of e)if(t>=i.startSec&&t<i.endSec)return i;return e[e.length-1]??null}function mi(e,t,i,a=8){let s=Math.max(0,Math.min(1,e))*t,r=i/2,n=a,d=Math.max(a,t-i-a);return Math.max(n,Math.min(d,s-r))}var A='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',v={play:`<svg ${A}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,pause:`<svg ${A}><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>`,volume:`<svg ${A}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,muted:`<svg ${A}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,pip:`<svg ${A}><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,fullscreen:`<svg ${A}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,exitFullscreen:`<svg ${A}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`,airplay:`<svg ${A}><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 15 17 21 7 21 12 15" fill="currentColor" stroke="none"/></svg>`,cast:`<svg ${A}><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a8 8 0 0 1 8 8"/><path d="M2 16a4 4 0 0 1 4 4"/><circle cx="2.5" cy="19.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,expand:`<svg ${A}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,guide:`<svg ${A}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,shield:`<svg ${A}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,stats:`<svg ${A}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,captions:`<svg ${A}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h2M13 11h4"/></svg>`,fit:`<svg ${A}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M17 9v6"/></svg>`,close:`<svg ${A}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,command:`<svg ${A}><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,prev:`<svg ${A}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,next:`<svg ${A}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`};function gi(e){let t=e.core.palette,i=e.core.typography,a=e.core.radii,s=e.core.glass,r={Inter:"'Inter', system-ui, -apple-system, sans-serif",Poppins:"'Poppins', system-ui, -apple-system, sans-serif","Space Grotesk":"'Space Grotesk', system-ui, -apple-system, sans-serif","JetBrains Mono":"'JetBrains Mono', ui-monospace, SFMono-Regular, monospace","system-ui":"system-ui, -apple-system, sans-serif","ui-monospace":"ui-monospace, SFMono-Regular, monospace"};return`:host {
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
}`}var fi=`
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
`,bi=globalThis.HTMLElement??class{},me=null;function vi(){return typeof CSSStyleSheet>"u"?null:(me||(me=new CSSStyleSheet,me.replaceSync(fi)),me)}function f(e){return(typeof e=="string"?e:String(e??"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function V(e){if(!Number.isFinite(e)||e<0)return"0:00";let t=Math.floor(e),i=Math.floor(t/60),a=t%60;return`${i}:${String(a).padStart(2,"0")}`}function ge(e){return e==="badge-only"||e==="none"?e:"pill"}var yi=class extends bi{static get observedAttributes(){return["mode","ambient-controls","collapsed","dismissable","dismissed","skin","channel","bootstrap-url","locale","webmcp","worker-path","allow-local-dev","shortcuts","poster"]}controller=null;mediaAttached=!1;unsubscribe=null;themeSheet=null;lastSkinKey="";hudVisible=!0;hudHideTimer=null;zapFadeTimer=null;tapTimer=null;seekRippleTimer=null;lastTapAt=0;lastTapZone=null;seekBurstSec=0;pointerOverControls=!1;selectOpen=!1;isScrubbing=!1;lastPointerType="mouse";drawerOpen=!1;drawerTab="guide";drawerDragStartY=null;drawerDragY=0;drawerDragStartAt=0;statsOpen=!1;paletteOpen=!1;paletteQuery="";miniDismissable=!1;miniDismissed=!1;sentinelHidden=!1;ambientControlsMode="pill";miniDismissBtn;miniRestoreBtn;lastFocusedBeforeModal=null;sprites=[];loadedSpriteUrl="";loadedCaptionsKey="";lastRenderedStateKey="";lastRenderedTimeKey="";lastPlayKey="";lastMuteKey="";lastUnmuteKey="";lastZapKey="";lastSlateKey="";lastCastKey="";lastDrawerKey="";fsHandler=()=>{this.syncFullscreenState()};stageEl;mediaFrameEl;videoEl;zapCanvas;posterImg;castStageEl;seekRippleLeftEl;seekRippleRightEl;tapUnmuteBtn;playBtn;muteBtn;volSlider;scrubWrap;scrubFill;spriteTip;timeReadout;chNumEl;liveBadgeEl;headerTitleEl;nowTitleEl;nowSubEl;zapOsdEl;statsHudEl;drawerEl;drawerHandleEl;drawerBodyEl;paletteEl;paletteInputEl;paletteListEl;statusSlateEl;miniBarEl;miniProgressFill;audioUiEl;audioArtImg;audioScrubWrap;audioScrubFill;qualitySelectEl;captionsBtn;fitBtn;airplayBtn;castBtn;pipBtn;fsBtn;guideBtn;provBtn;statsBtn;goLiveBtn;sentinelObserver=null;connectedCallback(){if(!this.shadowRoot){let e=this.attachShadow({mode:"open"});this.initShadowDom(e)}this.ensureController()}disconnectedCallback(){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.tapTimer&&clearTimeout(this.tapTimer),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),typeof document<"u"&&(document.removeEventListener("fullscreenchange",this.fsHandler),document.removeEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl?.removeEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl?.removeEventListener("webkitendfullscreen",this.fsHandler),this.sentinelObserver?.disconnect(),this.unsubscribe?.(),this.controller?.dispose(),this.controller=null,this.mediaAttached=!1}attributeChangedCallback(e,t,i){if(e==="ambient-controls"){this.ambientControlsMode=ge(i),this.syncAmbientControlsClass();return}if(this.controller)if(e==="mode"&&i)this.controller.setMode(i),this.syncMiniDismissUi();else if(e==="collapsed")this.controller.setCollapsed(i!==null&&i!=="false"&&i!=="0");else if(e==="dismissable")this.miniDismissable=i!==null&&i!=="false"&&i!=="0",this.syncMiniDismissUi();else if(e==="dismissed"){let a=i!==null&&i!=="false"&&i!=="0";this.setMiniDismissedState(a,!1)}else e==="skin"&&i?this.controller.setSkin(i):e==="locale"&&(i==="en"||i==="es")?this.controller.setLocale(i):e==="channel"&&i?this.controller.tuneChannel(i):e==="shortcuts"?this.controller.setShortcutsEnabled(i!=="off"&&i!=="false"):e==="webmcp"&&(i==="off"||i==="readonly"||i==="transport")?this.controller.syncWebMcp(i):e==="bootstrap-url"&&i&&this.controller.loadBootstrap(i,this.getAttribute("channel")??void 0)}set manifest(e){this.ensureController(),this.controller.loadManifest(e)}set config(e){this.ensureController(),this.controller.setConfig(e)}set channels(e){this.ensureController(),this.controller.setChannels(Array.isArray(e)?e:[])}set skin(e){this.ensureController(),this.controller.setSkin(e)}set mode(e){this.ensureController(),this.controller.setMode(e)}get ambientControls(){return this.ambientControlsMode}set ambientControls(e){let t=ge(e);this.ambientControlsMode=t,this.getAttribute("ambient-controls")!==t&&this.setAttribute("ambient-controls",t),this.syncAmbientControlsClass()}set collapsed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.ensureController(),this.controller.setCollapsed(t);let i=t?"true":"false";this.getAttribute("collapsed")!==i&&this.setAttribute("collapsed",i)}get collapsed(){return this.controller?.getState().collapsed??!1}set dismissable(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.miniDismissable=t;let i=t?"true":"false";this.getAttribute("dismissable")!==i&&this.setAttribute("dismissable",i),this.syncMiniDismissUi()}get dismissable(){return this.miniDismissable}set dismissed(e){let t=typeof e=="string"?e!=="false"&&e!=="0"&&e!=="":!!e;this.setMiniDismissedState(t,!1)}get dismissed(){return this.miniDismissed}get playerController(){return this.controller}play(){this.ensureController(),this.controller.play()}pause(){this.ensureController(),this.controller.pause()}seek(e){this.ensureController(),this.controller.seek(e)}setMuted(e){this.ensureController(),this.controller.setMuted(e)}setVolume(e){this.ensureController(),this.controller.setVolume(e)}setCaptions(e){this.ensureController(),this.controller.setCaptions(e)}tuneChannel(e){return this.ensureController(),this.controller.tuneChannel(e)}getPlaybackState(){return this.controller?this.controller.getState():null}observeHeroSentinel(e){if(this.sentinelObserver?.disconnect(),typeof IntersectionObserver>"u"||typeof document>"u")return;let t=document.querySelector(e);t&&(this.sentinelObserver=new IntersectionObserver(i=>{let a=i.some(s=>s.isIntersecting);this.sentinelHidden=a,this.syncMiniDismissUi()}),this.sentinelObserver.observe(t))}syncAmbientControlsClass(){if(!this.stageEl)return;let e=this.ambientControlsMode;this.stageEl.classList.toggle("ambient-controls-pill",e==="pill"),this.stageEl.classList.toggle("ambient-controls-badge-only",e==="badge-only"),this.stageEl.classList.toggle("ambient-controls-none",e==="none")}syncMiniDismissUi(){let e=(this.controller?.getState().mode??(this.getAttribute("mode")||"cinema"))==="mini-dock",t=e&&(this.sentinelHidden||this.miniDismissed);this.stageEl?.classList.toggle("mini-hidden",t),this.miniRestoreBtn&&(this.miniRestoreBtn.hidden=!(e&&this.miniDismissable&&this.miniDismissed&&!this.sentinelHidden))}setMiniDismissedState(e,t){let i=e!==this.miniDismissed;this.miniDismissed=e;let a=e?"true":"false";this.getAttribute("dismissed")!==a&&this.setAttribute("dismissed",a),e&&this.controller?.pause(),this.syncMiniDismissUi(),t&&i&&this.dispatchEvent(new CustomEvent(e?"ocme-dismiss":"ocme-restore",{bubbles:!0,composed:!0}))}ensureController(){if(!this.controller){let e=this.getAttribute("mode")||"cinema",t=this.getAttribute("collapsed"),i=e==="mini-dock"?t!=="false":t==="true",a=this.getAttribute("locale")||"en",s=this.getAttribute("skin")||"ocme-liquid-glass",r=this.getAttribute("dismissable");this.miniDismissable=r!==null&&r!=="false"&&r!=="0";let n=this.getAttribute("dismissed");this.miniDismissed=n!==null&&n!=="false"&&n!=="0",this.ambientControlsMode=ge(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass();let d=this.getAttribute("worker-path")||void 0,o=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false";this.controller=new di({mode:e,collapsed:i,locale:a,skinId:s,workerPath:d,allowLocalDev:o}),this.getAttribute("shortcuts")==="off"&&this.controller.setShortcutsEnabled(!1),this.unsubscribe=this.controller.subscribe(c=>this.renderState(c))}if(this.videoEl&&!this.mediaAttached){this.mediaAttached=!0,this.controller.attachMedia(this.videoEl),typeof document<"u"&&(document.addEventListener("fullscreenchange",this.fsHandler),document.addEventListener("webkitfullscreenchange",this.fsHandler)),this.videoEl.addEventListener("webkitbeginfullscreen",this.fsHandler),this.videoEl.addEventListener("webkitendfullscreen",this.fsHandler);let e=this.getAttribute("bootstrap-url");e&&this.controller.loadBootstrap(e,this.getAttribute("channel")??void 0);let t=this.getAttribute("webmcp");t&&this.controller.syncWebMcp(t),this.dispatchEvent(new CustomEvent("ocme-ready",{detail:{version:be},bubbles:!0,composed:!0}))}}initShadowDom(e){let t=vi();this.themeSheet=typeof CSSStyleSheet<"u"?new CSSStyleSheet:null,t&&this.themeSheet&&"adoptedStyleSheets"in e&&(e.adoptedStyleSheets=[t,this.themeSheet]),e.innerHTML=`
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
    `,this.stageEl=e.querySelector(".stage"),this.mediaFrameEl=e.querySelector(".media-frame"),this.videoEl=e.querySelector("video.media"),this.zapCanvas=e.querySelector("canvas.zap-canvas"),this.posterImg=e.querySelector("img.poster-layer"),this.castStageEl=e.querySelector(".cast-stage"),this.seekRippleLeftEl=e.querySelector(".seek-ripple.left"),this.seekRippleRightEl=e.querySelector(".seek-ripple.right"),this.tapUnmuteBtn=e.querySelector('[data-act="unmute"]'),this.playBtn=e.querySelector('.hud [data-act="play"]'),this.muteBtn=e.querySelector('.hud [data-act="mute"]'),this.volSlider=e.querySelector(".volume-slider"),this.scrubWrap=e.querySelector(".scrub-wrap"),this.scrubFill=e.querySelector(".scrub-fill"),this.spriteTip=e.querySelector(".sprite-tip"),this.timeReadout=e.querySelector(".hud .time-readout"),this.chNumEl=e.querySelector(".ch-num"),this.liveBadgeEl=e.querySelector(".live-badge"),this.headerTitleEl=e.querySelector(".title-truncate"),this.nowTitleEl=e.querySelector(".hud .now-title"),this.nowSubEl=e.querySelector(".hud .now-sub"),this.zapOsdEl=e.querySelector(".zap-osd"),this.statsHudEl=e.querySelector(".stats-hud"),this.drawerEl=e.querySelector(".drawer"),this.drawerHandleEl=e.querySelector(".drawer-handle"),this.drawerBodyEl=e.querySelector(".drawer .drawer-body"),this.paletteEl=e.querySelector(".palette-modal"),this.paletteInputEl=e.querySelector(".palette-input"),this.paletteListEl=e.querySelector(".palette-list"),this.statusSlateEl=e.querySelector(".status-slate"),this.miniBarEl=e.querySelector(".mini-bar"),this.miniProgressFill=e.querySelector(".mini-progress-fill"),this.audioUiEl=e.querySelector(".audio-ui"),this.audioArtImg=e.querySelector('[data-audio="art"]'),this.audioScrubWrap=e.querySelector(".audio-scrub"),this.audioScrubFill=e.querySelector(".audio-scrub-fill"),this.qualitySelectEl=e.querySelector('[data-act="quality"]'),this.captionsBtn=e.querySelector('[data-act="captions"]'),this.fitBtn=e.querySelector('[data-act="fit"]'),this.airplayBtn=e.querySelector('.hud [data-act="airplay"]'),this.castBtn=e.querySelector('.hud [data-act="cast"]'),this.pipBtn=e.querySelector('[data-act="pip"]'),this.fsBtn=e.querySelector('[data-act="fullscreen"]'),this.guideBtn=e.querySelector('[data-act="guide"]'),this.provBtn=e.querySelector('.hud [data-act="provenance"]'),this.statsBtn=e.querySelector('[data-act="stats"]'),this.goLiveBtn=e.querySelector('[data-act="golive"]'),this.miniDismissBtn=e.querySelector('[data-act="dismiss-mini"]'),this.miniRestoreBtn=e.querySelector('[data-act="restore-mini"]'),this.bindUiEvents(e),this.ambientControlsMode=ge(this.getAttribute("ambient-controls")),this.syncAmbientControlsClass(),this.syncMiniDismissUi()}bindUiEvents(e){this.stageEl.addEventListener("pointermove",n=>{this.lastPointerType=n.pointerType||"mouse",this.wakeHud()}),this.stageEl.addEventListener("pointerleave",()=>{this.pointerOverControls=!1,this.scheduleHudHide(500)}),this.stageEl.addEventListener("focusin",()=>this.wakeHud()),this.stageEl.addEventListener("pointerover",n=>{let d=n.target;this.pointerOverControls=!!d?.closest(".top-whisper, .bottom-capsule, .tap-unmute, .stats-hud, .drawer, .palette-modal"),this.pointerOverControls&&this.wakeHud()}),this.stageEl.addEventListener("pointerout",n=>{let d=n.relatedTarget;this.pointerOverControls=!!d?.closest(".top-whisper, .bottom-capsule, .tap-unmute, .stats-hud, .drawer, .palette-modal")}),this.stageEl.addEventListener("pointerdown",n=>{this.lastPointerType=n.pointerType||"mouse",this.wakeHud()}),this.qualitySelectEl.addEventListener("focus",()=>{this.selectOpen=!0,this.wakeHud()}),this.qualitySelectEl.addEventListener("mousedown",()=>{this.selectOpen=!0}),this.qualitySelectEl.addEventListener("blur",()=>{this.selectOpen=!1,this.scheduleHudHide(2600)}),this.videoEl.addEventListener("click",n=>{let d=this.controller?.getState();if(!(!d||d.mode==="hero-ambient")){if(this.lastPointerType==="touch"||typeof window<"u"&&window.matchMedia?.("(pointer: coarse)").matches){this.handleTouchStageTap(n.clientX);return}d.manifest?.publicMode?.disableStageClickToPlay||this.controller?.togglePlay()}}),e.addEventListener("click",n=>{if(n.target===this.paletteEl){this.closePalette();return}let d=n.target?.closest("[data-act], [data-tab], [data-tune], [data-peek], [data-cmd], [data-copy-did]");if(!d||!this.controller)return;let o=d.dataset.copyDid;if(o){typeof navigator<"u"&&navigator.clipboard?.writeText&&navigator.clipboard.writeText(o).then(()=>{let h=d.textContent;d.textContent="Copied",setTimeout(()=>{d.isConnected&&(d.textContent=h)},1500)}).catch(()=>{});return}let c=d.dataset.tab;if(c==="guide"||c==="provenance"){this.drawerTab=c,this.renderDrawer(this.controller.getState());return}let l=d.dataset.tune;if(l){this.triggerZapWithCrossfade(l);return}let p=d.dataset.peek;if(p!==void 0){this.controller.peekChannel(p||null);return}let u=d.dataset.cmd;if(u){this.executeCommand(u);return}switch(d.dataset.act){case"play":this.controller.togglePlay();break;case"mute":this.controller.toggleMute();break;case"unmute":this.controller.setMuted(!1);break;case"prev":this.controller.prevChannel();break;case"next":this.controller.nextChannel();break;case"fit":this.controller.toggleAspectMode();break;case"golive":this.controller.jumpToLiveEdge();break;case"captions":this.controller.setCaptions(!this.controller.getState().captionsEnabled);break;case"airplay":this.controller.promptAirPlay();break;case"cast":this.controller.promptRemotePlayback();break;case"pip":this.togglePictureInPicture();break;case"fullscreen":this.toggleFullscreen();break;case"stats":this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState());break;case"guide":this.openDrawer("guide",d);break;case"provenance":this.openDrawer("provenance",d);break;case"close-drawer":this.closeDrawer();break;case"palette":this.openPalette(d);break;case"close-palette":this.closePalette();break;case"expand-mini":this.controller.setCollapsed(!1),this.dispatchEvent(new CustomEvent("ocme-expand",{bubbles:!0,composed:!0}));break;case"dismiss-mini":this.setMiniDismissedState(!0,!0);break;case"retry":this.controller.retry();break}}),this.miniRestoreBtn.addEventListener("click",()=>{this.setMiniDismissedState(!1,!0)}),this.volSlider.addEventListener("input",()=>{this.controller?.setVolume(parseFloat(this.volSlider.value))}),this.qualitySelectEl.addEventListener("change",()=>{this.selectOpen=!1,this.controller?.setQualityLevel(parseInt(this.qualitySelectEl.value,10))});let t=(n,d)=>{let o=this.controller?.getState();if(!o||!o.seekable||!o.durationSec)return;let c=n.getBoundingClientRect(),l=Math.max(0,Math.min(1,(d-c.left)/Math.max(1,c.width)));this.controller?.seek(l*o.durationSec)},i=(n,d)=>{n.addEventListener("pointerdown",c=>{let l=this.controller?.getState();if(!(!l||!l.seekable||!l.durationSec)){this.isScrubbing=!0,n.classList.add("is-scrubbing");try{n.setPointerCapture(c.pointerId)}catch{}t(n,c.clientX)}}),n.addEventListener("pointermove",c=>{let l=this.controller?.getState();if(!l||!l.seekable||!l.durationSec)return;let p=n.getBoundingClientRect(),u=Math.max(0,Math.min(1,(c.clientX-p.left)/Math.max(1,p.width)));if(this.isScrubbing&&(d.style.width=`${u*100}%`,this.controller?.seek(u*l.durationSec)),n===this.scrubWrap&&this.sprites.length>0){let h=hi(this.sprites,u*l.durationSec);h&&(this.spriteTip.style.left=`${mi(u,p.width,h.w,8)}px`,this.spriteTip.style.width=`${h.w}px`,this.spriteTip.style.height=`${h.h}px`,this.spriteTip.style.backgroundImage=`url("${h.imageUrl}")`,this.spriteTip.style.backgroundPosition=`-${h.x}px -${h.y}px`,this.spriteTip.classList.add("visible"))}});let o=()=>{this.isScrubbing&&(this.isScrubbing=!1,n.classList.remove("is-scrubbing"),this.scheduleHudHide(2600))};n.addEventListener("pointerup",o),n.addEventListener("pointercancel",o),n.addEventListener("keydown",c=>{let l=this.controller?.getState();!l||!l.seekable||(c.key==="ArrowLeft"?(c.preventDefault(),c.stopPropagation(),this.controller?.seekBy(-5),this.triggerSeekFeedback(-5)):c.key==="ArrowRight"&&(c.preventDefault(),c.stopPropagation(),this.controller?.seekBy(5),this.triggerSeekFeedback(5)))})};i(this.scrubWrap,this.scrubFill),i(this.audioScrubWrap,this.audioScrubFill),this.scrubWrap.addEventListener("pointerleave",()=>{this.spriteTip.classList.remove("visible")});let a=n=>{n.pointerType!=="touch"&&n.button!==0||this.drawerBodyEl.contains(n.target)&&this.drawerBodyEl.scrollTop>0||(this.drawerDragStartY=n.clientY,this.drawerDragY=0,this.drawerDragStartAt=Date.now(),this.drawerEl.classList.add("is-dragging"))},s=n=>{if(this.drawerDragStartY===null)return;let d=Math.max(0,n.clientY-this.drawerDragStartY);this.drawerDragY=d,this.drawerEl.style.setProperty("--_drawer-drag-y",`${d}px`)},r=()=>{if(this.drawerDragStartY===null)return;let n=this.drawerDragY,d=Math.max(1,Date.now()-this.drawerDragStartAt),o=n/d;this.drawerDragStartY=null,this.drawerDragY=0,this.drawerEl.classList.remove("is-dragging"),this.drawerEl.style.removeProperty("--_drawer-drag-y"),(n>72||o>.45)&&this.closeDrawer()};this.drawerHandleEl.addEventListener("pointerdown",a),this.drawerEl.querySelector(".drawer-header")?.addEventListener("pointerdown",a),this.drawerEl.addEventListener("pointermove",s),this.drawerEl.addEventListener("pointerup",r),this.drawerEl.addEventListener("pointercancel",r),this.paletteInputEl.addEventListener("input",()=>{this.paletteQuery=this.paletteInputEl.value,this.controller&&this.renderPalette(this.controller.getState())}),this.stageEl.addEventListener("keydown",n=>{if(!this.controller)return;let d=this.controller.getState();ui(n,{enabled:d.shortcutsEnabled,isCinemaMode:d.mode==="cinema"},{togglePlay:()=>this.controller?.togglePlay(),toggleMute:()=>this.controller?.toggleMute(),toggleFullscreen:()=>void this.toggleFullscreen(),toggleCaptions:()=>this.controller?.setCaptions(!d.captionsEnabled),toggleStats:()=>{this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())},toggleGuide:()=>{this.drawerOpen?this.closeDrawer():this.openDrawer("guide",this.guideBtn)},togglePalette:()=>{this.paletteOpen?this.closePalette():this.openPalette(this.stageEl)},seekBy:o=>{this.controller?.seekBy(o),d.seekable&&this.triggerSeekFeedback(o)},adjustVolume:o=>this.controller?.setVolume(d.volume+o),dialChannel:o=>void this.controller?.tuneChannel(o),prevChannel:()=>void this.controller?.prevChannel(),nextChannel:()=>void this.controller?.nextChannel(),escape:()=>{this.paletteOpen?this.closePalette():this.drawerOpen?this.closeDrawer():this.statsOpen&&(this.statsOpen=!1,this.renderStats(this.controller.getState()))}})&&this.wakeHud()})}handleTouchStageTap(e){let t=this.controller?.getState();if(!t)return;if(!t.seekable||!t.durationSec){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}let i=this.stageEl.getBoundingClientRect(),a=(e-i.left)/Math.max(1,i.width),s=a<.35?"left":a>.65?"right":"center",r=Date.now();if(s!=="center"&&this.lastTapZone===s&&r-this.lastTapAt<280){this.tapTimer&&(clearTimeout(this.tapTimer),this.tapTimer=null),this.lastTapAt=r;let n=s==="left"?-10:10;this.controller?.seekBy(n),this.triggerSeekFeedback(n);return}if(this.lastTapAt=r,this.lastTapZone=s,this.tapTimer&&clearTimeout(this.tapTimer),s==="center"){this.hudVisible?this.hideHudImmediate():this.wakeHud();return}this.tapTimer=setTimeout(()=>{this.tapTimer=null,this.hudVisible?this.hideHudImmediate():this.wakeHud()},240)}triggerSeekFeedback(e){Math.sign(this.seekBurstSec)===Math.sign(e)?this.seekBurstSec+=e:this.seekBurstSec=e;let t=e<0?this.seekRippleLeftEl:this.seekRippleRightEl,i=e<0?this.seekRippleRightEl:this.seekRippleLeftEl,a=t.querySelector(".seek-ripple-badge");a&&(a.textContent=this.seekBurstSec>0?`+${this.seekBurstSec}s`:`${this.seekBurstSec}s`),i.classList.remove("active"),t.classList.add("active"),this.seekRippleTimer&&clearTimeout(this.seekRippleTimer),this.seekRippleTimer=setTimeout(()=>{this.seekBurstSec=0,this.seekRippleLeftEl.classList.remove("active"),this.seekRippleRightEl.classList.remove("active")},750)}async triggerZapWithCrossfade(e){try{this.videoEl.videoWidth>0&&this.videoEl.videoHeight>0&&(this.zapCanvas.width=Math.min(640,this.videoEl.videoWidth),this.zapCanvas.height=Math.min(360,this.videoEl.videoHeight),this.zapCanvas.getContext("2d")?.drawImage(this.videoEl,0,0,this.zapCanvas.width,this.zapCanvas.height),this.zapCanvas.classList.add("visible"))}catch{}this.zapFadeTimer&&clearTimeout(this.zapFadeTimer),this.zapFadeTimer=setTimeout(()=>{this.zapCanvas.classList.remove("visible")},1500),await this.controller?.tuneChannel(e)}wakeHud(){this.hudVisible=!0,this.stageEl.classList.add("hud-visible"),this.stageEl.classList.remove("cursor-hidden"),this.scheduleHudHide(2600)}hideHudImmediate(){let e=this.controller?.getState();!e||!e.isPlaying||this.drawerOpen||this.paletteOpen||this.statsOpen||(this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(e.mode==="cinema"||e.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))}scheduleHudHide(e){this.hudHideTimer&&clearTimeout(this.hudHideTimer),this.hudHideTimer=setTimeout(()=>{let t=this.controller?.getState();if(!t)return;let i=this.shadowRoot?.activeElement,a=!!(i&&i!==this.stageEl&&i!==this.videoEl&&(i.tagName==="INPUT"||i.tagName==="SELECT"||i.matches?.(":focus-visible")));!t.isPlaying||this.drawerOpen||this.paletteOpen||this.statsOpen||this.pointerOverControls||this.selectOpen||this.isScrubbing||t.error||a||t.mode==="mini-dock"||t.mode==="audio-card"||t.mode==="hero-ambient"||(this.hudVisible=!1,this.stageEl.classList.remove("hud-visible"),(t.mode==="cinema"||t.isFullscreen)&&this.stageEl.classList.add("cursor-hidden"))},e)}openDrawer(e,t){this.lastFocusedBeforeModal=t,this.drawerTab=e,this.drawerOpen=!0,this.drawerEl.inert=!1,this.drawerEl.classList.add("open"),this.drawerEl.setAttribute("aria-hidden","false"),this.wakeHud(),this.controller&&this.renderDrawer(this.controller.getState()),this.drawerEl.querySelector('[data-act="close-drawer"]')?.focus()}closeDrawer(){this.drawerOpen=!1,this.drawerEl.classList.remove("open"),this.drawerEl.setAttribute("aria-hidden","true"),this.drawerEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}openPalette(e){this.controller?.getState().mode==="cinema"&&(this.lastFocusedBeforeModal=e,this.paletteOpen=!0,this.paletteQuery="",this.paletteInputEl.value="",this.paletteEl.inert=!1,this.paletteEl.classList.add("open"),this.paletteEl.setAttribute("aria-hidden","false"),this.renderPalette(this.controller.getState()),this.paletteInputEl.focus())}closePalette(){this.paletteOpen=!1,this.paletteEl.classList.remove("open"),this.paletteEl.setAttribute("aria-hidden","true"),this.paletteEl.inert=!0,this.lastFocusedBeforeModal?.focus(),this.lastFocusedBeforeModal=null}executeCommand(e){this.closePalette(),this.controller&&(e.startsWith("tune:")?this.triggerZapWithCrossfade(e.slice(5)):e==="toggle-shortcuts"?this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled):e==="toggle-stats"?(this.statsOpen=!this.statsOpen,this.renderStats(this.controller.getState())):e==="toggle-aspect"?this.controller.toggleAspectMode():e==="provenance"&&this.openDrawer("provenance",this.provBtn))}async togglePictureInPicture(){if(!this.controller||this.controller.getState().manifest?.publicMode?.allowPip===!1)return;let e=window.documentPictureInPicture;if(window.top===window&&e){if(e.window){e.window.close();return}try{let t=await e.requestWindow({width:420,height:240});if("CSSStyleSheet"in t){let i=new t.CSSStyleSheet;i.replaceSync("body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }"),t.document.adoptedStyleSheets=[i]}t.document.body.append(this.videoEl),this.controller.setPipState(!0),t.addEventListener("pagehide",()=>{this.mediaFrameEl.prepend(this.videoEl),this.controller?.setPipState(!1)},{once:!0});return}catch{}}await this.controller.togglePictureInPicture()}syncFullscreenState(){if(typeof document>"u")return;let e=document.fullscreenElement||document.webkitFullscreenElement,t=!!this.videoEl?.webkitDisplayingFullscreen,i=!!(e===this||e===this.stageEl||t);if(this.controller?.setFullscreenState(i),!i&&typeof screen<"u"&&"orientation"in screen)try{screen.orientation.unlock?.()}catch{}}async toggleFullscreen(){if(typeof document>"u")return;let e=document,t=this,i=this.videoEl;if(e.fullscreenElement||e.webkitFullscreenElement||i?.webkitDisplayingFullscreen){e.fullscreenElement&&e.exitFullscreen?await e.exitFullscreen().catch(()=>{}):e.webkitFullscreenElement&&e.webkitExitFullscreen?await Promise.resolve(e.webkitExitFullscreen()).catch(()=>{}):i?.webkitDisplayingFullscreen&&i.webkitExitFullscreen&&i.webkitExitFullscreen();return}let a=!1;if(typeof t.requestFullscreen=="function")try{await t.requestFullscreen(),a=!0}catch{}if(!a&&typeof t.webkitRequestFullscreen=="function")try{await Promise.resolve(t.webkitRequestFullscreen()),a=!0}catch{}if(!a&&typeof i?.webkitEnterFullscreen=="function")try{i.webkitEnterFullscreen(),a=!0}catch{}if(a&&typeof navigator<"u"&&navigator.maxTouchPoints>0&&(this.videoEl.videoWidth||16)>=(this.videoEl.videoHeight||9)&&typeof screen<"u")try{await screen.orientation?.lock?.("landscape")}catch{}}renderState(e){if(!this.stageEl)return;let t=`${e.skin.id}:${e.skin.core.palette.accent}:${e.skin.core.palette.panelBg}`;this.themeSheet&&t!==this.lastSkinKey&&(this.themeSheet.replaceSync(gi(e.skin)),this.lastSkinKey=t);let i=["cinema","hero-ambient","embed","mini-dock","audio-card"];for(let g of i)this.stageEl.classList.toggle(`mode-${g}`,e.mode===g);if(this.syncAmbientControlsClass(),this.stageEl.classList.toggle("aspect-cover",e.aspectMode==="cover"),this.stageEl.classList.toggle("hud-visible",this.hudVisible),this.stageEl.classList.toggle("is-playing",e.isPlaying),this.stageEl.classList.toggle("is-fullscreen",e.isFullscreen),this.stageEl.classList.toggle("is-casting",e.castState==="connected"),this.stageEl.classList.toggle("is-collapsed",e.mode==="mini-dock"&&e.collapsed),e.mode==="mini-dock"){let g=e.collapsed?"true":"false";this.getAttribute("collapsed")!==g&&this.setAttribute("collapsed",g)}this.syncMiniDismissUi(),e.isPlaying&&this.zapCanvas.classList.remove("visible");let a=this.controller.getLabels(),s=e.activeChannel?.displayNumber||(e.manifest?.channelNumber?`CH ${String(e.manifest.channelNumber).padStart(2,"0")}`:"OCME"),r=e.manifest?.epg?.nowPlaying?.title||e.manifest?.title||"OCME Broadcast",n=e.manifest?.epg?.nowPlaying?.creatorName||e.activeChannel?.name||e.manifest?.subtitle||"Open Commercial Media Ecosystem";this.chNumEl.textContent=s,this.liveBadgeEl.hidden=!e.isLive,this.headerTitleEl.textContent=e.activeChannel?.shortName||r,this.nowTitleEl.textContent=r,this.nowSubEl.textContent=e.liveLagSec>0&&e.isLive?`${n} \xB7 ${e.liveLagSec}s behind edge`:n;let d=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",o=this.getAttribute("poster"),c=o&&O(o,d)?k(o,{allowLocalDev:d}):null,l=e.manifest?.posterUrl||c;l&&!e.isPlaying?(this.posterImg.src!==l&&(this.posterImg.src=l),this.posterImg.classList.add("visible")):this.posterImg.classList.remove("visible");let p=e.castState==="connected"&&e.remoteTargetKind!=="none",u=e.remoteTargetKind==="airplay"?a.playingOnAirplay:e.remoteDeviceName?`${a.playingOnCast}: ${e.remoteDeviceName}`:a.playingOnCast,h=`${p}:${e.remoteTargetKind}:${r}:${n}:${u}`;if(h!==this.lastCastKey)if(this.lastCastKey=h,p){let g=e.remoteTargetKind==="airplay"?"airplay":"cast",C=e.remoteTargetKind==="airplay"?v.airplay:v.cast;this.castStageEl.innerHTML=`
          <div class="cast-card glass">
            ${C}
            <div class="cast-pill"><span class="live-dot"></span><span>${f(u)}</span></div>
            <strong class="slate-title">${f(r)}</strong>
            <p class="slate-msg">${f(n)}</p>
            <button type="button" class="btn btn-accent" data-act="${g}">${f(a.switchDevice)}</button>
          </div>
        `,this.castStageEl.classList.add("visible"),this.castStageEl.setAttribute("aria-hidden","false")}else this.castStageEl.classList.remove("visible"),this.castStageEl.setAttribute("aria-hidden","true");this.tapUnmuteBtn.hidden=e.mode==="hero-ambient"||!e.muted||!e.isPlaying&&!e.autoplayBlocked;let m=a.tapToUnmute;m!==this.lastUnmuteKey&&(this.lastUnmuteKey=m,this.tapUnmuteBtn.innerHTML=`${v.muted}<span>${f(a.tapToUnmute)}</span>`);let S=`${e.isPlaying}:${e.locale}`;if(S!==this.lastPlayKey){this.lastPlayKey=S,this.playBtn.innerHTML=e.isPlaying?v.pause:v.play,this.playBtn.setAttribute("aria-label",e.isPlaying?a.pause:a.play),this.playBtn.setAttribute("aria-pressed",String(e.isPlaying));let g=this.miniBarEl.querySelector('[data-act="play"]'),C=this.audioUiEl.querySelector('[data-act="play"]');g&&(g.innerHTML=e.isPlaying?v.pause:v.play,g.setAttribute("aria-label",e.isPlaying?a.pause:a.play)),C&&(C.innerHTML=e.isPlaying?v.pause:v.play,C.setAttribute("aria-label",e.isPlaying?a.pause:a.play))}let E=`${e.muted}:${e.locale}:${e.mode}`;if(E!==this.lastMuteKey){this.lastMuteKey=E;let g=e.muted?v.muted:v.volume,C=e.muted?a.unmute:a.mute;this.muteBtn.innerHTML=e.mode==="hero-ambient"?`${g}<span class="ambient-mute-label">${f(C)}</span>`:g,this.muteBtn.setAttribute("aria-label",C);let Y=this.miniBarEl.querySelector('[data-act="mute"]'),Z=this.audioUiEl.querySelector('[data-act="mute"]');Y&&(Y.innerHTML=g,Y.setAttribute("aria-label",C)),Z&&(Z.innerHTML=g,Z.setAttribute("aria-label",C))}this.volSlider.value=String(e.muted?0:e.volume);let $=this.mediaFrameEl.querySelector('[data-mini="badge"]'),x=this.miniBarEl.querySelector('[data-mini="title"]'),T=this.miniBarEl.querySelector('[data-mini="sub"]');$&&($.textContent=`${s} \xB7 ${e.isLive?a.live:a.vod}`),x&&(x.textContent=r),T&&(T.textContent=`${s} \xB7 ${e.isLive?a.live:V(e.currentTimeSec)}`);let y=this.audioUiEl.querySelector('[data-audio="title"]'),w=this.audioUiEl.querySelector('[data-audio="sub"]'),D=this.audioUiEl.querySelector('[data-audio="time"]');y&&(y.textContent=r),w&&(w.textContent=n),D&&(D.textContent=`${V(e.currentTimeSec)} / ${V(e.durationSec)}`),l?(this.audioArtImg.src!==l&&(this.audioArtImg.src=l),this.audioArtImg.hidden=!1):this.audioArtImg.hidden=!0;let L=0;if(e.seekable&&e.durationSec>0)L=Math.max(0,Math.min(100,e.currentTimeSec/e.durationSec*100)),this.scrubWrap.classList.remove("readonly"),this.scrubWrap.setAttribute("role","slider"),this.scrubWrap.setAttribute("tabindex","0"),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(L))),this.scrubWrap.setAttribute("aria-valuetext",`${V(e.currentTimeSec)} of ${V(e.durationSec)}`),this.isScrubbing||(this.scrubFill.style.width=`${L}%`),this.audioScrubFill.style.width=`${L}%`,this.audioScrubWrap.setAttribute("aria-valuenow",String(Math.round(L))),this.timeReadout.textContent=`${V(e.currentTimeSec)} / ${V(e.durationSec)}`;else{this.scrubWrap.classList.add("readonly"),this.scrubWrap.setAttribute("role","progressbar"),this.scrubWrap.removeAttribute("tabindex");let g=e.manifest?.epg?.nowPlaying;L=100,g?.startTimeMs&&g?.endTimeMs&&g.endTimeMs>g.startTimeMs&&(L=Math.max(0,Math.min(100,(Date.now()-g.startTimeMs)/(g.endTimeMs-g.startTimeMs)*100))),this.scrubWrap.setAttribute("aria-valuenow",String(Math.round(L))),this.scrubFill.style.width=`${L}%`,this.audioScrubFill.style.width=`${L}%`,this.timeReadout.textContent=e.isLive?a.live:"0:00"}if(this.miniProgressFill.style.width=`${L}%`,this.goLiveBtn.hidden=!(e.isLive&&e.liveLagSec>18),this.goLiveBtn.textContent=a.goLive,e.levels.length>1){this.qualitySelectEl.hidden=!1;let g=e.levels.map(C=>`${C.index}:${C.height}`).join(",");this.qualitySelectEl.dataset.key!==g&&(this.qualitySelectEl.dataset.key=g,this.qualitySelectEl.innerHTML='<option value="-1">Auto</option>'+e.levels.map(C=>`<option value="${C.index}">${C.height}p</option>`).join("")),this.qualitySelectEl.value=String(e.currentLevel)}else this.qualitySelectEl.hidden=!0;let U=e.airplayAvailable&&e.config.features.airplay,we=!e.airplayAvailable&&e.remoteAvailable&&e.config.features.cast;this.shadowRoot?.querySelectorAll('[data-act="airplay"]').forEach(g=>{g.hidden=!U;let C=e.castState==="connected"&&e.remoteTargetKind==="airplay";g.classList.toggle("is-active",C),g.setAttribute("aria-pressed",String(C)),g.setAttribute("aria-label",a.airplay)}),this.shadowRoot?.querySelectorAll('[data-act="cast"]').forEach(g=>{g.hidden=!we;let C=e.castState==="connected"&&e.remoteTargetKind!=="airplay";g.classList.toggle("is-active",C),g.setAttribute("aria-pressed",String(C)),g.setAttribute("aria-label",a.cast)}),this.fsBtn.hidden=e.mode==="audio-card"||e.mode==="mini-dock";let ue=e.isFullscreen?a.exitFullscreen:a.fullscreen;this.fsBtn.getAttribute("aria-pressed")!==String(e.isFullscreen)&&(this.fsBtn.innerHTML=e.isFullscreen?v.exitFullscreen:v.fullscreen,this.fsBtn.setAttribute("aria-label",ue),this.fsBtn.setAttribute("aria-pressed",String(e.isFullscreen))),this.guideBtn.hidden=!e.config.features.channelSwitcher,this.provBtn.hidden=!e.config.features.provenanceDrawer,this.statsBtn.hidden=!e.config.features.statsHud,this.pipBtn.hidden=!e.config.features.pip||e.manifest?.publicMode?.allowPip===!1,this.pipBtn.setAttribute("aria-pressed",String(e.isInPip));let F=this.shadowRoot?.querySelector('[data-act="palette"]');F&&(F.hidden=!(e.mode==="cinema"&&e.config.features.commandPalette)),this.syncCaptionsAndSprites(e);let ee=e.zapBanner?`${e.zapBanner.displayNumber}:${e.zapBanner.title}:${e.zapBanner.subtitle}:${e.zapBanner.isLive}`:"";ee!==this.lastZapKey&&(this.lastZapKey=ee,e.zapBanner?(this.zapOsdEl.innerHTML=`
          <div class="zap-head">
            <span class="ch-num">${f(e.zapBanner.displayNumber)}</span>
            ${e.zapBanner.isLive?'<span class="live-badge">LIVE</span>':""}
          </div>
          <strong class="zap-title">${f(e.zapBanner.title)}</strong>
          <span class="zap-sub">${f(e.zapBanner.subtitle)}</span>
        `,this.zapOsdEl.classList.add("visible")):this.zapOsdEl.classList.remove("visible"));let N=e.manifest?.status,te=!!(e.error?.fatal||N==="offline"||N==="coming_soon"||N==="preparing"),ie=e.error?.fatal?e.error.message:N==="coming_soon"?a.comingSoonMessage:N==="preparing"?a.preparingMessage:a.offlineMessage,ae=te?`${s}:${r}:${ie}:${!!e.error?.fatal}`:"";ae!==this.lastSlateKey&&(this.lastSlateKey=ae,te?(this.statusSlateEl.innerHTML=`
          <span class="ch-num">${f(s)}</span>
          <strong class="slate-title">${f(r)}</strong>
          <p class="slate-msg">${f(ie)}</p>
          ${e.error?.fatal?`<button type="button" class="btn btn-accent" data-act="retry">${f(a.retry)}</button>`:""}
        `,this.statusSlateEl.classList.add("visible")):this.statusSlateEl.classList.remove("visible")),this.statsOpen&&this.renderStats(e),this.drawerOpen&&this.renderDrawer(e);let I=`${Math.floor(e.currentTimeSec*4)}:${Math.floor(e.durationSec)}`;I!==this.lastRenderedTimeKey&&(this.lastRenderedTimeKey=I,this.dispatchEvent(new CustomEvent("ocme-timeupdate",{detail:{currentTimeSec:e.currentTimeSec,durationSec:e.durationSec},bubbles:!0,composed:!0})));let se=`${e.isPlaying}:${e.muted}:${e.activeChannel?.slug}:${e.error?.code}:${e.castState}:${e.isFullscreen}:${e.collapsed}`;se!==this.lastRenderedStateKey&&(this.lastRenderedStateKey=se,this.dispatchEvent(new CustomEvent("ocme-state",{detail:e,bubbles:!0,composed:!0})))}syncCaptionsAndSprites(e){let t=e.manifest?.captions??[],i=t.map(s=>s.src).join("|");if(i!==this.loadedCaptionsKey){this.loadedCaptionsKey=i,this.videoEl.querySelectorAll("track").forEach(s=>s.remove());for(let s of t){let r=document.createElement("track");r.kind="captions",r.src=s.src,r.srclang=s.srclang,r.label=s.label,s.default&&(r.default=!0),this.videoEl.appendChild(r)}this.captionsBtn.hidden=t.length===0}let a=e.manifest?.spriteVttUrl??"";if(a!==this.loadedSpriteUrl&&(this.loadedSpriteUrl=a,this.sprites=[],a)){let s=this.hasAttribute("allow-local-dev")&&this.getAttribute("allow-local-dev")!=="false",r=k(a,{allowLocalDev:s});r&&fetch(r).then(n=>n.ok?n.text():"").then(n=>{n&&(this.sprites=pi(n,r))}).catch(()=>{})}}renderStats(e){if(!this.statsOpen){this.statsHudEl.classList.remove("visible");return}this.statsHudEl.innerHTML=`
      <div><strong>STATS FOR NERDS</strong></div>
      <div>Mode: ${f(e.mode)} \xB7 Aspect: ${f(e.aspectMode)}</div>
      <div>Channel: ${f(e.activeChannel?.displayNumber||e.manifest?.slug||"-")}</div>
      <div>Resolution: ${f(e.stats.resolution||"-")}</div>
      <div>Codec: ${f(e.stats.codec||"-")}</div>
      <div>Bitrate: ${e.stats.bitrateKbps?`${e.stats.bitrateKbps} kbps`:"-"}</div>
      <div>Buffer: ${e.stats.bufferSec}s \xB7 Live lag: ${e.liveLagSec}s</div>
      <div>Recoveries: ${e.stats.recoveryCount}</div>
    `,this.statsHudEl.classList.add("visible")}c2paLabel(e){let t=this.controller.getLabels();return e==="verified_cryptographic"?t.c2paVerified:e==="registry_attested"?t.registryAttested:e==="self_asserted_unverified"?t.selfAsserted:e==="failed"?t.c2paFailed:""}renderDrawer(e){let t=this.controller.getLabels(),i=[this.drawerTab,e.locale,e.activeChannel?.id??"",e.peekingChannel?.id??"",e.peekingManifest?.epg?.nowPlaying?.title??"",e.channels.map(l=>`${l.id}:${l.directoryVisibility}`).join(","),e.manifest?.provenance?.c2paVerificationState??"none",e.manifest?.provenance?.contentDid??"",e.manifest?.provenance?.broadcasterDid??"",e.manifest?.provenance?.splits?.map(l=>`${l.name}:${l.shareBps}`).join(",")??""].join("|");if(i===this.lastDrawerKey)return;if(this.lastDrawerKey=i,this.drawerEl.querySelectorAll("[data-tab]").forEach(l=>{let p=l.dataset.tab===this.drawerTab;l.setAttribute("aria-selected",String(p)),l.classList.toggle("btn-accent",p)}),this.drawerBodyEl.setAttribute("aria-labelledby",`tab-${this.drawerTab}`),this.drawerTab==="guide"){let l=e.peekingChannel,p=e.peekingManifest,u=l?`<div class="ch-row active peek-card">
             <div class="peek-banner">${f(t.peekingNotice)}</div>
             <strong>${f(l.displayNumber)} \xB7 ${f(l.name)}</strong>
             <span class="peek-sub">${f(p?.epg?.nowPlaying?.title||l.tagline)}</span>
             <div class="peek-actions">
               ${W(l)&&l.slug?`<button type="button" class="btn btn-accent" data-tune="${f(l.slug)}">${f(t.tuneNow)}</button>`:""}
               <button type="button" class="btn" data-peek="">${f(t.returnToPlaying)}</button>
             </div>
           </div>`:"",h=e.channels.map(m=>{let S=m.id===e.activeChannel?.id,E=W(m);return`<div class="ch-row ${S?"active":""}">
            <div class="ch-info">
              <div class="ch-num">${f(m.displayNumber)}${E?"":" \xB7 COMING SOON"}</div>
              <div class="ch-name">${f(m.name)}</div>
              <div class="ch-tag">${f(m.tagline)}</div>
            </div>
            <div class="ch-btns">
              ${m.slug?`<button type="button" class="btn" data-peek="${f(m.slug)}">Peek</button>`:""}
              ${E&&m.slug?`<button type="button" class="btn btn-accent" data-tune="${f(m.slug)}">Tune</button>`:""}
            </div>
          </div>`}).join("");this.drawerBodyEl.innerHTML=u+(h||'<p class="empty-msg">No channels loaded yet.</p>');return}let a=e.manifest?.provenance,s=a?.c2paVerificationState??"none",r=this.c2paLabel(s),n=a?.splits&&a.splits.length>0?a.splits.map(l=>`<div class="split-row">
                <span>${f(l.name)} (${f(l.role)}${l.rightsSide?` \xB7 ${f(l.rightsSide)}`:""})</span>
                <strong>${(l.shareBps/100).toFixed(2)}% (${l.shareBps} bps)</strong>
              </div>`).join(""):`<div class="trust-empty">Split state: ${f(a?.splitState??"dynamic")}</div>`,d=a?.showrunner?`<div class="trust-sr">Showrunner: ${a.showrunner.url?`<a class="trust-link" href="${f(a.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${f(a.showrunner.name)}</a>`:f(a.showrunner.name)}</div>`:"",o=[{label:"Content DID",did:a?.contentDid},{label:"Broadcaster DID",did:a?.broadcasterDid}].filter(l=>Ye(l.did)),c=o.length>0?`<div class="trust-did-list">${o.map(l=>`<div class="trust-did-row">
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
        ${d}
        ${c}
        <div class="trust-heading">${f(t.splitSheet)}</div>
        ${n}
      </div>
    `}renderPalette(e){let t=this.paletteQuery.trim().toLowerCase(),i=[...e.channels.filter(a=>!!a.slug).map(a=>({label:`${a.displayNumber} \xB7 ${a.name}`,cmd:`tune:${a.slug}`})),{label:"Toggle Stats for Nerds (I)",cmd:"toggle-stats"},{label:"Toggle Fit / Fill Aspect",cmd:"toggle-aspect"},{label:"Open Provenance & Split Sheet",cmd:"provenance"},{label:e.shortcutsEnabled?"Disable Single-Key Shortcuts (WCAG 2.1.4)":"Enable Keyboard Shortcuts",cmd:"toggle-shortcuts"}].filter(a=>!t||a.label.toLowerCase().includes(t));this.paletteListEl.innerHTML=i.map(a=>`<button type="button" class="btn palette-item" data-cmd="${f(a.cmd)}">${f(a.label)}</button>`).join("")}};function st(e="ocme-player"){typeof customElements>"u"||customElements.get(e)||customElements.define(e,yi)}st();function wi(){let e=document.querySelector('meta[name="ocme-embed-meta"]');return{targetType:e?.getAttribute("data-target-type")==="work"?"work":"channel",targetId:e?.getAttribute("data-target-id")||"mvc",allowLocalDev:e?.getAttribute("data-allow-local-dev")==="1",workerPath:e?.getAttribute("data-worker-path")||""}}var B=wi(),Te=new URLSearchParams(location.search),ki=Te.get("mode")||"embed",xi=Te.get("skin")||"ocme-liquid-glass",Si=Te.get("dial")==="1",P=document.createElement("ocme-player");P.setAttribute("mode",ki);P.setAttribute("skin",xi);P.setAttribute("bootstrap-url",`${location.origin}/api/v1/bootstrap`);B.workerPath&&P.setAttribute("worker-path",B.workerPath);B.allowLocalDev&&P.setAttribute("allow-local-dev","true");B.targetType==="channel"&&P.setAttribute("channel",B.targetId);document.body.appendChild(P);B.targetType==="work"&&(P.manifest={schemaVersion:1,kind:"creator-work",authStrategy:"public",status:"offline",title:"Work Manifest Requires Registry Bootstrap",subtitle:B.targetId,sources:[],provenance:{c2paVerificationState:"none",contentDid:B.targetId,creators:[],splitState:"unallocated"}},P.dispatchEvent(new CustomEvent("ocme-error",{detail:{code:"ERR_WORK_BOOTSTRAP_UNAVAILABLE",fatal:!0},bubbles:!0})));var G=null,de=null;function Ci(e,t){let i=location.ancestorOrigins;if(!i)return!0;for(let a=0;a<i.length;a++){let s=i[a];if(s==="null"||t.includes(s)||e.length>0&&!e.includes(s))return!1}return!0}function Me(e,t){!G||!de||window.parent===window||window.parent.postMessage({ns:"ocme-player",v:1,instanceId:de,type:e,payload:t},G)}window.addEventListener("message",e=>{if(window.parent===window||e.source!==window.parent||!e.origin||e.origin==="null")return;let t=ke(e.origin,B.allowLocalDev);if(!t)return;let i=Oe(e.data);if(!i)return;let s=P.playerController?.getState().config??Be;if(!s.killSwitch.blockedEmbedOrigins?.includes(t)&&!(s.allowedEmbedOrigins.length>0&&!s.allowedEmbedOrigins.includes(t))&&Ci(s.allowedEmbedOrigins,s.killSwitch.blockedEmbedOrigins??[])){if(i.type==="ocme:hello"){if(!G)G=t,de=i.instanceId;else if(G!==t||de!==i.instanceId)return;Me("ocme:ready",{version:"0.3.0",kind:B.targetType,canSwitchChannel:B.targetType==="channel"});return}if(!(!G||e.origin!==G||i.instanceId!==de))switch(i.type){case"play":P.play();break;case"pause":P.pause();break;case"seek":P.seek(i.payload.timeSec);break;case"setMuted":P.setMuted(i.payload.muted);break;case"setVolume":P.setVolume(i.payload.volume);break;case"setCaptions":P.setCaptions(i.payload.enabled);break;case"getState":{let r=P.getPlaybackState();r&&Me("ocme:state",{isPlaying:r.isPlaying,muted:r.muted,volume:r.volume,currentTimeSec:r.currentTimeSec,durationSec:r.durationSec,isLive:r.isLive,captionsEnabled:r.captionsEnabled,channelSlug:r.activeChannel?.slug});break}case"tuneChannelBySlug":B.targetType==="channel"&&$e(i.payload.slug)&&P.tuneChannel(i.payload.slug);break}}});var rt="ocme.viewer.session.v1",q="";function Ei(){if(q)return q;try{let e=sessionStorage.getItem(rt);if(e&&/^[A-Za-z0-9._:-]{8,128}$/.test(e))return q=e,e}catch{}if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")q=crypto.randomUUID();else if(typeof crypto<"u"&&typeof crypto.getRandomValues=="function"){let e=new Uint8Array(12);crypto.getRandomValues(e),q=`emb_${Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}`}else q=`emb_${Date.now().toString(36)}_fallback`;try{sessionStorage.setItem(rt,q)}catch{}return q}var R=null,K=!1,j=!1,ce=0;function ye(e,t,i){let a=ke(e,B.allowLocalDev);if(!a||typeof fetch!="function")return;let s=JSON.stringify({schemaVersion:1,sessionId:Ei(),event:t,surface:"embed",mode:"live",...i!==void 0?{watchDeltaSec:Math.max(0,Math.min(75,Math.round(i)))}:{}});fetch(`${a}/api/telemetry/viewer`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",keepalive:!0,body:s}).catch(()=>{})}setInterval(()=>{if(!R||!K||!j||document.visibilityState==="hidden")return;let e=Date.now(),t=Math.round((e-ce)/1e3);t>=15&&(ce=e,ye(R,"heartbeat",t))},6e4);window.addEventListener("pagehide",()=>{if(R&&K){let e=j?Math.round((Date.now()-ce)/1e3):0;ye(R,"end",e),K=!1,j=!1}});P.addEventListener("ocme-state",e=>{let t=e.detail;if(!t)return;let i=typeof t.activeChannel?.publicOrigin=="string"?t.activeChannel.publicOrigin:null;i&&i!==R&&(R&&K&&ye(R,"end",j?Math.round((Date.now()-ce)/1e3):0),R=i,K=!1,j=!1),R&&t.isPlaying&&!K?(K=!0,j=!0,ce=Date.now(),ye(R,"start")):j=!!t.isPlaying,Me("ocme:state",{isPlaying:t.isPlaying,muted:t.muted,volume:t.volume,currentTimeSec:t.currentTimeSec,durationSec:t.durationSec,isLive:t.isLive,captionsEnabled:t.captionsEnabled,channelSlug:t.activeChannel?.slug})});Si&&P.setAttribute("data-dial","1");
