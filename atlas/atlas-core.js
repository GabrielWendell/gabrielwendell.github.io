/* Dependency-free semantic graph and deterministic visualization helpers. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ATLAS_CORE = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  const kinds = ["topic","concept","article","collection","lab","research"];
  const names = {topic:"Topic",concept:"Concept",article:"Article",collection:"Collection",lab:"Experiment",research:"Research"};
  const fold = value => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const slug = value => fold(value).replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const key = (kind,id) => kind + ":" + id;
  function buildGraph(curated, blog, labs) {
    const nodes = new Map(), edges = [], edgeKeys = new Set(), invalid = [];
    function add(kind, item, label, description, path) {
      const id=key(kind,item.id);
      if (nodes.has(id)) throw new Error("Duplicate atlas node: "+id);
      nodes.set(id,{id,kind,label:label||item.label,description:description||item.description||"",path:path||item.path||"",tags:item.tags||[]});
      return id;
    }
    function edge(from,to,relation) {
      if(!nodes.has(from)||!nodes.has(to)) {invalid.push({from,to,relation});return;}
      if(from===to)return;
      const dedupe=[from,to].sort().join("|")+"|"+relation;
      if(edgeKeys.has(dedupe))return;
      edgeKeys.add(dedupe);edges.push({from,to,relation});
    }
    const posts=blog?.posts||[], collections=blog?.collections||[], experiments=labs||[];
    const topicByLabel=new Map();
    for(const t of curated.topics||[])topicByLabel.set(t.label,add("topic",t));
    // New catalog topics remain explorable without a curated-data edit.
    for(const item of [...posts,...experiments,...(curated.research||[]),...(curated.concepts||[])]) {
      for(const label of item.topics||[]) if(!topicByLabel.has(label)) {
        const id=slug(label);
        const newKey=nodes.has(key("topic",id))?key("topic",id):add("topic",{id,label,description:"Topic used by the site catalog."});
        topicByLabel.set(label,newKey);
      }
    }
    for(const c of curated.concepts||[])add("concept",c);
    for(const p of posts)add("article",p,p.title,p.excerpt,p.path);
    for(const c of collections)add("collection",c,c.title,c.description,c.path);
    for(const l of experiments)add("lab",l,l.title,l.description,l.path);
    for(const r of curated.research||[])add("research",r);
    function toTopics(kind,item){for(const topic of item.topics||[])edge(key(kind,item.id),topicByLabel.get(topic),"Topic association");}
    for(const pair of curated.topicEdges||[])edge(key("topic",pair[0]),key("topic",pair[1]),"Related topics");
    for(const p of posts){
      toTopics("article",p);
      for(const id of p.related||[])edge(key("article",p.id),key("article",id),"Related reading");
    }
    for(const c of collections)for(const id of c.postIds||[])edge(key("collection",c.id),key("article",id),"Collection reading");
    for(const l of experiments){
      toTopics("lab",l);
      for(const id of l.postIds||[])edge(key("lab",l.id),key("article",id),"Companion experiment");
    }
    for(const r of curated.research||[])toTopics("research",r);
    for(const c of curated.concepts||[]){
      toTopics("concept",c);
      for(const id of c.postIds||[])edge(key("concept",c.id),key("article",id),"Discusses concept");
      for(const id of c.labIds||[])edge(key("concept",c.id),key("lab",id),"Explores concept");
      for(const id of c.researchIds||[])edge(key("concept",c.id),key("research",id),"Research connection");
      for(const id of c.related||[])edge(key("concept",c.id),key("concept",id),"Related concepts");
    }
    return {nodes:[...nodes.values()],byId:nodes,edges,invalid};
  }
  function neighbors(graph,id) {
    const found=new Map();
    for(const e of graph.edges){
      const other=e.from===id?e.to:e.to===id?e.from:null;
      if(!other)continue;
      if(!found.has(other))found.set(other,{node:graph.byId.get(other),relations:[]});
      found.get(other).relations.push(e.relation);
    }
    return [...found.values()].sort((a,b)=>kinds.indexOf(a.node.kind)-kinds.indexOf(b.node.kind)||a.node.label.localeCompare(b.node.label));
  }
  function search(graph,query,kind="all"){
    const tokens=fold(query).split(/[^a-z0-9]+/).filter(Boolean);
    return graph.nodes.filter(n => (kind==="all"||n.kind===kind) && tokens.every(t=>fold([n.label,n.description,...n.tags].join(" ")).includes(t)));
  }
  // Overview shows topic nodes. Focus uses balanced first-hop groups; all
  // connections are also available as a keyboard-friendly list.
  function focusNodes(graph,id,limit=10){
    const lists=kinds.map(kind=>neighbors(graph,id).filter(n=>n.node.kind===kind));
    const chosen=[];
    while(chosen.length<limit && lists.some(list=>list.length)){
      for(const list of lists){if(list.length&&chosen.length<limit)chosen.push(list.shift().node);}
    }
    return chosen;
  }
  function radialLayout(nodes,center,width=900,height=580){
    const items=nodes.filter(n=>n.id!==center?.id);
    const positions=new Map();
    if(center)positions.set(center.id,{x:width/2,y:height/2});
    const radiusX=width*.37, radiusY=height*.35;
    const start=-Math.PI/2;
    items.forEach((node,i)=>{
      const a=start+2*Math.PI*i/Math.max(1,items.length);
      positions.set(node.id,{x:width/2+radiusX*Math.cos(a),y:height/2+radiusY*Math.sin(a)});
    });
    return positions;
  }
  function fromUrl(url,graph){
    const id=url.searchParams.get("node");
    return {id:graph.byId.has(id)?id:"topic:topology-geometry",view:url.searchParams.get("view")==="focus"?"focus":"overview"};
  }
  function toUrl(url,id,view){
    const next=new URL(url.href);
    next.searchParams.set("node",id);
    next.searchParams.set("view",view);
    return next;
  }
  return {kinds,names,key,slug,buildGraph,neighbors,search,focusNodes,radialLayout,fromUrl,toUrl};
});
