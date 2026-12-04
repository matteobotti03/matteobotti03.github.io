/* Original simplified teaching demo; independent of the academic C source. */
(() => {
  'use strict';
  const svg=document.querySelector('#hex-demo'),info=document.querySelector('#demo-info');
  if(!svg||!info)return;
  const ns='http://www.w3.org/2000/svg', cols=11,rows=8,n=cols*rows,R=24;
  const costs=Array(n).fill(1), blocked=Array(n).fill(false), centers=[], neighbors=[], cells=[], labels=[];
  let start=cols+1,end=(rows-2)*cols+cols-2,mode='cost';
  const elem=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
  for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){
    const i=r*cols+q,x=50+Math.sqrt(3)*R*(q+(r%2)/2),y=38+1.5*R*r;
    centers[i]=[x,y];
    const off=r%2?[[1,0],[-1,0],[0,-1],[1,-1],[0,1],[1,1]]:[[1,0],[-1,0],[-1,-1],[0,-1],[-1,1],[0,1]];
    neighbors[i]=off.map(([dq,dr])=>[q+dq,r+dr]).filter(([a,b])=>a>=0&&a<cols&&b>=0&&b<rows).map(([a,b])=>b*cols+a);
    const points=Array.from({length:6},(_,k)=>{const a=(60*k-90)*Math.PI/180;return [x+R*.96*Math.cos(a),y+R*.96*Math.sin(a)].join(',');}).join(' ');
    const cell=elem('polygon',{points,tabindex:0,role:'button','data-index':i});
    svg.append(cell);cells[i]=cell;
    cell.addEventListener('click',()=>edit(i));
    cell.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();edit(i);}});
  }
  const route=elem('polyline',{fill:'none',stroke:'#facc15','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none','aria-hidden':'true'});
  svg.append(route);
  centers.forEach(([x,y],i)=>{const t=elem('text',{x,y:y+4,'text-anchor':'middle','aria-hidden':'true',fill:'#fff'});svg.append(t);labels[i]=t;});
  const solve=(n,neighbors,costs,blocked,start,end)=>{
  const dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),seen=Array(n).fill(false);dist[start]=0;
  for(let k=0;k<n;k++){let u=-1;for(let i=0;i<n;i++)if(!seen[i]&&!blocked[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||!Number.isFinite(dist[u]))break;if(u===end)break;seen[u]=true;for(const v of neighbors[u])if(!blocked[v]&&!seen[v]){const candidate=dist[u]+costs[v];if(candidate<dist[v]){dist[v]=candidate;prev[v]=u;}}}
  if(!Number.isFinite(dist[end]))return {cost:Infinity,path:[]};let path=[];for(let v=end;v!==-1;v=prev[v]){path.push(v);if(v===start)break;}return {cost:dist[end],path:path.reverse()};
};
  function render(){
    const result=solve(n,neighbors,costs,blocked,start,end),path=new Set(result.path);
    for(let i=0;i<n;i++){
      const isStart=i===start,isEnd=i===end,wall=blocked[i],isPath=path.has(i);
      const fill=isStart?'#126952':isEnd?'#2055ad':wall?'#475569':isPath?'#176b6b':costs[i]===1?'var(--soft)':costs[i]===3?'#ae792c':'#a74638';
      cells[i].setAttribute('fill',fill);labels[i].setAttribute('fill',(!isStart&&!isEnd&&!wall&&!isPath&&costs[i]===1)?'var(--ink)':'#ffffff');
      labels[i].textContent=isStart?'S':isEnd?'E':wall?'×':String(costs[i]);
      cells[i].setAttribute('aria-label','Row '+(Math.floor(i/cols)+1)+', column '+(i%cols+1)+', '+(isStart?'start':isEnd?'destination':wall?'obstacle':'cost '+costs[i]));
    }
    route.setAttribute('points',result.path.map(i=>centers[i].join(',')).join(' '));
    info.textContent=Number.isFinite(result.cost)?'Minimum cost: '+result.cost+' · '+Math.max(0,result.path.length-1)+' moves · S = start, E = destination, × = obstacle.':'No route available. Remove obstacles or choose another destination.';
  }
  function edit(i){if(mode==='start'&&i!==end){start=i;blocked[i]=false;}else if(mode==='end'&&i!==start){end=i;blocked[i]=false;}else if(mode==='cost'&&i!==start&&i!==end&&!blocked[i]){costs[i]=costs[i]===1?3:costs[i]===3?6:1;}else if(mode==='block'&&i!==start&&i!==end){blocked[i]=!blocked[i];}render();}
  const controls=[...document.querySelectorAll('[data-mode]')];controls.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;controls.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));}));
  function reset(){costs.fill(1);blocked.fill(false);start=cols+1;end=(rows-2)*cols+cols-2;for(let r=2;r<=5;r++)costs[r*cols+5]=6;costs[3*cols+4]=3;costs[4*cols+6]=3;blocked[3*cols+6]=true;blocked[4*cols+6]=true;render();}
  document.querySelector('#reset-demo')?.addEventListener('click',reset);reset();
})();
