const calls=[
  {code:"10-31",title:"Suspicious activity",location:"1420 Oakridge Avenue",unit:"Unit 204 · 2 min ago",priority:"high"},
  {code:"10-50",title:"Traffic collision",location:"Westbrook Blvd & 4th St",unit:"Unit 118 · 5 min ago",priority:"medium"},
  {code:"10-16",title:"Disturbance",location:"The Lantern Apartments",unit:"Unit 307 · 9 min ago",priority:"medium"},
  {code:"10-99",title:"Officer assistance",location:"Central Bank, Main Street",unit:"Unit 112 · 12 min ago",priority:"high"}
];

const list=document.getElementById("callList");
function renderCalls(){
  const query=document.getElementById("callSearch").value.toLowerCase();
  const filter=document.getElementById("priorityFilter").value;
  list.innerHTML=calls.filter(c=>(filter==="all"||c.priority===filter)&&(c.title+c.location).toLowerCase().includes(query)).map(c=>`
    <div class="call-row"><div class="call-code">${c.code}</div><div><strong>${c.title}</strong><p>${c.location}</p></div><div class="call-meta"><span class="badge ${c.priority}">${c.priority.toUpperCase()}</span>${c.unit}</div></div>`).join("")||"<p class='muted'>No incidents found.</p>";
}
renderCalls();
document.getElementById("callSearch").addEventListener("input",renderCalls);
document.getElementById("priorityFilter").addEventListener("change",renderCalls);

const modal=document.getElementById("modal");
function openModal(){modal.classList.add("open")}
document.getElementById("newCall").onclick=openModal;
document.getElementById("quickCall").onclick=openModal;
document.getElementById("closeModal").onclick=()=>modal.classList.remove("open");
document.getElementById("submitCall").onclick=()=>{modal.classList.remove("open");alert("Incident created and broadcast to available units.");};

document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".nav-item").forEach(item=>item.classList.remove("active"));
  button.classList.add("active");
  document.getElementById("pageTitle").textContent=button.dataset.view[0].toUpperCase()+button.dataset.view.slice(1);
  document.getElementById("sidebar").classList.remove("open");
}));

document.getElementById("mobileMenu").onclick=()=>document.getElementById("sidebar").classList.toggle("open");
setInterval(()=>document.getElementById("clock").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}),1000);
