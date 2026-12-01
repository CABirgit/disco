/* Freischaltungen: Umgebung kontoweit, am Körper je Avatar. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DiscoWardrobeRules=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
 const SHARED_SLOTS=['balloon','companion','background'];
 const scopeFor=slot=>SHARED_SLOTS.includes(slot)?'account':'avatar';
 return {SHARED_SLOTS,scopeFor};
});
