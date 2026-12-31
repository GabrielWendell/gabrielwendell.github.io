(function(){
  "use strict";
  const core=window.ATLAS_CORE, data=window.ATLAS_DATA, blog=window.BLOG_CATALOG, labs=window.LAB_CATALOG;
  if(!core||!data||!blog||!labs)return;
  const graph=core.buildGraph(data,blog,labs);
  if(!graph.nodes.length)return;
  const $=id=>document.getElementById(id);
  const svgNS="http://www.w3.org/2000/svg";
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  function svg(tag,attrs={}){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;}
  function count(kind){return graph.nodes.filter(n=>n.kind===kind).length;}
  let {id:selected,view}=core.fromUrl(new URL(location.href),graph);
  if(!graph.byId.has(selected))selected=graph.nodes[0].id;
  const overview=$("atlas-overview"),focus=$("atlas-focus"),searchInput=$("atlas-search"),kind=$("atlas-kind");
  const graphNodes=$("atlas-nodes"),graphEdges=$("atlas-edges");
  function wrapLabel(label,max=17,lines=3){
    const words=label.split(/\s+/),out=[];let line="";
    for(const word of words){if(line&&(line.length+1+word.length>max)){out.push(line);line=word;}else line+=(line?" ":"")+word;}
    if(line)out.push(line);
    if(out.length>lines){out.length=lines;out[lines-1]=out[lines-1].slice(0,max-1)+"…";}
    return out.map(x=>x.length>max+4?x.slice(0,max+3)+"…":x);
  }
  function graphNode(node,point,isSelected){
    const w=isSelected?148:126,h=isSelected?66:58,x=point.x,y=point.y;
    const group=svg("g",{class:"atlas-node"+(isSelected?" selected":""),"data-kind":node.kind,"data-node-id":node.id,role:"button",tabindex:"0","aria-label":core.names[node.kind]+": "+node.label,"aria-pressed":String(isSelected)});
    const title=svg("title");title.textContent=node.label+" — "+core.names[node.kind];group.appendChild(title);
    group.appendChild(svg("rect",{x:x-w/2,y:y-h/2,width:w,height:h,rx:12}));
    group.appendChild(svg("circle",{class:"atlas-node-dot",cx:x-w/2+10,cy:y-h/2+10,r:3.2}));
    const labels=wrapLabel(node.label,isSelected?19:16);
    const txt=svg("text",{x,y:y-(labels.length-1)*8,"text-anchor":"middle"});
    labels.forEach((label,i)=>{const line=svg("tspan",{x,dy:i===0?"0":"16"});line.textContent=label;txt.appendChild(line);});
    group.appendChild(txt);
    group.addEventListener("click",()=>select(node.id,true));
    group.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();select(node.id,true);}});
    return group;
  }
  function draw(){
    graphNodes.replaceChildren();graphEdges.replaceChildren();
    const current=graph.byId.get(selected), ns=core.neighbors(graph,selected);
    let visible,center;
    if(view==="overview"){
      visible=graph.nodes.filter(n=>n.kind==="topic");
      center=graph.byId.get("topic:scientific-computing")||visible[0];
    }else{
      center=current;visible=[current,...core.focusNodes(graph,selected,10)];
    }
    const position=core.radialLayout(visible,center);
    const present=new Set(visible.map(n=>n.id));
    const pairs=new Set();
    for(const edge of graph.edges){
      if(!present.has(edge.from)||!present.has(edge.to))continue;
      if(view==="focus"&&edge.from!==selected&&edge.to!==selected)continue;
      const pair=[edge.from,edge.to].sort().join("|");if(pairs.has(pair))continue;pairs.add(pair);
      const a=position.get(edge.from),b=position.get(edge.to);
      graphEdges.appendChild(svg("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:"atlas-edge"+(edge.from===selected||edge.to===selected?" active":"")}));
    }
    for(const n of visible)graphNodes.appendChild(graphNode(n,position.get(n.id),n.id===selected));
    $("atlas-map-heading").textContent=view==="overview"?"Topic network":"Connections around "+current.label;
    $("atlas-map-description").textContent=view==="overview"?"Select a topic to expand its scientific connections.":"Select a connected node to continue exploring.";
    $("atlas-graph-caption").textContent=view==="overview"
      ? visible.length+" topics · Select any node, or use the search controls."
      : "Showing "+(visible.length-1)+" of "+ns.length+" direct connections. All connections appear in the details panel.";
    overview.setAttribute("aria-pressed",String(view==="overview"));focus.setAttribute("aria-pressed",String(view==="focus"));
  }
  function details(){
    const node=graph.byId.get(selected),container=$("atlas-detail");container.replaceChildren();
    const category=el("span","atlas-type",core.names[node.kind]);category.dataset.kind=node.kind;container.append(category);
    const heading=el("h2","",node.label);heading.id="atlas-detail-title";heading.tabIndex=-1;container.append(heading);
    container.append(el("p","atlas-description",node.description));
    let target=node.path,label="Open "+core.names[node.kind].toLowerCase()+" ↗";
    const related=core.neighbors(graph,selected);
    if(node.kind==="topic"&&related.some(x=>x.node.kind==="article")){
      target="blog.html?topic="+encodeURIComponent(core.slug(node.label))+"#browse";label="Browse articles on this topic ↗";
    }
    if(target){const a=el("a","atlas-button primary",label);a.href=target;container.append(a);}
    container.append(el("h3","atlas-connected-title","Connected nodes ("+related.length+")"));
    const connections=el("div","atlas-connections");connections.setAttribute("aria-label","Connected nodes");
    if(!related.length)connections.append(el("p","atlas-description","No direct connections yet."));
    for(const type of core.kinds){
      const items=related.filter(x=>x.node.kind===type);
      if(!items.length)continue;
      const group=el("section","atlas-connection-group");group.append(el("h4","",core.names[type]+" ("+items.length+")"));
      for(const link of items){
        const button=el("button","atlas-connection",link.node.label);button.type="button";
        button.append(el("small","",link.relations.join(" · ")));
        button.addEventListener("click",()=>select(link.node.id,true));group.append(button);
      }
      connections.append(group);
    }
    container.append(connections);
  }
  function renderSearch(){
    const q=searchInput.value.trim(),filter=kind.value;
    const queryNodes=core.search(graph,q,!q&&filter==="all"?"topic":filter);
    const list=$("atlas-search-results");list.replaceChildren();
    $("atlas-search-status").textContent=(!q&&filter==="all"?"Browse topics · ":"")+queryNodes.length+" "+(queryNodes.length===1?"node":"nodes");
    if(!queryNodes.length){list.append(el("p","atlas-status","No nodes match. Try another keyword or node type."));return;}
    for(const n of queryNodes){
      const b=el("button","atlas-result");b.type="button";b.dataset.kind=n.kind;b.setAttribute("aria-pressed",String(n.id===selected));
      const dot=el("span","atlas-result-mark");dot.setAttribute("aria-hidden","true");
      b.append(dot,document.createTextNode(n.label));b.setAttribute("aria-label",core.names[n.kind]+": "+n.label);
      b.addEventListener("click",()=>select(n.id,true));list.append(b);
    }
  }
  function updateUrl(){
    const href=core.toUrl(new URL(location.href),selected,view).href;
    if(href!==location.href)history.pushState(null,"",href);
    $("atlas-share-url").value=href;
  }
  function render(){draw();details();renderSearch();$("atlas-share-status").textContent="";$("atlas-share-url").hidden=true;}
  function select(id,shouldFocus){
    if(!graph.byId.has(id))return;selected=id;view="focus";updateUrl();render();
    if(shouldFocus)$("atlas-detail-title").focus({preventScroll:true});
  }
  function changeView(next){view=next;updateUrl();render();}
  overview.addEventListener("click",()=>changeView("overview"));
  focus.addEventListener("click",()=>changeView("focus"));
  searchInput.addEventListener("input",renderSearch);kind.addEventListener("change",renderSearch);
  $("atlas-clear").addEventListener("click",()=>{searchInput.value="";kind.value="all";renderSearch();searchInput.focus();});
  $("atlas-share").addEventListener("click",async()=>{
    const input=$("atlas-share-url"),status=$("atlas-share-status");
    input.value=core.toUrl(new URL(location.href),selected,view).href;
    try{await navigator.clipboard.writeText(input.value);status.textContent="Link copied.";}
    catch(_){input.hidden=false;input.focus();input.select();status.textContent="Copy the selected URL to share this view.";}
  });
  window.addEventListener("popstate",()=>{
    ({id:selected,view}=core.fromUrl(new URL(location.href),graph));if(!graph.byId.has(selected))selected=graph.nodes[0].id;
    render();
  });
  $("atlas-topic-count").textContent=count("topic");$("atlas-concept-count").textContent=count("concept");
  $("atlas-resource-count").textContent=count("article")+count("collection")+count("lab")+count("research");
  $("atlas-summary").hidden=false;$("atlas-workbench").hidden=false;$("atlas-fallback").hidden=true;
  render();
})();
