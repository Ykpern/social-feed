function baseAnalyze({posts,query}){
  const q=query.toLowerCase().trim(),authors=new Map();
  const matching=posts.filter(p=>(p.name+" "+p.body).toLowerCase().includes(q));
  for(const post of matching){
    const row=authors.get(post.name)||{author:post.name,posts:0,likes:0};
    row.posts++;row.likes+=Number(Boolean(post.liked));authors.set(post.name,row);
  }
  const ranked=[...authors.values()].sort((a,b)=>b.posts-a.posts||b.likes-a.likes||a.author.localeCompare(b.author));
  return {totalPosts:posts.length,matched:matching.length,liked:matching.filter(p=>p.liked).length,authors:ranked,posts:matching.map(p=>({author:p.name,body:p.body,liked:p.liked}))};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./feed_ranker.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {posts:JSON.parse(localStorage.getItem("feed-demo")||"[]"),query:document.getElementById("advanced-value").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
