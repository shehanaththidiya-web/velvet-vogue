"use strict";
const VV_FAQS=[
{category:"Orders",question:"How can I check whether my order was placed successfully?",answer:"After placing an order, a confirmation message is shown on screen. In a production store, a confirmation email and order reference would also be sent to the email address provided at checkout."},
{category:"Orders",question:"Can I change or cancel an order after placing it?",answer:"Contact customer care as soon as possible. Changes are only possible before the order has been prepared for dispatch."},
{category:"Delivery",question:"Do you deliver throughout Sri Lanka?",answer:"Yes. Velvet Vogue offers islandwide delivery to all 25 districts in Sri Lanka."},
{category:"Delivery",question:"How much does delivery cost?",answer:"Orders of LKR 15,000 or more receive complimentary delivery. A standard LKR 750 delivery fee is applied to smaller orders."},
{category:"Delivery",question:"How long does delivery take?",answer:"Most orders are expected within 2–5 business days. Remote locations and peak periods may require additional time."},
{category:"Returns",question:"Can I return or exchange an item?",answer:"Unused items in their original condition may be submitted for return or exchange according to the store return policy. Contact customer care before sending an item back."},
{category:"Returns",question:"What if I receive a damaged or incorrect item?",answer:"Contact us promptly with your order details and a clear photo. Our team will guide you through replacement or return options."},
{category:"Products",question:"How do I choose the correct size?",answer:"Open Quick View or the full product page and use the available size options. Product-specific sizing is shown before Add to Cart or Buy Now can be completed."},
{category:"Products",question:"Are product colours exactly the same as shown online?",answer:"We aim to represent colours accurately, but screen settings and lighting may create slight differences."},
{category:"Products",question:"Can the same product be added in different sizes or colours?",answer:"Yes. Each size and colour combination is stored as a separate cart item, so you can manage quantities independently."},
{category:"Payment",question:"Which payment methods are available?",answer:"The checkout currently supports card payment and cash on delivery."},
{category:"Payment",question:"Is card payment secure?",answer:"The interface is designed as a secure checkout demonstration. A live store would connect to a certified payment gateway and would never store full card details in the browser."},
{category:"Payment",question:"Will Buy Now include products already in my cart?",answer:"No. Buy Now creates a separate checkout for only the product, size, colour and quantity you selected. Existing cart items remain unchanged."}
];
const cart=()=>{try{return JSON.parse(localStorage.getItem("velvet-vogue-cart"))||[]}catch{return[]}};function faq(x){return `<article class="faq-item"><button type="button" class="faq-question" aria-expanded="false"><span><small>${x.category}</small>${x.question}</span><i aria-hidden="true">+</i></button><div class="faq-answer" hidden><p>${x.answer}</p></div></article>`}document.addEventListener("DOMContentLoaded",()=>{document.getElementById("current-year").textContent=new Date().getFullYear();document.getElementById("cart-count").textContent=cart().reduce((s,i)=>s+(Number(i.quantity)||1),0);document.getElementById("contact-faq-list").innerHTML=VV_FAQS.slice(0,5).map(faq).join("");document.getElementById("contact-faq-list").addEventListener("click",e=>{const b=e.target.closest(".faq-question");if(!b)return;const a=b.nextElementSibling,o=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",String(!o));a.hidden=o});document.getElementById("contact-form").addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,m=document.getElementById("contact-form-message");if(!f.checkValidity()){f.reportValidity();return}const messages=(()=>{try{return JSON.parse(localStorage.getItem("velvet-vogue-messages"))||[]}catch{return[]}})();messages.push({id:`message-${Date.now()}`,name:(document.getElementById("contact-name")?.value||document.querySelector("[name=name]")?.value||"Customer"),email:(document.getElementById("contact-email")?.value||document.querySelector("[type=email]")?.value||""),topic:(document.getElementById("contact-topic")?.value||document.querySelector("select")?.value||"General enquiry"),message:(document.getElementById("contact-message")?.value||document.querySelector("textarea")?.value||""),createdAt:new Date().toISOString(),read:false});localStorage.setItem("velvet-vogue-messages",JSON.stringify(messages));m.textContent="Thank you. Your message has been received and our customer care team will respond soon.";f.reset();m.classList.add("is-success")})});

// Contact page scroll reveal animations
document.addEventListener("DOMContentLoaded",()=>{
  const sections=[...document.querySelectorAll(".contact-reveal-section")];
  sections.forEach((section,index)=>{
    section.classList.add("contact-reveal");
    section.style.setProperty("--contact-delay",`${Math.min(index*90,220)}ms`);
  });
  if(!("IntersectionObserver" in window)){
    sections.forEach(section=>section.classList.add("is-visible"));
    return;
  }
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:"0px 0px -55px 0px"});
  sections.forEach(section=>observer.observe(section));
});
