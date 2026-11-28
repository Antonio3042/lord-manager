const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const CATS={income:["Vendas","Serviços","Salário","Outras receitas"],expense:["Alimentação","Transporte","Moradia","Saúde","Lazer","Compras","Contas","Outros"]};
const COLORS=["#7868e8","#20ae83","#ed8797","#5d9cdb","#e6ad58","#8b9bb4","#c17ad5","#59b9bd"];
let tx=JSON.parse(localStorage.getItem("lordmanager_tx")||"[]");
let budgets=JSON.parse(localStorage.getItem("lordmanager_budgets")||"{}");
let flowChart,catChart;
const money=n=>Number(n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const dateBR=s=>s?new Date(s+"T12:00:00").toLocaleDateString("pt-BR"):"—";
const save=()=>{localStorage.setItem("lordmanager_tx",JSON.stringify(tx));localStorage.setItem("lordmanager_budgets",JSON.stringify(budgets));};
const allCats=()=>[...CATS.income,...CATS.expense];
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500)}
function setDate(){let d=new Date();$("#today").textContent=d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});$("#year").textContent=d.getFullYear();$("#date").value=d.toISOString().slice(0,10)}
function openModal(){updateCatOptions();$("#launchModal").classList.add("show");$("#description").focus()}
function closeModal(){$("#launchModal").classList.remove("show");$("#launchForm").reset();$("#date").value=new Date().toISOString().slice(0,10)}
function updateCatOptions(){let type=$("#type").value;$("#category").innerHTML=CATS[type].map(c=>`<option>${c}</option>`).join("")}
function sums(list){return list.reduce((a,t)=>{a[t.type]+=Number(t.amount);return a},{income:0,expense:0})}
function currentList(){if($("#period").value==="all")return tx;let now=new Date();return tx.filter(t=>{let d=new Date(t.date+"T12:00:00");return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()})}
function render(){let list=currentList(),s=sums(list),balance=tx.reduce((a,t)=>a+(t.type==="income"?1:-1)*Number(t.amount),0);
 $("#balance").textContent=money(balance);$("#income").textContent=money(s.income);$("#expense").textContent=money(s.expense);$("#result").textContent=money(s.income-s.expense);
 $("#recentRows").innerHTML=tx.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(rowHTML).join("")||emptyRow(5,"Nenhum lançamento cadastrado.");
 let filtered=tx.filter(t=>t.description.toLowerCase().includes($("#searchTx").value.toLowerCase())||t.category.toLowerCase().includes($("#searchTx").value.toLowerCase()));
 $("#allRows").innerHTML=filtered.slice().sort((a,b)=>b.date.localeCompare(a.date)).map((t)=>rowHTML(t,true)).join("")||emptyRow(6,"Nenhum lançamento encontrado.");
 renderCharts(list);renderCategories();renderBudgets();renderReports();
}
function rowHTML(t,del=false){return `<tr><td class="desc-cell">${esc(t.description)}</td><td>${esc(t.category)}</td><td>${dateBR(t.date)}</td><td><span class="type-pill ${t.type==="income"?"pill-in":"pill-out"}">${t.type==="income"?"Receita":"Despesa"}</span></td><td class="right ${t.type==="income"?"amount-in":"amount-out"}">${t.type==="income"?"+":"−"} ${money(t.amount)}</td>${del?`<td><button class="more-btn delete-tx" data-id="${t.id}" title="Excluir">×</button></td>`:""}</tr>`}
function emptyRow(n,msg){return `<tr><td colspan="${n}" class="empty">${msg}</td></tr>`}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderCharts(list){let months=Array.from({length:6},(_,i)=>{let d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);return d});
 let labels=months.map(d=>d.toLocaleDateString("pt-BR",{month:"short"}));let ins=[],outs=[];
 months.forEach(d=>{let m=tx.filter(t=>{let x=new Date(t.date+"T12:00:00");return x.getMonth()===d.getMonth()&&x.getFullYear()===d.getFullYear()});let s=sums(m);ins.push(s.income);outs.push(s.expense)});
 if(flowChart)flowChart.destroy();flowChart=new Chart($("#flowChart"),{type:"line",data:{labels,datasets:[{label:"Receitas",data:ins,borderColor:"#7868e8",backgroundColor:"#7868e822",fill:true,tension:.4,pointRadius:2},{label:"Despesas",data:outs,borderColor:"#ef8b9a",backgroundColor:"#ef8b9a18",fill:true,tension:.4,pointRadius:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false},ticks:{color:"#9aa4b3",font:{size:9}}},y:{beginAtZero:true,grid:{color:"#f0f2f6"},ticks:{color:"#9aa4b3",font:{size:9},callback:v=>"R$"+v}}}}});
 let by={};list.filter(t=>t.type==="expense").forEach(t=>by[t.category]=(by[t.category]||0)+Number(t.amount));let labels2=Object.keys(by),values=Object.values(by);
 $("#donutTotal").textContent=money(values.reduce((a,b)=>a+b,0));
 if(catChart)catChart.destroy();catChart=new Chart($("#categoryChart"),{type:"doughnut",data:{labels:labels2.length?labels2:["Sem despesas"],datasets:[{data:values.length?values:[1],backgroundColor:values.length?COLORS.slice(0,values.length):["#edf0f5"],borderWidth:0,hoverOffset:4}]},options:{cutout:"76%",responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{enabled:values.length>0}}}});
 $("#categoryLegend").innerHTML=labels2.length?labels2.slice(0,4).map((c,i)=>`<div><i style="background:${COLORS[i%COLORS.length]}"></i>${esc(c)} · ${money(by[c])}</div>`).join(""):`<p class="empty">Adicione despesas para visualizar.</p>`;
}
function renderCategories(){let list=currentList(),totals={};list.forEach(t=>totals[t.category]=(totals[t.category]||0)+Number(t.amount));$("#categoryCards").innerHTML=allCats().map((c,i)=>`<article class="category-card"><span class="category-symbol">${["◇","↗","⌂","♡","☆","▣","◉","◈"][i%8]}</span><strong>${c}</strong><span>${money(totals[c]||0)} movimentados</span></article>`).join("")}
function renderBudgets(){let expenses=currentList().filter(t=>t.type==="expense"),cats=Object.keys(budgets);$("#budgetList").innerHTML=cats.length?cats.map(c=>{let spent=expenses.filter(t=>t.category===c).reduce((a,t)=>a+Number(t.amount),0),limit=Number(budgets[c]),pct=Math.min(100,spent/limit*100);return `<div class="budget-item"><div class="budget-meta"><b>${esc(c)}</b><span>${money(spent)} / ${money(limit)}</span></div><div class="progress"><span style="width:${pct}%"></span></div></div>`}).join(""):`<p class="empty">Nenhum orçamento definido. Crie um limite mensal para uma categoria.</p>`}
function renderReports(){let s=sums(tx),expenses=tx.filter(t=>t.type==="expense"),max=Math.max(0,...tx.filter(t=>t.type==="income").map(t=>Number(t.amount))),balance=s.income-s.expense;$("#countReport").textContent=tx.length;$("#avgReport").textContent=money(expenses.length?s.expense/expenses.length:0);$("#maxReport").textContent=money(max);$("#balanceReport").textContent=money(balance);
 let groups={};tx.forEach(t=>{groups[t.category]??={n:0,v:0};groups[t.category].n++;groups[t.category].v+=Number(t.amount)});$("#reportRows").innerHTML=Object.entries(groups).map(([c,v])=>`<tr><td class="desc-cell">${esc(c)}</td><td>${v.n}</td><td class="right">${money(v.v)}</td></tr>`).join("")||emptyRow(3,"Sem dados para exibir.")}
