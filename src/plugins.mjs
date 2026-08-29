/*
 * ============================================================
 * FILE: plugins.mjs
 * PURPOSE: Defines Personal Command Center's widget registry, validates plugin contracts, and supplies the built-in widget set.
 * ============================================================
 */

const ID=/^[a-z][a-z0-9-]{2,48}$/;
export class WidgetRegistry{#widgets=new Map;register(widget){if(!widget||typeof widget!=="object")throw new Error("Widget definition must be an object.");if(typeof widget.id!=="string"||!ID.test(widget.id))throw new Error("Widget id must be a lowercase slug of 3–49 characters.");if(this.#widgets.has(widget.id))throw new Error(`Widget ${widget.id} is already registered.`);for(const key of["title","description"]){if(typeof widget[key]!=="string"||!widget[key].trim())throw new Error(`Widget ${key} is required.`)}if(typeof widget.render!=="function")throw new Error("Widget render must be a function.");this.#widgets.set(widget.id,Object.freeze({...widget,defaultConfig:Object.freeze({...widget.defaultConfig})}));return this}get(id){return this.#widgets.get(id)}list(){return[...this.#widgets.values()].map(widget=>({id:widget.id,title:widget.title,description:widget.description,defaultConfig:{...widget.defaultConfig}}))}render(id,context){const widget=this.#widgets.get(id);if(!widget)return{ok:false,id,error:"Widget is not registered."};try{return{ok:true,id,content:widget.render(Object.freeze({...context}))}}catch(error){return{ok:false,id,error:"Widget failed safely: "+(error instanceof Error?error.message:"unknown error")}}}}
export const DEMO_WIDGETS=[
 {id:"clock",title:"Clock",description:"Local date and time.",defaultConfig:{showSeconds:true},render:()=>"clock"},
 {id:"calendar",title:"Calendar",description:"Current local month.",defaultConfig:{weekStartsMonday:true},render:()=>"calendar"},
 {id:"quick-links",title:"Quick links",description:"Browser-local saved links.",defaultConfig:{},render:()=>"quick links"},
 {id:"notes",title:"Notes",description:"Browser-local notes.",defaultConfig:{},render:()=>"notes"},
 {id:"tasks",title:"Tasks",description:"Browser-local tasks.",defaultConfig:{},render:()=>"tasks"},
 {id:"system-status",title:"System status",description:"Browser capability summary.",defaultConfig:{},render:()=>"system"},
 {id:"network-status",title:"Network status",description:"Browser connectivity indicator.",defaultConfig:{},render:()=>"network"},
 {id:"weather",title:"Weather adapter",description:"Optional user-triggered public forecast request.",defaultConfig:{latitude:"",longitude:"",label:""},render:()=>"weather"},
 {id:"github",title:"GitHub adapter",description:"Optional user-triggered public profile request.",defaultConfig:{username:""},render:()=>"github"},
 {id:"calculator",title:"Calculator launcher",description:"Simple Ohm's-law calculation.",defaultConfig:{},render:()=>"calculator"},
 {id:"focus",title:"Focus demo",description:"Example first-party plugin widget.",defaultConfig:{message:"Choose one meaningful task."},render:({config})=>config.message||"Choose one meaningful task."}
];
export function createRegistry(){const registry=new WidgetRegistry;for(const widget of DEMO_WIDGETS)registry.register(widget);return registry}