function navigate(id){$$(".page").forEach(p=>p.classList.toggle("active-page",p.id===id));$$(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.view===id));$("#crumb").textContent=$(`[data-view="${id}"]`)?.textContent.trim()||"Visão geral";$("#sidebar").classList.remove("open");if(id==="dashboard")render()}
function exportCSV(){let rows=[["Descrição","Categoria","Data","Tipo","Valor"],...tx.map(t=>[t.description,t.category,t.date,t.type,t.amount])];let csv="\uFEFF"+rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(";")).join("\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));a.download="lord-manager-lancamentos.csv";a.click();URL.revokeObjectURL(a.href)}
$("#launchForm").addEventListener("submit",e=>{e.preventDefault();let amount=Number($("#amount").value);if(amount<=0)return;tx.push({id:Date.now().toString(),description:$("#description").value.trim(),type:$("#type").value,amount,category:$("#category").value,date:$("#date").value});save();closeModal();render();toast("Lançamento salvo com sucesso!")});
$("#type").addEventListener("change",updateCatOptions);$("#period").addEventListener("change",render);$("#searchTx").addEventListener("input",render);
["#newLaunch","#newLaunch2"].forEach(s=>$(s).addEventListener("click",openModal));$$("[data-close]").forEach(b=>b.addEventListener("click",closeModal));$("#launchModal").addEventListener("click",e=>{if(e.target.id==="launchModal")closeModal()});
$$("[data-view]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate(a.dataset.view)}));$$("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("#allRows").addEventListener("click",e=>{let b=e.target.closest(".delete-tx");if(!b)return;if(confirm("Excluir este lançamento?")){tx=tx.filter(t=>t.id!==b.dataset.id);save();render();toast("Lançamento excluído.")}});
$("#budgetBtn").addEventListener("click",()=>{let c=prompt("Categoria do orçamento:\n"+CATS.expense.join(", "));if(!c)return;c=c.trim();if(!CATS.expense.includes(c)){toast("Escolha uma categoria válida.");return}let v=Number(prompt("Limite mensal em reais:"));if(!v||v<=0)return;budgets[c]=v;save();renderBudgets();toast("Orçamento atualizado.")});
$("#exportCsv").addEventListener("click",exportCSV);$("#clearData").addEventListener("click",()=>{if(confirm("Tem certeza? Todos os lançamentos e orçamentos serão apagados deste navegador.")){tx=[];budgets={};save();render();toast("Dados locais apagados.")}});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));$("#helpBtn").addEventListener("click",()=>toast("Central de ajuda: configure o suporte da sua plataforma."));
setDate();updateCatOptions();render();